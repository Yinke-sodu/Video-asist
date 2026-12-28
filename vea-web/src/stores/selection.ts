import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { INITIAL_CHOSEN_IDS } from '@/constants/defaults'

/**
 * 跨页共享的素材勾选集合。
 * 对应原型中的 `chosen`（Set），此处用数组以保留插入顺序，供剪辑页按顺序生成候选。
 */
export const useSelectionStore = defineStore('selection', () => {
  const chosenIds = ref<string[]>([...INITIAL_CHOSEN_IDS])
  const chosenCount = computed(() => chosenIds.value.length)

  function has(id: string): boolean {
    return chosenIds.value.includes(id)
  }

  function toggle(id: string) {
    chosenIds.value = has(id)
      ? chosenIds.value.filter((item) => item !== id)
      : [...chosenIds.value, id]
  }

  function add(id: string) {
    if (!has(id)) chosenIds.value = [...chosenIds.value, id]
  }

  /** 直接设置选中集合（用于单选与 Shift 连选） */
  function set(ids: string[]) {
    chosenIds.value = [...new Set(ids)]
  }

  /** 清空全部选中状态 */
  function clear() {
    chosenIds.value = []
  }

  return { chosenIds, chosenCount, has, toggle, add, set, clear }
})
