<script setup lang="ts">
import { computed } from 'vue'
import CandidateRow from './CandidateRow.vue'
import { useEditorStore } from '@/stores/editor'
import { useLibraryStore } from '@/stores/library'
import type { Clip, VideoFile } from '@/types'

/** 候选列表：定位、上移、移除 */
const editor = useEditorStore()
const library = useLibraryStore()

const rows = computed(() =>
  editor.clips
    .map((clip) => ({
      clip,
      file: library.files.find((file) => file.id === clip.fileId),
    }))
    .filter((row): row is { clip: Clip; file: VideoFile } => Boolean(row.file)),
)
</script>

<template>
  <div class="split">
    <h3>候选列表 · {{ editor.clips.length }}</h3>
    <small>每条 5 秒</small>
  </div>
  <CandidateRow
    v-for="(row, index) in rows"
    :key="row.clip.id"
    :clip="row.clip"
    :file="row.file"
    :index="index"
    :active="editor.activeIndex === index"
    @locate="editor.locateClip(index)"
    @move-up="editor.moveClipUp(index)"
    @remove="editor.removeClip(index)"
  />
</template>
