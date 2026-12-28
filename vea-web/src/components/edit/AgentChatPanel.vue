<script setup lang="ts">
import ChatComposer from './ChatComposer.vue'
import { useEditorStore } from '@/stores/editor'

/** 中栏底部：输入区（有会话记录时在输入区上方展示消息） */
const editor = useEditorStore()
</script>

<template>
  <article class="edit-composer">
    <div v-if="editor.messages.length" class="edit-chat">
      <div
        v-for="message in editor.messages"
        :key="message.id"
        class="edit-msg"
        :class="{ me: message.role === 'user' }"
      >
        {{ message.text }}
      </div>
    </div>
    <ChatComposer />
  </article>
</template>
