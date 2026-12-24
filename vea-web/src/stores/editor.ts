import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { CLIP_SECONDS, INITIAL_CHOSEN_IDS } from '@/constants/defaults'
import { buildAgentReply } from '@/services/agent'
import { clipIndexAt, clipStart, createClips, totalDuration } from '@/services/roughCut'
import { useAppStore } from '@/stores/app'
import { useLibraryStore } from '@/stores/library'
import { useSelectionStore } from '@/stores/selection'
import type { ChatMessage, Clip } from '@/types'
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

  function setPlayhead(value: number) {
    playheadSec.value = Math.min(Math.max(0, Math.round(value)), duration.value)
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
    playheadSec.value = 0
    return true
  }

  function resetSession() {
    messages.value = []
    clips.value = []
    playheadSec.value = 0
  }

  function locateClip(index: number) {
    playheadSec.value = clipStart(index)
  }

  function moveClipUp(index: number) {
    if (index <= 0 || index >= clips.value.length) return
    clips.value = moveItem(clips.value, index, index - 1)
    playheadSec.value = clipStart(index - 1)
  }

  function removeClip(index: number) {
    const activeFileId = activeClip.value?.fileId
    clips.value = clips.value.filter((_, position) => position !== index)
    const nextIndex = activeFileId
      ? clips.value.findIndex((clip) => clip.fileId === activeFileId)
      : -1
    playheadSec.value = Math.max(0, nextIndex) * CLIP_SECONDS
  }

  return {
    messages,
    clips,
    playheadSec,
    duration,
    activeIndex,
    activeClip,
    activeFile,
    setPlayhead,
    send,
    resetSession,
    locateClip,
    moveClipUp,
    removeClip,
  }
})
