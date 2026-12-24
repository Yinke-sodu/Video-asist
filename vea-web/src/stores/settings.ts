import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createDefaultConfig } from '@/constants/defaults'
import type { AppConfig } from '@/types'

/** 设置页配置（仅内存暂存，与原型「刷新后重置」一致） */
export const useSettingsStore = defineStore('settings', () => {
  const config = ref<AppConfig>(createDefaultConfig())

  function commit(next: AppConfig) {
    config.value = next
  }

  return { config, commit }
})
