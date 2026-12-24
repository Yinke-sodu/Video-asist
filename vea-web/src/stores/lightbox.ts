import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { VideoFile } from '@/types'

/**
 * 全屏播放浮层状态：双击文件卡打开，Esc / 关闭按钮 / 点击遮罩退出。
 * 只保存需要播放的视频，不持有播放进度。
 */
export const useLightboxStore = defineStore('lightbox', () => {
  const current = ref<{ url: string; name: string } | null>(null)

  function open(file: VideoFile) {
    if (!file.videoUrl) return
    current.value = { url: file.videoUrl, name: file.name }
  }

  function close() {
    current.value = null
  }

  return { current, open, close }
})
