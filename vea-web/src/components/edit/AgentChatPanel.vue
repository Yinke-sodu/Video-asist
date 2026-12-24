<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import ChatComposer from './ChatComposer.vue'
import ChatMessageList from './ChatMessageList.vue'
import { useEditorStore } from '@/stores/editor'

/** 中栏：Agent 会话（消息区 + 输入区） */
const editor = useEditorStore()
</script>

<template>
  <article class="stack">
    <div class="bar">
      <h3>Agent 会话</h3>
      <span class="pill">示例会话</span>
      <div class="grow"></div>
      <AppButton icon="Plus" label="新会话" @click="editor.resetSession()" />
    </div>
    <ChatMessageList />
    <ChatComposer />
  </article>
</template>
