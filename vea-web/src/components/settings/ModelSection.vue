<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import { MODEL_OPTIONS } from '@/constants/defaults'

/** Agent 模型设置：会话模型 + 模型名称/ID */
const model = defineModel<string>('model', { required: true })
const modelId = defineModel<string>('modelId', { required: true })
</script>

<template>
  <div class="panel">
    <h3 class="row"><AppIcon name="Bot" /> Agent 模型设置</h3>
    <div class="split">
      <label>会话模型</label>
      <select v-model="model">
        <option v-for="option in MODEL_OPTIONS" :key="option">{{ option }}</option>
      </select>
    </div>
    <div class="split">
      <label>模型名称 / ID</label>
      <input v-model="modelId" placeholder="自定义模型时填写" />
    </div>
  </div>
</template>
