<script setup lang="ts">
import MaterialRow from './MaterialRow.vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore } from '@/stores/editor'
import { useLibraryStore } from '@/stores/library'
import { useSelectionStore } from '@/stores/selection'
import type { VideoFile } from '@/types'

/** 左栏：会话素材列表，保持固定顺序；仅支持单选 */
const library = useLibraryStore()
const selection = useSelectionStore()
const editor = useEditorStore()
const app = useAppStore()

function onPreview(id: string | null) {
  editor.setHoverFile(id)
  editor.setPreviewSeek(null)
}

function onSeek(file: VideoFile, time: number) {
  if (editor.hoverFileId !== file.id) editor.setHoverFile(file.id)
  editor.setPreviewSeek(time)
}

function onSelect(file: VideoFile) {
  // 单选：只保留当前点击的素材，并让中间预览跳到对应画面
  selection.set([file.id])
  editor.setPreviewSeek(null)
  editor.setSelectedPreview(file.id)
}

function onAdd(file: VideoFile) {
  const { start, end } = editor.rangeOf(file.id)
  const startSec = (start / 100) * file.durationSec
  const endSec = (end / 100) * file.durationSec
  editor.addClip(file.id, startSec, endSec)
  app.showToast(`已导入 ${file.name} 到导出列表`)
}
</script>

<template>
  <aside class="edit-material">
    <div class="edit-material-head">
      <h3>素材列表 · {{ library.files.length }}</h3>
    </div>
    <div class="edit-material-list">
      <MaterialRow
        v-for="file in library.files"
        :key="file.id"
        :file="file"
        :checked="selection.has(file.id)"
        :hovered="editor.hoverFileId === file.id"
        :range="editor.rangeOf(file.id)"
        @select="onSelect(file)"
        @preview="onPreview"
        @range="editor.setRange(file.id, $event.start, $event.end)"
        @seek="onSeek(file, $event)"
        @add="onAdd(file)"
      />
    </div>
  </aside>
</template>
