<script setup lang="ts">
import AppPanel from '@/components/ui/AppPanel.vue'
import InfoField from '@/components/ui/InfoField.vue'
import { useLibraryStore } from '@/stores/library'
import type { VideoFile } from '@/types'

/** 基础信息面板：拍摄日期 / 体积 / 分辨率 / 帧率 / 原始目录 */
defineProps<{ file: VideoFile }>()

const library = useLibraryStore()
</script>

<template>
  <AppPanel>
    <h3>基础信息</h3>
    <InfoField label="拍摄日期" :value="file.attributes.date" />
    <InfoField label="文件大小" :value="`${file.sizeMB} MB`" />
    <InfoField label="分辨率" :value="file.resolution" />
    <InfoField label="帧率" :value="`${file.frameRate} fps`" />
    <InfoField label="原始目录" :value="`${library.workspace} / ${file.dir}`" />
  </AppPanel>
</template>
