<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import { AXES } from '@/constants/axes'
import type { AxisKey } from '@/types'

/** 层级配置弹窗中的单层：维度下拉 + 上移 + 移除 */
defineProps<{
  axis: AxisKey
  index: number
  /** 当前草稿已使用的维度，用于禁用重复选项（与原型一致：包含自身） */
  taken: AxisKey[]
  canRemove: boolean
}>()

const emit = defineEmits<{ change: [AxisKey]; moveUp: []; remove: [] }>()

function onChange(event: Event) {
  emit('change', (event.target as HTMLSelectElement).value as AxisKey)
}
</script>

<template>
  <div class="row panel">
    <b>第 {{ index + 1 }} 层</b>
    <select class="grow" :aria-label="`第 ${index + 1} 层`" :value="axis" @change="onChange">
      <option
        v-for="option in AXES"
        :key="option.key"
        :value="option.key"
        :disabled="taken.includes(option.key)"
      >
        {{ option.label }}
      </option>
    </select>
    <AppButton v-if="index" icon="ArrowUp" title="上移" @click="emit('moveUp')" />
    <AppButton v-if="canRemove" icon="X" title="移除此层" @click="emit('remove')" />
  </div>
</template>
