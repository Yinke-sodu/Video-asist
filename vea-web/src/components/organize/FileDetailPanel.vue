<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import BasicInfoPanel from './BasicInfoPanel.vue'
import FilePreview from './FilePreview.vue'
import SmartTagPanel from './SmartTagPanel.vue'
import { useOrganizerStore } from '@/stores/organizer'
import { useSelectionStore } from '@/stores/selection'

/** 右栏：文件预览与详情 */
const organizer = useOrganizerStore()
const selection = useSelectionStore()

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
      <div class="split" style="margin-top: 12px">
        <b>{{ organizer.selectedFile.name }}</b>
      </div>
      <BasicInfoPanel :file="organizer.selectedFile" />
      <SmartTagPanel :file="organizer.selectedFile" />
      <AppButton
        :icon="selection.has(organizer.selectedFile.id) ? 'Check' : 'Plus'"
        :label="selection.has(organizer.selectedFile.id) ? '已选' : '选作素材'"
        class="light wide"
        @click="toggleChosen"
      />
    </div>
  </section>
</template>
