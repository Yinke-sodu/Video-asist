import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { INITIAL_CHOSEN_IDS } from '@/constants/defaults'
import { buildAgentReply } from '@/services/agent'
import { clipIndexAt, clipStart, createClips, totalDuration } from '@/services/roughCut'
import { useAppStore } from '@/stores/app'
import { useLibraryStore } from '@/stores/library'
import { useSelectionStore } from '@/stores/selection'
import type { ChatMessage, Clip, VideoFile } from '@/types'

/** 素材列表布局：列表 / 导出行 */
export type MaterialView = 'list' | 'export'
import { moveItem } from '@/utils/array'

let messageSeq = 0
function nextMessageId(): string {
  messageSeq += 1
  return `msg-${messageSeq}`
}

/**
 * 视频剪辑页状态：会话消息、候选片段、播放头。
 * 对应原型中的 messages / clips / sel / pos。
 */
export const useEditorStore = defineStore('editor', () => {
  const library = useLibraryStore()
  const selection = useSelectionStore()
  const app = useAppStore()

  const messages = ref<ChatMessage[]>([])
  /** 初始候选与原型一致：chosen 的 4 条素材各取 5 秒 */
  const clips = ref<Clip[]>(createClips(INITIAL_CHOSEN_IDS))
  const playheadSec = ref(0)

  const duration = computed(() => totalDuration(clips.value))
  const activeIndex = computed(() => clipIndexAt(clips.value, playheadSec.value))
  const activeClip = computed<Clip | null>(() => clips.value[activeIndex.value] ?? null)
  const activeFile = computed(() => {
    const clip = activeClip.value
    if (!clip) return null
    return library.files.find((file) => file.id === clip.fileId) ?? null
  })

  /** 左侧素材列表悬浮预览：优先在中间预览区展示当前悬浮的素材 */
  const hoverFileId = ref<string | null>(null)
  const hoverFile = computed<VideoFile | null>(() => {
    if (!hoverFileId.value) return null
    return library.files.find((file) => file.id === hoverFileId.value) ?? null
  })

  function setHoverFile(id: string | null) {
    hoverFileId.value = id
  }

  /** 左侧素材列表点选后保留的预览素材：鼠标移出后仍展示对应素材画面 */
  const selectedPreviewId = ref<string | null>(null)
  const selectedPreviewFile = computed<VideoFile | null>(() => {
    if (!selectedPreviewId.value) return null
    return library.files.find((file) => file.id === selectedPreviewId.value) ?? null
  })

  function setSelectedPreview(id: string | null) {
    selectedPreviewId.value = id
  }

  /** 左侧素材选区悬浮滑动时，同步驱动中间预览视频的播放进度（秒） */
  const previewSeek = ref<number | null>(null)
  function setPreviewSeek(sec: number | null) {
    previewSeek.value = sec
  }

  /** 每条素材在缩略图上拖出的选取范围（百分比），默认整段 0-100 */
  const ranges = ref<Record<string, { start: number; end: number }>>({})
  function setRange(fileId: string, start: number, end: number) {
    ranges.value = { ...ranges.value, [fileId]: { start, end } }
  }
  function rangeOf(fileId: string) {
    return ranges.value[fileId] ?? { start: 0, end: 100 }
  }

  function setPlayhead(value: number) {
    playheadSec.value = Math.min(Math.max(0, value), duration.value)
  }

  /** 发送剪辑意图；返回是否真正发送（用于清空输入框） */
  function send(input: string): boolean {
    const text = input.trim()
    if (!text || !selection.chosenCount) {
      app.showToast('请勾选素材并输入剪辑需求')
      return false
    }
    const result = buildAgentReply(text, selection.chosenIds, library.files)
    messages.value.push(
      { id: nextMessageId(), role: 'user', text },
      { id: nextMessageId(), role: 'agent', text: result.reply },
    )
    clips.value = result.clips
    // 发送新需求后清空所有素材的选区缓存，预览范围恢复整段 0-100%
    ranges.value = {}
    playheadSec.value = 0
    // 发送新需求后退出素材预览态，预览切到新生成的片段并恢复整段选区
    hoverFileId.value = null
    selectedPreviewId.value = null
    previewSeek.value = null
    return true
  }

  function resetSession() {
    messages.value = []
    clips.value = []
    playheadSec.value = 0
  }

  function locateClip(index: number) {
    playheadSec.value = clipStart(index, clips.value)
  }

  function moveClipUp(index: number) {
    if (index <= 0 || index >= clips.value.length) return
    clips.value = moveItem(clips.value, index, index - 1)
    playheadSec.value = clipStart(index - 1, clips.value)
  }

  function removeClip(index: number) {
    const activeFileId = activeClip.value?.fileId
    clips.value = clips.value.filter((_, position) => position !== index)
    const nextIndex = activeFileId
      ? clips.value.findIndex((clip) => clip.fileId === activeFileId)
      : -1
    playheadSec.value = clipStart(Math.max(0, nextIndex), clips.value)
  }

  /** 左侧素材列表布局：列表 / 导出行两态循环 */
  const materialView = ref<MaterialView>('list')
  function toggleMaterialView() {
    materialView.value = materialView.value === 'list' ? 'export' : 'list'
  }

  /** 将预览中选中的视频片段导入导出列表 */
  function addClip(fileId: string, startSec: number, endSec: number) {
    const start = Math.max(0, startSec)
    const end = Math.max(start + 0.1, endSec)
    const clip: Clip = {
      id: `clip-${fileId}-${Date.now()}-${clips.value.length}`,
      fileId,
      startSec: start,
      endSec: end,
    }
    clips.value = [...clips.value, clip]
    return clip
  }

  return {
    messages,
    clips,
    playheadSec,
    duration,
    activeIndex,
    activeClip,
    activeFile,
    hoverFileId,
    hoverFile,
    setHoverFile,
    selectedPreviewId,
    selectedPreviewFile,
    setSelectedPreview,
    previewSeek,
    setPreviewSeek,
    ranges,
    setRange,
    rangeOf,
    setPlayhead,
    send,
    resetSession,
    locateClip,
    moveClipUp,
    removeClip,
    addClip,
    materialView,
    toggleMaterialView,
  }
})
