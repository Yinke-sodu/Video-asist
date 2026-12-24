<script setup lang="ts">
import type { ChatMessage as ChatMessageModel } from '@/types'

/** 单条会话气泡：角色显式声明，不再依赖数组下标奇偶 */
defineProps<{ message: ChatMessageModel }>()
</script>

<template>
  <div class="msg" :class="{ me: message.role === 'user' }">{{ message.text }}</div>
</template>
