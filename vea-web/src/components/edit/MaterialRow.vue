<script setup lang="ts">
import MediaThumb from '@/components/ui/MediaThumb.vue'
import { formatTime } from '@/utils/format'
import type { VideoFile } from '@/types'

/** 素材行：复选框 + 缩略图 + 文件名/时长；整行可点击切换勾选 */
const props = defineProps<{ file: VideoFile; checked: boolean }>()
const emit = defineEmits<{ toggle: [] }>()</script>

<template>
  <button @click="emit('toggle')">
    <input tabindex="-1" type="checkbox" style="pointer-events: none" :checked="checked" />
    <MediaThumb :src="file.coverUrl" variant="mini" style="width: 48px; height: 35px" />
    <span class="truncate">{{ file.name }}<br /><small>{{ formatTime(file.durationSec) }}</small></span>
  </button>
</template>
