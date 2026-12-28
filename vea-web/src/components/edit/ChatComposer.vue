<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { useEditorStore } from '@/stores/editor'

/** 输入区：需求输入 + 发送 */
const editor = useEditorStore()
const text = ref('')

function submit() {
  if (editor.send(text.value)) text.value = ''
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    submit()
  }
}
</script>

<template>
  <div class="composer-inner">
    <textarea
      v-model="text"
      placeholder="输入剪辑需求，按 Enter 发送"
      @keydown="onKeydown"
    />
    <div class="composer-foot">
      <div class="composer-suggestions">
        <button type="button" class="suggest-btn" @click="text = '选出其中有小狗的画面'">
          选出其中有小狗的画面
        </button>
        <button type="button" class="suggest-btn" @click="text = '选出其中的空镜'">
          选出其中的空镜
        </button>
      </div>
      <button type="button" class="send-btn" @click="submit">
        <AppIcon name="Send" />
        <span>发送</span>
      </button>
    </div>
  </div>
</template>
