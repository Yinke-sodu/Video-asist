<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ChatMessage from './ChatMessage.vue'
import { useEditorStore } from '@/stores/editor'

/** 会话消息区：引导消息 + 气泡列表 + 空会话时的示例对话 */
const editor = useEditorStore()
const container = ref<HTMLElement | null>(null)

watch(
  () => editor.messages.length,
  async () => {
    await nextTick()
    if (container.value) container.value.scrollTop = container.value.scrollHeight
  },
)
</script>

<template>
  <div ref="container" class="chat grow">
    <div class="row mark"><AppIcon name="Bot" /> VEA Agent</div>
    <div class="msg">
      从左侧勾选素材，告诉我你希望怎样剪辑。<br />
      <small>演示规则：每条取前 5 秒，支持“无语音”或“有语音”筛选。</small>
    </div>
    <ChatMessage v-for="message in editor.messages" :key="message.id" :message="message" />
    <template v-if="!editor.messages.length && editor.clips.length">
      <div class="msg me">把素材剪成旅行短片。</div>
      <div class="msg">示例粗剪已就绪。点击右侧候选可定位片段。</div>
    </template>
  </div>
</template>
