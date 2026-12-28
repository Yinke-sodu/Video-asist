import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { DEFAULT_WORKSPACE } from '@/constants/defaults'
import { videoRepository } from '@/repositories/videoRepository'
import type { VideoFile } from '@/types'

/**
 * 素材库：工作目录与其下素材。
 * 对应原型中的 `workspace` 与 `files` 常量，是全局唯一的素材数据来源。
 */
export const useLibraryStore = defineStore('library', () => {
  const workspace = ref(DEFAULT_WORKSPACE)
  const files = ref<VideoFile[]>(videoRepository.listFiles())
  const directories = ref<string[]>(videoRepository.listDirectories())

  const totalCount = computed(() => files.value.length)

  function countByDirectory(dir: string): number {
    return files.value.filter((file) => file.dir === dir).length
  }

  /** 清空当前素材列表 */
  function clearFiles() {
    files.value = []
  }

  /** 从素材列表移除指定素材 */
  function removeFile(id: string) {
    files.value = files.value.filter((file) => file.id !== id)
  }

  return { workspace, files, directories, totalCount, countByDirectory, clearFiles, removeFile }
})
