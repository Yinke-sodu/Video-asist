<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import MediaThumb from '@/components/ui/MediaThumb.vue'
import { formatTime } from '@/utils/format'
import { clipStart } from '@/services/roughCut'
import type { Clip, VideoFile } from '@/types'

/** 单条候选：缩略图 + 文件名 + 时间区间 + 上移 / 移除 */
const props = defineProps<{
  clip: Clip
  file: VideoFile
  index: number
  active: boolean
}>()

const emit = defineEmits<{
  locate: []
  moveUp: []
  remove: []
}>()

function rangeLabel(position: number): string {
  const start = clipStart(position)
  return `${formatTime(start)} – ${formatTime(start + (props.clip.endSec - props.clip.startSec))}`
}
</script>

<template>
  <div class="row candidate" :class="{ selectedText: active }">
    <button class="grow" style="justify-content: flex-start; text-align: left" @click="emit('locate')">
      <MediaThumb :src="file.coverUrl" variant="mini" />
      <span class="truncate">{{ file.name }}<br /><small>{{ rangeLabel(index) }}</small></span>
    </button>
    <AppButton v-if="index" icon="ArrowUp" title="上移" @click="emit('moveUp')" />
    <AppButton icon="X" title="移除候选" @click="emit('remove')" />
  </div>
</template>
