<script setup lang="ts">
import { computed, ref } from 'vue'
import MediaThumb from '@/components/ui/MediaThumb.vue'
import { formatTime } from '@/utils/format'
import { useLightboxStore } from '@/stores/lightbox'
import { useSelectionStore } from '@/stores/selection'
import type { VideoFile } from '@/types'

/**
 * 文件卡：缩略图 + 时长角标 + 文件名 + 体积。
 * 默认静止在首帧；悬停自动播放，横向移动鼠标或按住拖动按位置预览进度
 * （停手 0.4s 后继续播放），移出暂停并复位；没有可用视频或加载失败时回退到 Canvas 生成的示意帧。
 */
const props = defineProps<{ file: VideoFile; selected: boolean; adaptive?: boolean }>()
const emit = defineEmits<{ select: [event: MouseEvent] }>()

const lightbox = useLightboxStore()
const selection = useSelectionStore()
const video = ref<HTMLVideoElement | null>(null)
/** 视频加载失败时回退到示意帧，避免出现空白卡片 */
const videoBroken = ref(false)
/** 用真实视频时长覆盖 mock 时长，让角标与素材一致 */
const realDurationSec = ref<number | null>(null)
/** 真实视频宽高比：自适应布局下缩略图按原始比例显示，不裁切 */
const naturalAspect = ref<number | null>(null)
const thumbStyle = computed(() =>
  props.adaptive && naturalAspect.value ? { aspectRatio: String(naturalAspect.value) } : undefined,
)
/** 是否处于悬停预览中（角标显示当前进度而非总时长） */
const previewing = ref(false)
/** 预览中的当前进度（秒），驱动角标数字与底部进度条 */
const previewTime = ref(0)
/** 是否正在按住拖动进度 */
const dragging = ref(false)

/** 拖动进度后延时恢复播放的计时器 */
let resumeTimer: number | undefined
/** 按住期间是否发生了横向位移（用于区分「拖动」与「单击选中」） */
let movedWhilePressed = false
let pressStartX = 0

const showVideo = computed(() => Boolean(props.file.videoUrl) && !videoBroken.value)
const totalDurationSec = computed(() => realDurationSec.value ?? props.file.durationSec)
const badgeTime = computed(() =>
  formatTime(previewing.value ? previewTime.value : totalDurationSec.value),
)
const progress = computed(() => {
  const total = realDurationSec.value
  if (!total || total <= 0) return 0
  return Math.min(100, Math.max(0, (previewTime.value / total) * 100))
})

function playPreview() {
  video.value?.play().catch(() => {
    /* 浏览器拒绝播放时保持首帧 */
  })
}

/** 拖动/滑动结束后延时恢复播放，避免频繁起停 */
function scheduleResume() {
  const el = video.value
  if (!el) return
  window.clearTimeout(resumeTimer)
  resumeTimer = window.setTimeout(() => {
    el.play().catch(() => {
      /* 忽略播放失败 */
    })
  }, 400)
}

function stopPreview() {
  window.clearTimeout(resumeTimer)
  previewing.value = false
  dragging.value = false
  previewTime.value = 0
  const el = video.value
  if (!el) return
  el.pause()
  el.currentTime = 0
}

/** 横向位置 → 播放进度 */
function seekTo(clientX: number, box: DOMRect) {
  const el = video.value
  if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return
  const ratio = Math.min(1, Math.max(0, (clientX - box.left) / box.width))
  el.currentTime = ratio * el.duration
  previewTime.value = el.currentTime
}

function onPointerEnter() {
  previewing.value = true
  playPreview()
}

/** 悬浮横向滑动即按指针位置预览进度；按住拖动时可滑出卡片继续拖 */
function onPointerMove(event: PointerEvent) {
  const thumb = event.currentTarget as HTMLElement
  const el = video.value
  if (!el) return

  if (dragging.value) {
    if (Math.abs(event.clientX - pressStartX) > 3) movedWhilePressed = true
    seekTo(event.clientX, thumb.getBoundingClientRect())
    return
  }
  if (event.pointerType === 'touch' || event.metaKey) return
  el.pause()
  window.clearTimeout(resumeTimer)
  seekTo(event.clientX, thumb.getBoundingClientRect())
  scheduleResume()
}

function onPointerDown(event: PointerEvent) {
  if (event.button !== 0) return
  // 按住 Command 拖动用于框选文件，不进入视频进度拖动
  if (event.metaKey) return
  const thumb = event.currentTarget as HTMLElement
  const el = video.value
  if (!el) return
  dragging.value = true
  movedWhilePressed = false
  pressStartX = event.clientX
  thumb.setPointerCapture(event.pointerId)
  el.pause()
  window.clearTimeout(resumeTimer)
  seekTo(event.clientX, thumb.getBoundingClientRect())
}

function onPointerUp(event: PointerEvent) {
  if (!dragging.value) return
  const thumb = event.currentTarget as HTMLElement
  dragging.value = false
  if (thumb.hasPointerCapture(event.pointerId)) thumb.releasePointerCapture(event.pointerId)

  // 松手时已滑出卡片则直接复位，避免停在半途
  const box = thumb.getBoundingClientRect()
  const inside =
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom
  if (!inside) {
    stopPreview()
    return
  }
  scheduleResume()
}

function onPointerLeave() {
  if (dragging.value) return
  stopPreview()
}

/** 指针捕获被抢走（如开始框选）时结束拖动并复位，避免停在半途 */
function onLostCapture() {
  if (!dragging.value) return
  stopPreview()
}

function onTimeUpdate() {
  const el = video.value
  if (el && Number.isFinite(el.currentTime)) previewTime.value = el.currentTime
}

function onCardClick(event: MouseEvent) {
  // 拖动进度松手后会紧跟一次 click，不应误触发选中
  if (movedWhilePressed) {
    movedWhilePressed = false
    return
  }
  emit('select', event)
}

function readDuration(event: Event) {
  const el = event.target as HTMLVideoElement
  if (Number.isFinite(el.duration) && el.duration > 0) realDurationSec.value = el.duration
  if (el.videoWidth > 0 && el.videoHeight > 0) naturalAspect.value = el.videoWidth / el.videoHeight
}

/** 双击：全屏播放（单击仍然是选中） */
function openFullscreen() {
  stopPreview()
  lightbox.open(props.file)
}
</script>

<template>
  <button
    class="item"
    :class="{ selected }"
    :data-file-id="file.id"
    @click="onCardClick"
    @dblclick="openFullscreen"
  >
    <div
      v-if="showVideo"
      class="thumb thumb-scrub"
      :style="thumbStyle"
      :class="{ dragging }"
      @pointerenter="onPointerEnter"
      @pointermove="onPointerMove"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @pointerleave="onPointerLeave"
      @lostpointercapture="onLostCapture"
    >
      <video
        ref="video"
        class="thumb-video"
        :src="file.videoUrl ?? ''"
        muted
        loop
        playsinline
        preload="auto"
        draggable="false"
        @loadedmetadata="readDuration"
        @timeupdate="onTimeUpdate"
        @error="videoBroken = true"
      />
      <span class="thumb-progress" aria-hidden="true"><i :style="{ width: `${progress}%` }" /></span>
      <span v-if="selection.has(file.id)" class="picked-tag">已选中</span>
      <span class="time">{{ badgeTime }}</span>
    </div>
    <MediaThumb v-else :src="file.coverUrl" variant="thumb" :time="badgeTime" />
    <div class="caption">
      {{ file.name }}<small>{{ file.sizeMB }} MB</small>
    </div>
  </button>
</template>
