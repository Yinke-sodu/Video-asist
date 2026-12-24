<script setup lang="ts">
import type { ToolConfig } from '@/types'

/** 单个 MCP 工具配置：启用开关 + 服务地址 */
const props = defineProps<{ tool: ToolConfig }>()
const emit = defineEmits<{ 'update:tool': [ToolConfig] }>()

function patch(part: Partial<ToolConfig>) {
  emit('update:tool', { ...props.tool, ...part })
}

function onToggle(event: Event) {
  patch({ enabled: (event.target as HTMLInputElement).checked })
}

function onEndpointInput(event: Event) {
  patch({ endpoint: (event.target as HTMLInputElement).value })
}
</script>

<template>
  <hr />
  <div class="split">
    <b>{{ tool.name }}</b>
    <label>
      <input style="width: auto" type="checkbox" :checked="tool.enabled" @change="onToggle" />
      启用
    </label>
  </div>
  <div class="split">
    <label>MCP 服务地址</label>
    <input
      type="url"
      :value="tool.endpoint"
      placeholder="http://localhost:端口/mcp"
      @input="onEndpointInput"
    />
  </div>
</template>
