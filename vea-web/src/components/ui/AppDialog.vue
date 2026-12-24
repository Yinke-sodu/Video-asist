<script setup lang="ts">
import { ref, watch } from 'vue'
import AppButton from './AppButton.vue'

/** 通用弹窗：原生 <dialog> + showModal，结构与原型 modal() 一致 */
const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ 'update:open': [boolean] }>()

const dialogRef = ref<HTMLDialogElement | null>(null)

watch(
  () => props.open,
  (open) => {
    const element = dialogRef.value
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  },
  { immediate: true, flush: 'post' },
)

function close() {
  emit('update:open', false)
}
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialogRef" @close="close">
      <div class="split">
        <h2>{{ title }}</h2>
        <AppButton icon="X" title="关闭" @click="close" />
      </div>
      <slot />
    </dialog>
  </Teleport>
</template>
