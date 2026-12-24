<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import BasicInfoPanel from './BasicInfoPanel.vue'
import FilePreview from './FilePreview.vue'
import SmartTagPanel from './SmartTagPanel.vue'
import { useOrganizerStore } from '@/stores/organizer'
import { useSelectionStore } from '@/stores/selection'

/** 右栏：文件预览与详情 */
const organizer = useOrganizerStore()
const selection = useSelectionStore()

/** 多选时只展示选中数量，隐藏仅对单个文件有效的详情信息 */
const selectedCount = computed(() => organizer.selectedIds.length)
const isMulti = computed(() => selectedCount.value > 1)

function toggleChosen() {
  const file = organizer.selectedFile
  if (file) selection.toggle(file.id)
}
</script>

<template>
  <section id="detail">
    <div class="bar">
      <h3>文件预览与详情</h3>
    </div>
    <div v-if="organizer.selectedFile" class="pad">
      <FilePreview :key="organizer.selectedFile.id" :file="organizer.selectedFile" />
      <div class="split" :style="{ marginTop: '12px', marginBottom: isMulti ? '16px' : undefined }">
        <b>{{ isMulti ? `已选 ${selectedCount} 个文件` : organizer.selectedFile.name }}</b>
      </div>
      <template v-if="!isMulti">
        <BasicInfoPanel :file="organizer.selectedFile" />
        <SmartTagPanel :file="organizer.selectedFile" />
      </template>
      <AppButton
        :icon="selection.has(organizer.selectedFile.id) ? 'Check' : 'Plus'"
        :label="selection.has(organizer.selectedFile.id) ? '已选' : '选作素材'"
        class="picked wide"
        @click="toggleChosen"
      />
    </div>
  </section>
</template>
