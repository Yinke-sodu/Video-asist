<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useLibraryStore } from '@/stores/library'
import WorkspaceDialog from './WorkspaceDialog.vue'

/** 工作目录入口：点击后打开目录选择弹窗 */
const library = useLibraryStore()
const open = ref(false)
</script>

<template>
  <AppButton icon="FolderOpen" :label="library.workspace" class="workspace" @click="open = true" />
  <WorkspaceDialog v-model:open="open" />
</template>
