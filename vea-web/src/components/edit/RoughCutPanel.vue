<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { vTip } from '@/directives/tooltip'
import { clipIndexAt, clipStart } from '@/services/roughCut'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { useLibraryStore } from '@/stores/library'
import { useLightboxStore } from '@/stores/lightbox'
import { formatTime } from '@/utils/format'
import { loadVideoFrames } from '@/utils/videoFrames'
import type { VideoFile } from '@/types'

/** 中栏顶部：粗剪视频预览（封面 + 播放控制 + 时间轴 + 时间码） */
const editor = useEditorStore()
const library = useLibraryStore()
const lightbox = useLightboxStore()
const app = useAppStore()

const video = ref<HTMLVideoElement | null>(null)
const scrubEl = ref<HTMLElement | null>(null)
const playing = ref(false)
const dragging = ref(false)
/** 底部选区左右手柄拖动状态 */
const rangeHandle = ref<'left' | 'right' | null>(null)
let rangeOrigin = 0
let rangeDragStart = 0
let rangeDragEnd = 0
const MIN_RANGE = 10
/** 底部缩略图胶片：按时间抽取不同画面拼接，与素材列表缩略图一致 */
const frames = ref<string[]>([])

async function refreshFrames() {
  const url = displayFile.value?.videoUrl
  if (!url) {
    frames.value = []
    return
  }
  frames.value = await loadVideoFrames(url)
}

const activeIndex = computed(() => clipIndexAt(editor.clips, editor.playheadSec))
const activeClip = computed(() => editor.clips[activeIndex.value] ?? null)
const activeFile = computed<VideoFile | null>(() => {
  const clip = activeClip.value
  if (!clip) return null
  return library.files.find((file) => file.id === clip.fileId) ?? null
})
/** 当前预览素材：悬浮优先，其次为左侧列表点选的素材，否则展示时间轴当前片段 */
const previewFile = computed<VideoFile | null>(
  () => editor.hoverFile ?? editor.selectedPreviewFile,
)
/** 悬浮左侧素材时优先展示该素材，否则展示时间轴当前片段 */
const displayFile = computed<VideoFile | null>(() => previewFile.value ?? activeFile.value)
/** 可调整选区的素材：预览素材优先，否则为当前时间轴片段 */
const rangeFile = computed<VideoFile | null>(() => previewFile.value ?? activeFile.value)
watch(() => displayFile.value?.videoUrl, refreshFrames, { immediate: true })
/** 预览素材在缩略图上拖出的选取范围（百分比） */
const hoverRange = computed(() =>
  previewFile.value ? editor.rangeOf(previewFile.value.id) : { start: 0, end: 100 },
)
/** 预览素材时视频当前播放时间（秒） */
const hoverTime = ref(0)
const hoverStartSec = computed(() => {
  const file = previewFile.value
  return file ? (hoverRange.value.start / 100) * file.durationSec : 0
})
const hoverEndSec = computed(() => {
  const file = previewFile.value
  return file ? (hoverRange.value.end / 100) * file.durationSec : 0
})
/** 预览标题右侧时长：预览素材时只计算选区片段时长 */
const displayDuration = computed(() =>
  previewFile.value ? Math.max(0.1, hoverEndSec.value - hoverStartSec.value) : editor.duration,
)
const progress = computed(() => {
  if (previewFile.value) {
    const total = displayDuration.value
    if (total <= 0) return 0
    return Math.min(100, Math.max(0, ((hoverTime.value - hoverStartSec.value) / total) * 100))
  }
  return editor.duration > 0 ? Math.min(100, (editor.playheadSec / editor.duration) * 100) : 0
})
/** 选中范围：预览素材时为素材选中框范围，否则整段；手柄与色块只跟随选区，不随播放进度变化 */
const selectionRange = computed(() =>
  previewFile.value ? hoverRange.value : { start: 0, end: 100 },
)
/** 底部色块：对应框选选中的范围 */
const rangeStyle = computed(() => {
  const { start, end } = selectionRange.value
  const width = Math.max(0, end - start)
  return { left: `${start}%`, width: `${width}%` }
})
/** 白色播放竖线位置：悬浮预览时落在选中框范围内，否则跟随整体进度 */
const playheadStyle = computed(() => {
  if (previewFile.value) {
    const { start, end } = hoverRange.value
    const width = Math.max(0, end - start)
    const percent = start + (progress.value / 100) * width
    return { left: `calc(${percent}% - 1px)` }
  }
  return { left: `calc(${progress.value}% - 1px)` }
})
/** 底部当前时间码：预览素材时显示选区内的相对时间 */
const displayCurrentSec = computed(() =>
  previewFile.value ? Math.max(0, hoverTime.value - hoverStartSec.value) : editor.playheadSec,
)

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** 时间码：时:分:秒:帧（30fps） */
function timecode(seconds: number): string {
  const totalFrames = Math.max(0, Math.floor(seconds * 30))
  const frames = totalFrames % 30
  const totalSeconds = Math.floor(totalFrames / 30)
  return `${pad(Math.floor(totalSeconds / 3600))}:${pad(Math.floor(totalSeconds / 60) % 60)}:${pad(totalSeconds % 60)}:${pad(frames)}`
}

/** 把视频播放位置同步到当前片段内偏移 */
function syncVideo() {
  const el = video.value
  if (!el) return
  if (previewFile.value) {
    const seek = editor.previewSeek
    const target =
      seek == null
        ? hoverStartSec.value
        : Math.min(hoverEndSec.value, Math.max(hoverStartSec.value, seek))
    el.currentTime = target
    hoverTime.value = target
    return
  }
  const clip = activeClip.value
  if (!clip) return
  const offset = clip.startSec + (editor.playheadSec - clipStart(activeIndex.value, editor.clips))
  if (Number.isFinite(el.duration) && el.duration > 0) {
    el.currentTime = Math.min(Math.max(0, offset), el.duration)
  } else {
    el.currentTime = Math.max(0, offset)
  }
}

let raf = 0
let lastFrame = 0

function stopTicking() {
  cancelAnimationFrame(raf)
  raf = 0
  lastFrame = 0
}

function tick(time: number) {
  if (!playing.value) return
  // 预览素材时只播放素材本身，不推进粗剪时间轴
  if (previewFile.value) return
  if (!lastFrame) lastFrame = time
  const delta = (time - lastFrame) / 1000
  lastFrame = time
  const next = editor.playheadSec + delta
  if (next >= editor.duration) {
    editor.setPlayhead(editor.duration)
    pause()
    return
  }
  editor.setPlayhead(next)
  raf = requestAnimationFrame(tick)
}

function pause() {
  playing.value = false
  stopTicking()
  video.value?.pause()
}

function play() {
  if (!displayFile.value) return
  playing.value = true
  syncVideo()
  video.value?.play().catch(() => {
    /* 浏览器拒绝播放时保持暂停 */
  })
  stopTicking()
  if (!previewFile.value) raf = requestAnimationFrame(tick)
}

function togglePlay() {
  if (playing.value) pause()
  else play()
}

function onLoadedMetadata() {
  syncVideo()
  if (playing.value) {
    video.value?.play().catch(() => {
      /* 忽略播放失败 */
    })
  }
}

/** 悬浮预览时只循环播放选区内的片段 */
function onVideoTimeUpdate() {
  const el = video.value
  if (!el || !previewFile.value) return
  if (el.currentTime >= hoverEndSec.value - 0.05 || el.currentTime < hoverStartSec.value - 0.1) {
    el.currentTime = hoverStartSec.value
    hoverTime.value = hoverStartSec.value
    return
  }
  hoverTime.value = el.currentTime
}

function onVideoEnded() {
  const el = video.value
  if (!el || !previewFile.value) return
  el.currentTime = hoverStartSec.value
  hoverTime.value = hoverStartSec.value
  if (playing.value) {
    el.play().catch(() => {
      /* 忽略播放失败 */
    })
  }
}

/** 指针横向位置 → 时间轴进度 */
function scrubTo(clientX: number, track: HTMLElement) {
  const box = track.getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (clientX - box.left) / box.width))
  if (previewFile.value) {
    const percent = ratio * 100
    const start = hoverRange.value.start
    const end = hoverRange.value.end
    const relative =
      end > start ? Math.min(1, Math.max(0, (percent - start) / (end - start))) : 0
    const span = Math.max(0, hoverEndSec.value - hoverStartSec.value)
    const target = hoverStartSec.value + relative * span
    hoverTime.value = target
    if (video.value) video.value.currentTime = target
    return
  }
  if (!editor.duration) return
  editor.setPlayhead(ratio * editor.duration)
  syncVideo()
}

function onScrubDown(event: PointerEvent) {
  if (event.button !== 0) return
  const track = event.currentTarget as HTMLElement
  dragging.value = true
  track.setPointerCapture(event.pointerId)
  scrubTo(event.clientX, track)
}

function onScrubMove(event: PointerEvent) {
  // 悬浮在进度条上即可滑动视频进度，按住拖动同样生效
  scrubTo(event.clientX, event.currentTarget as HTMLElement)
}

function onScrubUp(event: PointerEvent) {
  if (!dragging.value) return
  dragging.value = false
  const track = event.currentTarget as HTMLElement
  if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId)
}

/** 指针横向位置 → 底部选区轨道内的百分比 */
function trackPercent(clientX: number) {
  const box = scrubEl.value?.getBoundingClientRect()
  if (!box || box.width <= 0) return 0
  return Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100))
}

/** 拖动左右手柄调整当前预览素材的选区长度 */
function beginRangeDrag(side: 'left' | 'right', event: PointerEvent) {
  const file = rangeFile.value
  if (event.button !== 0 || !file) return
  event.stopPropagation()
  event.preventDefault()
  // 未选中预览素材时先固定到当前片段，避免拖动时在时间轴片段之间跳变
  if (!previewFile.value) editor.setSelectedPreview(file.id)
  rangeHandle.value = side
  rangeOrigin = trackPercent(event.clientX)
  const range = editor.rangeOf(file.id)
  rangeDragStart = range.start
  rangeDragEnd = range.end
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function onRangeDrag(event: PointerEvent) {
  if (!rangeHandle.value) return
  event.stopPropagation()
  const file = rangeFile.value
  if (!file) return
  const delta = trackPercent(event.clientX) - rangeOrigin
  let boundary = 0
  if (rangeHandle.value === 'left') {
    const start = Math.min(Math.max(0, rangeDragStart + delta), rangeDragEnd - MIN_RANGE)
    editor.setRange(file.id, start, rangeDragEnd)
    boundary = start
  } else {
    const end = Math.max(Math.min(100, rangeDragEnd + delta), rangeDragStart + MIN_RANGE)
    editor.setRange(file.id, rangeDragStart, end)
    boundary = end
  }
  // 拖动手柄时视频画面同步跳到对应进度
  const target = Math.min(file.durationSec, Math.max(0, (boundary / 100) * file.durationSec))
  hoverTime.value = target
  const el = video.value
  if (el && Number.isFinite(el.duration) && el.duration > 0) el.currentTime = target
}

function endRangeDrag(event: PointerEvent) {
  if (!rangeHandle.value) return
  event.stopPropagation()
  const el = event.currentTarget as HTMLElement
  if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId)
  rangeHandle.value = null
}

/** 切换片段时同步视频源并继续播放 */
watch(
  () => activeFile.value?.id,
  async () => {
    if (previewFile.value) return
    await nextTick()
    syncVideo()
    if (playing.value) {
      video.value?.play().catch(() => {
        /* 新片段加载完成后由 loadedmetadata 继续播放 */
      })
    }
  },
)

/** 开始/结束悬浮预览或点选素材时暂停并同步视频源，跳到对应素材选区的起始画面 */
watch(
  () => [editor.hoverFileId, editor.selectedPreviewId],
  async () => {
    pause()
    hoverTime.value = 0
    await nextTick()
    syncVideo()
  },
)

/** 左侧素材选区悬浮滑动时，中间预览视频进度同步跟随 */
watch(
  () => editor.previewSeek,
  (sec) => {
    if (sec == null || !previewFile.value) return
    const target = Math.min(hoverEndSec.value, Math.max(hoverStartSec.value, sec))
    hoverTime.value = target
    const el = video.value
    if (el && Number.isFinite(el.duration) && el.duration > 0) el.currentTime = target
  },
)

/** 拖动缩略图选区时，预览视频与进度条实时跟随新范围 */
watch(
  () => [hoverRange.value.start, hoverRange.value.end],
  () => {
    if (!previewFile.value) return
    const el = video.value
    if (!el) return
    const current = el.currentTime
    if (current < hoverStartSec.value - 0.01 || current > hoverEndSec.value + 0.01) {
      el.currentTime = hoverStartSec.value
      hoverTime.value = hoverStartSec.value
    }
  },
)

/** 将预览中选中的视频片段导入右侧导出列表 */
function importSelected() {
  const file = displayFile.value
  if (!file) return
  const { start, end } = selectionRange.value
  const startSec = (start / 100) * file.durationSec
  const endSec = (end / 100) * file.durationSec
  editor.addClip(file.id, startSec, endSec)
  app.showToast(`已导入 ${file.name} 到导出列表`)
}

function openFullscreen() {
  if (displayFile.value) lightbox.open(displayFile.value)
}

onBeforeUnmount(stopTicking)
</script>

<template>
  <section class="edit-preview">
    <div class="preview-head">
      <h3>粗剪视频预览</h3>
      <small>{{ formatTime(displayDuration) }}</small>
      <button
        v-if="displayFile"
        v-tip="'导出视频'"
        type="button"
        class="preview-import"
        aria-label="导出视频"
        @click="importSelected"
      >
        <AppIcon name="Plus" />
      </button>
    </div>
    <div class="preview-stage">
      <template v-if="displayFile">
        <video
          v-if="displayFile.videoUrl"
          :key="displayFile.id"
          ref="video"
          :src="displayFile.videoUrl"
          :poster="displayFile.coverUrl"
          :aria-label="displayFile.name"
          muted
          playsinline
          preload="auto"
          @loadedmetadata="onLoadedMetadata"
          @timeupdate="onVideoTimeUpdate"
          @ended="onVideoEnded"
        />
        <img v-else :src="displayFile.coverUrl" :alt="displayFile.name" />
      </template>
      <div v-else class="preview-empty">发送剪辑需求后生成预览</div>
    </div>
    <span
      ref="scrubEl"
      class="preview-scrub"
      :class="{ dragging }"
      @pointerdown="onScrubDown"
      @pointermove="onScrubMove"
      @pointerup="onScrubUp"
      @pointercancel="onScrubUp"
    >
      <span
        v-if="displayFile"
        class="preview-film"
        :style="{ backgroundImage: `url(${displayFile.coverUrl})` }"
        aria-hidden="true"
      >
        <i
          v-for="(frame, index) in frames"
          :key="index"
          :style="{ backgroundImage: `url(${frame})` }"
        />
      </span>
      <span class="material-select" :style="rangeStyle" aria-hidden="true">
        <span
          class="material-handle left"
          @pointerdown="beginRangeDrag('left', $event)"
          @pointermove="onRangeDrag"
          @pointerup="endRangeDrag"
          @pointercancel="endRangeDrag"
        />
        <span
          class="material-handle right"
          @pointerdown="beginRangeDrag('right', $event)"
          @pointermove="onRangeDrag"
          @pointerup="endRangeDrag"
          @pointercancel="endRangeDrag"
        />
        <span
          v-tip="'导出视频片段'"
          class="material-add"
          role="button"
          aria-label="导出视频片段"
          @pointerdown.stop
          @click.stop="importSelected"
        >
          <AppIcon name="Plus" />
        </span>
      </span>
      <span class="preview-playhead" :style="playheadStyle" aria-hidden="true" />
    </span>
    <div class="preview-foot">
      <button
        v-if="displayFile"
        v-tip="playing ? '暂停' : '播放'"
        type="button"
        class="preview-play"
        :aria-label="playing ? '暂停' : '播放'"
        @click="togglePlay"
      >
        <AppIcon :name="playing ? 'Pause' : 'Play'" />
      </button>
      <span class="preview-time current">{{ timecode(displayCurrentSec) }}</span>
      <span class="preview-time total"> / {{ timecode(displayDuration) }}</span>
      <button
        v-if="displayFile"
        v-tip="'全屏预览'"
        type="button"
        class="preview-fullscreen"
        aria-label="全屏预览"
        @click="openFullscreen"
      >
        <AppIcon name="Maximize" />
      </button>
    </div>
  </section>
</template>
