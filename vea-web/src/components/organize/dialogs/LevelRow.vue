<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { AXES } from '@/constants/axes'
import type { AxisKey } from '@/types'

/** 层级配置弹窗中的单层：可拖拽/键盘排序的标签 + 维度下拉菜单 + 上移 / 移除 */
const props = defineProps<{
  axis: AxisKey
  index: number
  canRemove: boolean
}>()

const emit = defineEmits<{ change: [AxisKey]; moveUp: []; remove: [] }>()

/** 下拉菜单是否展开（在选项框下方显示自定义菜单，不使用原生 select 弹层） */
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const currentLabel = computed(
  () => AXES.find((option) => option.key === props.axis)?.label ?? props.axis,
)

function choose(axis: AxisKey) {
  emit('change', axis)
  open.value = false
}

function onDocPointerDown(event: PointerEvent) {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

watch(open, (isOpen) => {
  if (isOpen) {
    document.addEventListener('pointerdown', onDocPointerDown)
    document.addEventListener('keydown', onDocKeydown)
  } else {
    document.removeEventListener('pointerdown', onDocPointerDown)
    document.removeEventListener('keydown', onDocKeydown)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
})
</script>

<template>
  <div class="row panel level-row">
    <button
      type="button"
      class="level-handle"
      aria-pressed="false"
      aria-describedby="level-sort-help"
    >
      第 {{ index + 1 }} 层
      <span class="sr-only">{{ currentLabel }}</span>
    </button>
    <span ref="root" class="select-wrap grow" :class="{ open }">
      <button
        type="button"
        class="select-trigger"
        :aria-label="`第 ${index + 1} 层`"
        aria-haspopup="listbox"
        :aria-expanded="open"
        @click="open = !open"
      >
        {{ currentLabel }}
        <AppIcon name="ChevronDown" />
      </button>
      <div v-if="open" class="select-menu" role="listbox" :aria-label="`第 ${index + 1} 层`">
        <button
          v-for="option in AXES"
          :key="option.key"
          type="button"
          role="option"
          :aria-selected="option.key === axis"
          :class="{ on: option.key === axis }"
          @click="choose(option.key)"
        >
          {{ option.label }}
        </button>
      </div>
    </span>
    <AppButton v-if="index" icon="ArrowUp" title="上移" @click="emit('moveUp')" />
    <span v-else class="btn-placeholder" aria-hidden="true" />
    <AppButton v-if="canRemove" icon="X" title="移除此层" @click="emit('remove')" />
  </div>
</template>
