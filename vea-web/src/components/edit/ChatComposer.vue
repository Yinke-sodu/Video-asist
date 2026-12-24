<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useEditorStore } from '@/stores/editor'

/** 输入区：Enter 发送 / Shift+Enter 换行 / 快捷指令 */
const editor = useEditorStore()
const text = ref('')

function submit() {
  if (editor.send(text.value)) text.value = ''
}

function submitNoVoice() {
  if (editor.send('仅保留无语音片段')) text.value = ''
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    submit()
  }
}
</script>

<template>
  <div class="composer">
    <textarea
      v-model="text"
      class="wide"
      rows="3"
      placeholder="输入剪辑需求，按 Enter 发送"
      @keydown="onKeydown"
    />
    <div class="split">
      <AppButton icon="Sparkles" label="仅保留无语音" class="soft" @click="submitNoVoice" />
      <AppButton icon="Send" label="发送" class="primary" @click="submit" />
    </div>
  </div>
</template>
