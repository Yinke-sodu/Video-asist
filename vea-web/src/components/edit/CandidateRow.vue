<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import { vTip } from '@/directives/tooltip'
import { formatTime } from '@/utils/format'
import type { Clip, VideoFile } from '@/types'

/** 单条候选：缩略图 + 文件名 + 时间区间 + 导出 */
const props = defineProps<{
  clip: Clip
  file: VideoFile
  index: number
  active: boolean
  /** 该片段在时间轴上的起始秒数 */
  timelineStart: number
}>()

const emit = defineEmits<{
  locate: []
  moveUp: []
  remove: []
  export: []
}>()

function rangeLabel(): string {
  const start = props.timelineStart
  return `${formatTime(start)} – ${formatTime(start + (props.clip.endSec - props.clip.startSec))}`
}
</script>

<template>
  <div class="export-row">
    <button type="button" class="export-info" :title="file.name" @click="emit('locate')">
      <span class="export-thumb" :style="{ backgroundImage: `url(${file.coverUrl})` }"></span>
      <span class="export-text">
        <span class="export-name">{{ file.name }}</span>
        <small class="export-range">{{ rangeLabel() }}</small>
      </span>
    </button>
    <div class="export-actions">
      <button v-tip="'导出片段'" type="button" aria-label="导出片段" @click="emit('export')">
        <AppIcon name="Upload" />
      </button>
      <button v-tip="'删除片段'" type="button" aria-label="删除片段" @click="emit('remove')">
        <AppIcon name="Trash2" />
      </button>
    </div>
  </div>
</template>
