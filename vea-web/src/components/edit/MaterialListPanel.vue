<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import MaterialRow from './MaterialRow.vue'
import { useLibraryStore } from '@/stores/library'
import { useSelectionStore } from '@/stores/selection'

/** 左栏：会话素材列表，已勾选项排在最前 */
const library = useLibraryStore()
const selection = useSelectionStore()
const router = useRouter()

const sortedFiles = computed(() =>
  [...library.files].sort(
    (a, b) => Number(selection.has(b.id)) - Number(selection.has(a.id)),
  ),
)
</script>

<template>
  <aside class="material-panel">
    <div class="split">
      <h3>素材列表 · {{ selection.chosenCount }}</h3>
      <AppButton icon="Plus" title="前往智能整理" @click="router.push('/organize')" />
    </div>
    <div class="group">{{ library.workspace }} · 勾选会话素材</div>
    <MaterialRow
      v-for="file in sortedFiles"
      :key="file.id"
      :file="file"
      :checked="selection.has(file.id)"
      @toggle="selection.toggle(file.id)"
    />
  </aside>
</template>
