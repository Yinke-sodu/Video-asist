<script setup lang="ts">
/**
 * 滑块：统一 input[type=range] 的取值与无障碍标签。
 * 无障碍名称使用 label 而非 ariaLabel —— Vue 会把 aira-* 一律当作原生属性透传。
 */
defineProps<{
  modelValue: number
  max: number
  label: string
  min?: number
  step?: number
}>()

const emit = defineEmits<{ 'update:modelValue': [number] }>()

function onInput(event: Event) {
  emit('update:modelValue', Number((event.target as HTMLInputElement).value))
}
</script>

<template>
  <input
    type="range"
    :aria-label="label"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    @input="onInput"
  />
</template>
