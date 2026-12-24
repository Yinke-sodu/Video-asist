<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { AXES } from '@/constants/axes'
import type { AxisKey } from '@/types'

/** 层级配置弹窗中的单层：维度下拉 + 上移 + 移除 */
defineProps<{
  axis: AxisKey
  index: number
  canRemove: boolean
}>()

const emit = defineEmits<{ change: [AxisKey]; moveUp: []; remove: [] }>()

function onChange(event: Event) {
  emit('change', (event.target as HTMLSelectElement).value as AxisKey)
}
</script>

<template>
  <div class="row panel level-row">
    <b>第 {{ index + 1 }} 层</b>
    <span class="select-wrap grow">
      <select :aria-label="`第 ${index + 1} 层`" :value="axis" @change="onChange">
        <option v-for="option in AXES" :key="option.key" :value="option.key">
          {{ option.label }}
        </option>
      </select>
      <AppIcon name="ChevronDown" class="select-caret" />
    </span>
    <AppButton v-if="index" icon="ArrowUp" title="上移" @click="emit('moveUp')" />
    <AppButton v-if="canRemove" icon="X" title="移除此层" @click="emit('remove')" />
  </div>
</template>
