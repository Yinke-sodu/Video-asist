<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { vTip } from '@/directives/tooltip'
import { formatTime } from '@/utils/format'
import { loadVideoFrames } from '@/utils/videoFrames'
import type { VideoFile } from '@/types'

/** 素材行：多帧胶片缩略图 + 右上角时长 + 文件名；悬停播放并支持横向滑动预览进度，整行点击切换勾选 */
const props = defineProps<{
  file: VideoFile
  checked: boolean
  /** 当前是否正在悬浮预览该素材 */
  hovered?: boolean
  /** 该素材已保存的选区范围（百分比），与预览区一一对应 */
  range?: { start: number; end: number }
  /** 是否为导出行布局（仅首帧图片、无选区手柄、时长显示在标题下方） */
  row?: boolean
}>()
const emit = defineEmits<{
  select: []
  preview: [id: string | null]
  range: [range: { start: number; end: number }]
  seek: [time: number]
  add: []
  remove: []
}>()

const video = ref<HTMLVideoElement | null>(null)
const thumb = ref<HTMLElement | null>(null)
const videoBroken = ref(false)
/** 由视频不同时间点抽取的画面，拼成剪映风格的多帧缩略图 */
const frames = ref<string[]>([])
/** 是否处于悬停预览中（显示竖线进度条） */
const previewing = ref(false)
/** 预览中的当前进度（秒） */
const previewTime = ref(0)

/** 选中框的选区范围（百分比），可拖动左右手柄或整体移动来选取视频片段 */
const rangeStart = ref(props.range?.start ?? 0)
const rangeEnd = ref(props.range?.end ?? 100)
const MIN_RANGE = 10

type DragMode = 'left' | 'right' | null
let dragMode: DragMode = null
let dragOrigin = 0
let dragStart = 0
let dragEnd = 0
/** 本次指针交互是否真正拖动过选区（用于区分拖动与普通点击） */
let dragMoved = false
/** 是否正在选中框上按住拖动进度 */
let scrubbing = false
let scrubStartX = 0

/** 滑动预览后延时恢复播放的计时器 */
let resumeTimer: number | undefined

/** 当前进度百分比，驱动竖线进度条位置 */
const progress = computed(() => {
  const duration = video.value?.duration
  if (!duration || !Number.isFinite(duration) || duration <= 0) return 0
  return Math.min(100, Math.max(0, (previewTime.value / duration) * 100))
})
/** 导出行布局下进度竖线限制在选中框范围内，与底部预览一致 */
const markerLeft = computed(() => {
  if (!props.row) return progress.value
  return rangeStart.value + (progress.value / 100) * (rangeEnd.value - rangeStart.value)
})

async function refreshFrames() {
  const url = props.file.videoUrl
  if (!url) {
    frames.value = []
    return
  }
  frames.value = await loadVideoFrames(url)
}

onMounted(refreshFrames)
watch(() => props.file.videoUrl, refreshFrames)
/** 外部选区变化（如切换素材后恢复已保存范围）时同步到选中框 */
watch(
  () => props.range,
  (range) => {
    if (!range) return
    if (range.start !== rangeStart.value) rangeStart.value = range.start
    if (range.end !== rangeEnd.value) rangeEnd.value = range.end
  },
)
/** 拖动选区时同步范围给预览区，让预览只播放选中的片段 */
watch([rangeStart, rangeEnd], () => {
  emit('range', { start: rangeStart.value, end: rangeEnd.value })
})

function playPreview() {
  if (props.row) return
  if (!props.file.videoUrl || videoBroken.value) return
  previewing.value = true
  video.value?.play().catch(() => {
    /* 浏览器拒绝播放时保持首帧 */
  })
}

function stopPreview() {
  window.clearTimeout(resumeTimer)
  previewing.value = false
  previewTime.value = 0
  const el = video.value
  if (!el) return
  el.pause()
  el.currentTime = 0
}

/** 横向位置 → 播放进度（悬停/按住滑动时暂停播放，停手 0.4s 后继续播放） */
function scrubPreview(event: PointerEvent) {
  if (props.row) return
  const el = video.value
  const box = thumb.value?.getBoundingClientRect()
  if (!box || box.width <= 0) return
  const duration =
    el && Number.isFinite(el.duration) && el.duration > 0 ? el.duration : props.file.durationSec
  if (!duration || duration <= 0) return
  const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
  if (el && Number.isFinite(el.duration) && el.duration > 0) {
    el.pause()
    el.currentTime = ratio * el.duration
    previewTime.value = el.currentTime
  } else {
    previewTime.value = ratio * duration
  }
  // 同步中间预览视频进度：按当前位置映射到该素材选区范围内
  const percent = ratio * 100
  const span = Math.max(0.001, rangeEnd.value - rangeStart.value)
  const relative = Math.min(1, Math.max(0, (percent - rangeStart.value) / span))
  const startSec = (rangeStart.value / 100) * duration
  const endSec = (rangeEnd.value / 100) * duration
  emit('seek', startSec + relative * (endSec - startSec))
  window.clearTimeout(resumeTimer)
  resumeTimer = window.setTimeout(() => {
    el?.play().catch(() => {
      /* 忽略播放失败 */
    })
  }, 400)
}

/** 选中框/手柄上的指针移动：拖动左右手柄调整选区，其余情况按位置滑动预览进度 */
function onOverlayMove(event: PointerEvent) {
  if (dragMode) {
    onRangeDrag(event)
    return
  }
  if (scrubbing && Math.abs(event.clientX - scrubStartX) > 2) dragMoved = true
  scrubPreview(event)
}

/** 在选中框主体按下并拖动：滑动视频进度 */
function beginScrub(event: PointerEvent) {
  if (event.button !== 0) return
  event.stopPropagation()
  scrubbing = true
  dragMoved = false
  scrubStartX = event.clientX
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  scrubPreview(event)
}

function endScrub(event: PointerEvent) {
  if (!scrubbing) return
  const el = event.currentTarget as HTMLElement
  if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId)
  scrubbing = false
}

function onTimeUpdate() {
  const el = video.value
  if (el && Number.isFinite(el.currentTime)) previewTime.value = el.currentTime
}

/** 指针横向位置 → 缩略图内的百分比 */
function pointerPercent(clientX: number) {
  const box = thumb.value?.getBoundingClientRect()
  if (!box || box.width <= 0) return 0
  return Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100))
}

function beginRangeDrag(mode: Exclude<DragMode, null>, event: PointerEvent) {
  if (event.button !== 0) return
  event.stopPropagation()
  dragMode = mode
  dragMoved = false
  dragOrigin = pointerPercent(event.clientX)
  dragStart = rangeStart.value
  dragEnd = rangeEnd.value
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function onRangeDrag(event: PointerEvent) {
  if (!dragMode) return
  event.stopPropagation()
  const delta = pointerPercent(event.clientX) - dragOrigin
  if (Math.abs(delta) > 0.5) dragMoved = true
  let boundary = 0
  if (dragMode === 'left') {
    rangeStart.value = Math.min(Math.max(0, dragStart + delta), rangeEnd.value - MIN_RANGE)
    boundary = rangeStart.value
  } else {
    rangeEnd.value = Math.max(Math.min(100, dragEnd + delta), rangeStart.value + MIN_RANGE)
    boundary = rangeEnd.value
  }
  // 拖动手柄时同步中间预览视频进度
  const duration =
    video.value && Number.isFinite(video.value.duration) && video.value.duration > 0
      ? video.value.duration
      : props.file.durationSec
  if (duration > 0) emit('seek', (boundary / 100) * duration)
}

function endRangeDrag(event: PointerEvent) {
  if (!dragMode) return
  event.stopPropagation()
  const el = event.currentTarget as HTMLElement
  if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId)
  dragMode = null
}

/** 点击选中框：未拖动时让点击冒泡到整行触发单选，拖动选区后不触发选中 */
function onOverlayClick(event: MouseEvent) {
  if (dragMoved) {
    event.stopPropagation()
    dragMoved = false
  }
}
</script>

<template>
  <button
    class="material-row"
    :class="{ checked }"
    :title="file.name"
    @pointerenter="emit('preview', file.id)"
    @pointerleave="emit('preview', null)"
    @click="emit('select')"
  >
    <span
      ref="thumb"
      class="material-thumb"
      :style="{ backgroundImage: `url(${file.coverUrl})` }"
      @pointerenter="playPreview"
      @pointermove="scrubPreview"
      @pointerleave="stopPreview"
    >
      <video
        v-if="!row && file.videoUrl && !videoBroken"
        ref="video"
        class="material-video"
        :src="file.videoUrl"
        :aria-label="file.name"
        muted
        loop
        playsinline
        preload="metadata"
        draggable="false"
        @timeupdate="onTimeUpdate"
        @error="videoBroken = true"
      />
      <!-- 多帧胶片：按时间均匀抽取不同画面横向拼接，类似剪映素材缩略图 -->
      <span v-if="!row && frames.length" class="material-film" aria-hidden="true">
        <i
          v-for="(frame, index) in frames"
          :key="index"
          :style="{ backgroundImage: `url(${frame})` }"
        />
      </span>
      <span
        v-if="!row && previewing"
        class="material-progress"
        :style="{ left: `${markerLeft}%` }"
        aria-hidden="true"
      />
      <!-- 选中框：可拖动整体移动或拖动左右手柄调整选区，表示选取视频的某一部分 -->
      <span
        v-if="!row && (checked || hovered)"
        class="material-select"
        :style="{ left: `${rangeStart}%`, width: `${rangeEnd - rangeStart}%` }"
        @click="onOverlayClick"
        @pointerdown="beginScrub"
        @pointermove="onOverlayMove"
        @pointerup="endScrub"
        @pointercancel="endScrub"
      >
        <template v-if="!row">
          <span
            class="material-handle left"
            @pointerdown="beginRangeDrag('left', $event)"
            @pointermove="onOverlayMove"
            @pointerup="endRangeDrag"
            @pointercancel="endRangeDrag"
          />
          <span
            class="material-handle right"
            @pointerdown="beginRangeDrag('right', $event)"
            @pointermove="onOverlayMove"
            @pointerup="endRangeDrag"
            @pointercancel="endRangeDrag"
          />
        </template>
        <span
          v-tip="'导出视频片段'"
          class="material-add"
          role="button"
          aria-label="导出视频片段"
          @pointerdown.stop
          @click.stop="emit('add')"
        >
          <AppIcon name="Plus" />
        </span>
      </span>
      <span v-if="!row" class="material-time">{{ formatTime(file.durationSec) }}</span>
    </span>
    <span class="material-row-text">
      <span class="material-name">{{ file.name }}</span>
      <small v-if="row" class="material-row-time">{{ formatTime(file.durationSec) }}</small>
    </span>
    <span
      v-tip="'删除素材'"
      class="material-row-add"
      role="button"
      aria-label="删除素材"
      @pointerdown.stop
      @click.stop="emit('remove')"
    >
      <AppIcon name="Trash2" />
    </span>
  </button>
</template>
