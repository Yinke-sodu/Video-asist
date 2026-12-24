<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import AppButton from './AppButton.vue'

/**
 * 通用弹窗：普通 fixed 浮层 + 遮罩，不使用原生 <dialog> 的 top layer，
 * 避免浏览器元素选择器 / 拾取浮层无法命中弹窗内元素。
 */
const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ 'update:open': [boolean] }>()

function close() {
  emit('update:open', false)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) close()
}

watch(
  () => props.open,
  (open) => {
    if (open) window.addEventListener('keydown', onKeydown)
    else window.removeEventListener('keydown', onKeydown)
  },
  { immediate: true },
)

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="dialog-backdrop">
      <div class="dialog" role="dialog" aria-modal="true" :aria-label="title">
        <div class="split dialog-head">
          <h2>{{ title }}</h2>
          <AppButton icon="X" title="关闭" @click="close" />
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
