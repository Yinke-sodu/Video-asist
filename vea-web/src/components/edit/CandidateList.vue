<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import CandidateRow from './CandidateRow.vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { useLibraryStore } from '@/stores/library'
import { clipStart } from '@/services/roughCut'
import type { Clip, VideoFile } from '@/types'

/** 右栏：导出列表（候选片段定位、上移、移除） */
const editor = useEditorStore()
const library = useLibraryStore()
const app = useAppStore()

const rows = computed(() =>
  editor.clips
    .map((clip) => ({
      clip,
      file: library.files.find((file) => file.id === clip.fileId),
    }))
    .filter((row): row is { clip: Clip; file: VideoFile } => Boolean(row.file)),
)

function exportClips() {
  if (!editor.clips.length) return
  app.showToast(`已导出 ${editor.clips.length} 个片段`)
}
</script>

<template>
  <aside class="edit-export">
    <div class="export-head">
      <h3>导出列表</h3>
      <button type="button" class="export-btn" :disabled="!editor.clips.length" @click="exportClips">
        <AppIcon name="Upload" />
        <span>导出</span>
      </button>
    </div>
    <div class="export-list">
      <CandidateRow
        v-for="(row, index) in rows"
        :key="row.clip.id"
        :clip="row.clip"
        :file="row.file"
        :index="index"
        :active="editor.activeIndex === index"
        :timeline-start="clipStart(index, editor.clips)"
        @locate="editor.locateClip(index)"
        @move-up="editor.moveClipUp(index)"
        @remove="editor.removeClip(index)"
        @export="app.showToast(`已导出 ${row.file.name}`)"
      />
    </div>
  </aside>
</template>
