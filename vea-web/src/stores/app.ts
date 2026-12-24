import { defineStore } from 'pinia'
import { ref } from 'vue'
import { TOAST_DURATION } from '@/constants/defaults'

/** 全局轻提示：文案 + 自动消失 */
export const useAppStore = defineStore('app', () => {
  const toastMessage = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  function showToast(message: string) {
    toastMessage.value = message
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      toastMessage.value = ''
    }, TOAST_DURATION)
  }

  return { toastMessage, showToast }
})
