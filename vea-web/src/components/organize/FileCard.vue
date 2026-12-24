<script setup lang="ts">
import { computed, ref } from 'vue'
import MediaThumb from '@/components/ui/MediaThumb.vue'
import { formatTime } from '@/utils/format'
import { useLightboxStore } from '@/stores/lightbox'
import type { VideoFile } from '@/types'

/**
 * 文件卡：缩略图 + 时长角标 + 文件名 + 体积。
 * 默认静止在首帧；悬停自动播放，横向滑动鼠标按位置拖动进度（停手 0.4s 后继续播放），
 * 移出暂停并复位；没有可用视频或加载失败时回退到 Canvas 生成的示意帧。
 */
const props = defineProps<{ file: VideoFile; selected: boolean }>()
const emit = defineEmits<{ select: [] }>()

const lightbox = useLightboxStore()
const video = ref<HTMLVideoElement | null>(null)
/** 视频加载失败时回退到示意帧，避免出现空白卡片 */
const videoBroken = ref(false)
/** 用真实视频时长覆盖 mock 时长，让角标与素材一致 */
const realDurationSec = ref<number | null>(null)

/** 拖动进度后延时恢复播放的计时器 */
let resumeTimer: number | undefined

const showVideo = computed(() => Boolean(props.file.videoUrl) && !videoBroken.value)
const badgeTime = computed(() =>
  formatTime(realDurationSec.value ?? props.file.durationSec),
)

function playPreview() {
  video.value?.play().catch(() => {
    /* 浏览器拒绝播放时保持首帧 */
  })
}

function stopPreview() {
  window.clearTimeout(resumeTimer)
  const el = video.value
  if (!el) return
  el.pause()
  el.currentTime = 0
}

/** 横向位置 → 播放进度 */
function scrubPreview(event: MouseEvent) {
  const el = video.value
  if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
  el.pause()
  el.currentTime = ratio * el.duration
  window.clearTimeout(resumeTimer)
  resumeTimer = window.setTimeout(() => {
    el.play().catch(() => {
      /* 忽略播放失败 */
    })
  }, 400)
}

function readDuration(event: Event) {
  const el = event.target as HTMLVideoElement
  if (Number.isFinite(el.duration) && el.duration > 0) realDurationSec.value = el.duration
}

/** 双击：全屏播放（单击仍然是选中） */
function openFullscreen() {
  stopPreview()
  lightbox.open(props.file)
}
</script>

<template>
  <button class="item" :class="{ selected }" @click="emit('select')" @dblclick="openFullscreen">
    <div
      v-if="showVideo"
      class="thumb thumb-scrub"
      @mouseenter="playPreview"
      @mousemove="scrubPreview"
      @mouseleave="stopPreview"
    >
      <video
        ref="video"
        class="thumb-video"
        :src="file.videoUrl ?? ''"
        muted
        loop
        playsinline
        preload="auto"
        @loadedmetadata="readDuration"
        @error="videoBroken = true"
      />
      <span class="time">{{ badgeTime }}</span>
    </div>
    <MediaThumb v-else :src="file.coverUrl" variant="thumb" :time="badgeTime" />
    <div class="caption">
      {{ file.name }}<small>{{ file.sizeMB }} MB</small>
    </div>
  </button>
</template>
