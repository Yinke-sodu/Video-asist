<script setup lang="ts">
import CoverPreview from '@/components/player/CoverPreview.vue'
import type { VideoFile } from '@/types'

/** 详情页预览：只展示封面图，父级以 file.id 作为 key 重新挂载 */
defineProps<{ file: VideoFile }>()
</script>

<template>
  <CoverPreview :src="file.coverUrl" :alt="file.name" :video-url="file.videoUrl" />
</template>
