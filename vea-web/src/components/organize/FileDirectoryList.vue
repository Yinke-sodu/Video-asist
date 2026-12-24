<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import { useLibraryStore } from '@/stores/library'
import { useOrganizerStore } from '@/stores/organizer'

/** 真实目录列表：与智能目录互斥，进入后按真实层级浏览 */
const library = useLibraryStore()
const organizer = useOrganizerStore()
</script>

<template>
  <AppButton
    icon="FolderOpen"
    :label="library.workspace"
    :class="{ on: organizer.mode === 'disk' && !organizer.trailPath }"
    @click="organizer.changeToDisk()"
  />
  <AppButton
    v-for="dir in library.directories"
    :key="dir"
    icon="Folder"
    :title="dir"
    :class="{ on: organizer.mode === 'disk' && organizer.trail[0] === dir }"
    @click="organizer.changeToDisk(dir)"
  >
    　{{ dir }}<small>{{ library.countByDirectory(dir) }}</small>
  </AppButton>
</template>
