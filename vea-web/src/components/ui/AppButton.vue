<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

/**
 * 通用按钮：替代原型中的 btn() 工厂。
 * 只负责渲染结构，行为一律通过 @click 由使用方传入，禁止在模板字符串里写语句。
 */
const props = defineProps<{
  icon?: string
  /** 纯文本按钮文案；不传时使用默认插槽承载富文本内容 */
  label?: string
  /** 无障碍名称；缺省时回退到 label */
  title?: string
  disabled?: boolean
}>()

const accessibleName = computed(() => props.title ?? props.label)
</script>

<template>
  <button :title="accessibleName" :aria-label="accessibleName" :disabled="disabled">
    <AppIcon v-if="icon" :name="icon" />
    <template v-if="label">{{ label }}</template>
    <slot v-else />
  </button>
</template>
