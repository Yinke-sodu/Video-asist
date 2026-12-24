<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import McpToolSection from './McpToolSection.vue'
import ModelSection from './ModelSection.vue'
import SimilaritySection from './SimilaritySection.vue'
import { validateSettings } from '@/services/settingsValidate'
import { useAppStore } from '@/stores/app'
import { useSettingsStore } from '@/stores/settings'
import type { AppConfig } from '@/types'

/** 设置表单：本地草稿 + 校验 + 保存 / 放弃更改 */
const settings = useSettingsStore()
const app = useAppStore()

function cloneConfig(config: AppConfig): AppConfig {
  return { ...config, tools: config.tools.map((tool) => ({ ...tool })) }
}

const draft = ref<AppConfig>(cloneConfig(settings.config))

function reset() {
  draft.value = cloneConfig(settings.config)
}

function save() {
  const result = validateSettings(draft.value)
  if (!result.ok) {
    app.showToast(result.message)
    return
  }
  settings.commit(result.config)
  app.showToast('设置已暂存于本页，未修改真实配置')
}
</script>

<template>
  <section class="settings">
    <div class="form">
      <div class="split">
        <h2>设置</h2>
        <small>仅本页暂存 · 刷新后重置</small>
      </div>

      <ModelSection v-model:model="draft.model" v-model:model-id="draft.modelId" />
      <SimilaritySection v-model="draft.minSimilarity" />

      <div class="panel">
        <h3 class="row"><AppIcon name="Monitor" /> MCP 剪辑工具</h3>
        <p>填写工作站服务地址。设计稿不发起网络请求，不验证插件可用性。</p>
        <McpToolSection
          v-for="(tool, index) in draft.tools"
          :key="tool.key"
          :tool="tool"
          @update:tool="draft.tools[index] = $event"
        />
      </div>

      <div class="split">
        <AppButton icon="RefreshCw" label="放弃更改" @click="reset" />
        <AppButton icon="Check" label="保存设置" class="primary" @click="save" />
      </div>
    </div>
  </section>
</template>
