<script setup lang="ts">
import AppPanel from '@/components/ui/AppPanel.vue'
import InfoField from '@/components/ui/InfoField.vue'
import { AXES } from '@/constants/axes'
import type { VideoFile } from '@/types'

/** 智能分类面板：原型中跳过「拍摄日期」（已在基础信息展示），其余 4 项按顺序展示 */
const TAG_AXES = AXES.filter((axis) => axis.key !== 'date')

defineProps<{ file: VideoFile }>()
</script>

<template>
  <AppPanel>
    <h3>智能分类</h3>
    <InfoField
      v-for="axis in TAG_AXES"
      :key="axis.key"
      :label="axis.label"
      :value="file.attributes[axis.key]"
    />
  </AppPanel>
</template>
