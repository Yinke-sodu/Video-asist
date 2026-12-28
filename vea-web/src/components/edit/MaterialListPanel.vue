<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import MaterialRow from './MaterialRow.vue'
import { useAppStore } from '@/stores/app'
import { useEditorStore, type MaterialView } from '@/stores/editor'
import { useLibraryStore } from '@/stores/library'
import { useSelectionStore } from '@/stores/selection'
import type { VideoFile } from '@/types'

/** 左栏：会话素材列表，保持固定顺序；仅支持单选 */
const library = useLibraryStore()
const selection = useSelectionStore()
const editor = useEditorStore()
const app = useAppStore()

/** 素材列表视图两态按钮：列表 ↔ 导出行 */
const MATERIAL_VIEW_META: Record<MaterialView, { label: string; icon: string }> = {
  list: { label: '列表', icon: 'SquareBottomDashedScissors' },
  export: { label: '导出行', icon: 'List' },
}
const nextMaterialView = computed<MaterialView>(() =>
  editor.materialView === 'list' ? 'export' : 'list',
)

/** 防止快速连点（双击）把两态切换又切回原布局，造成“点不动”的错觉 */
let lastLayoutToggle = 0
function onToggleLayout() {
  const now = performance.now()
  if (now - lastLayoutToggle < 300) return
  lastLayoutToggle = now
  editor.toggleMaterialView()
}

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

function onClearAll() {
  if (!library.files.length) return
  library.clearFiles()
  selection.clear()
  editor.setSelectedPreview(null)
  editor.setHoverFile(null)
  app.showToast('已清空素材列表')
}

function onRemove(file: VideoFile) {
  library.removeFile(file.id)
  selection.set(selection.chosenIds.filter((id) => id !== file.id))
  if (editor.selectedPreviewId === file.id) editor.setSelectedPreview(null)
  if (editor.hoverFileId === file.id) editor.setHoverFile(null)
  app.showToast(`已删除 ${file.name}`)
}
</script>

<template>
  <aside class="edit-material">
    <div class="edit-material-head">
      <h3>素材列表 · {{ library.files.length }}</h3>
      <div class="edit-material-actions">
        <AppButton
          type="button"
          class="icon-btn material-layout-btn"
          :icon="MATERIAL_VIEW_META[editor.materialView].icon"
          :title="`切换为${MATERIAL_VIEW_META[nextMaterialView].label}`"
          :tip="`切换为${MATERIAL_VIEW_META[nextMaterialView].label}`"
          @click="onToggleLayout"
        />
        <AppButton
          type="button"
          class="icon-btn material-clear-btn"
          icon="Trash2"
          title="清空全部"
          tip="清空全部"
          :disabled="!library.files.length"
          @click="onClearAll"
        />
      </div>
    </div>
    <div class="edit-material-list" :class="`view-${editor.materialView}`">
      <MaterialRow
        v-for="file in library.files"
        :key="file.id"
        :file="file"
        :checked="selection.has(file.id)"
        :hovered="editor.hoverFileId === file.id"
        :range="editor.rangeOf(file.id)"
        :row="editor.materialView === 'export'"
        @select="onSelect(file)"
        @preview="onPreview"
        @range="editor.setRange(file.id, $event.start, $event.end)"
        @seek="onSeek(file, $event)"
        @add="onAdd(file)"
        @remove="onRemove(file)"
      />
    </div>
  </aside>
</template>
