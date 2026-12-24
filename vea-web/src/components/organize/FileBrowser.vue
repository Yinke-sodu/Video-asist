<script setup lang="ts">
import { ref } from 'vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BrowserToolbar from './BrowserToolbar.vue'
import FileBreadcrumb from './FileBreadcrumb.vue'
import FileCard from './FileCard.vue'
import FolderGroup from './FolderGroup.vue'
import SyncToNasDialog from './dialogs/SyncToNasDialog.vue'
import { useOrganizerStore } from '@/stores/organizer'

/** 中栏：工具栏 + 画廊（文件夹分组 + 文件网格/列表） */
const organizer = useOrganizerStore()
const syncOpen = ref(false)

function openFolder(key: string) {
  organizer.visit([...organizer.trail, key])
}
</script>

<template>
  <article>
    <BrowserToolbar @open-sync="syncOpen = true" />

    <div id="gallery" class="pad">
      <FileBreadcrumb />

      <template v-if="organizer.gallery.folders.length">
        <p>{{ organizer.gallery.groupLabel }} · {{ organizer.gallery.folders.length }}</p>
        <div class="grid" :class="{ list: organizer.viewMode === 'list' }">
          <FolderGroup
            v-for="folder in organizer.gallery.folders"
            :key="folder.key"
            :folder="folder"
            @open="openFolder(folder.key)"
          />
        </div>
      </template>

      <p>文件 · {{ organizer.gallery.files.length }}</p>
      <div class="grid" :class="{ list: organizer.viewMode === 'list' }">
        <FileCard
          v-for="file in organizer.gallery.files"
          :key="file.id"
          :file="file"
          :selected="file.id === organizer.selectedFileId"
          @select="organizer.selectFile(file.id)"
        />
      </div>

      <EmptyState v-if="!organizer.gallery.files.length">未找到文件，请修改搜索词</EmptyState>
    </div>

    <SyncToNasDialog v-model:open="syncOpen" />
  </article>
</template>
