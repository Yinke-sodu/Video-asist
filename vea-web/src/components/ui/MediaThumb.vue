<script setup lang="ts">
import { computed } from 'vue'

/**
 * 封面缩略图：统一替代原型中的 bg() / .thumb / .mini / .covers 内嵌背景图。
 * variant=cover 时不输出类名，用于文件夹卡的封面拼贴。
 */
const props = defineProps<{
  src: string
  variant?: 'thumb' | 'mini' | 'cover'
  /** thumb 变体右下角的时长角标 */
  time?: string
}>()

const style = computed(() => ({ backgroundImage: `url(${props.src})` }))
const variantClass = computed(() => (props.variant === 'cover' ? undefined : props.variant ?? 'thumb'))
</script>

<template>
  <div :class="variantClass" :style="style">
    <span v-if="time" class="time">{{ time }}</span>
  </div>
</template>
