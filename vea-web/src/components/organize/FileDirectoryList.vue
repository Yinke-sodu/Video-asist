<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useLibraryStore } from '@/stores/library'
import { useOrganizerStore } from '@/stores/organizer'

/** 真实目录列表：与智能目录互斥，进入后按真实层级浏览 */
const library = useLibraryStore()
const organizer = useOrganizerStore()

/** 工作目录下的子文件夹是否展开 */
const open = ref(true)

/** 点击工作目录：已在根视图时切换子文件夹展开 / 折叠，否则回到根视图并展开 */
function onClickRoot() {
  if (organizer.mode === 'disk' && !organizer.trailPath) {
    open.value = !open.value
    return
  }
  open.value = true
  organizer.changeToDisk()
}
</script>

<template>
  <AppButton
    :icon="open ? 'FolderOpen' : 'FolderClosed'"
    :title="library.workspace"
    :class="{ on: organizer.mode === 'disk' && !organizer.trailPath }"
    @click="onClickRoot"
  >
    {{ library.workspace }}<small>{{ library.totalCount }}</small>
  </AppButton>
  <!-- 子文件夹相对工作目录缩进 12px（基础左内边距 6px + 缩进 12px），与智能目录树子节点的缩进保持一致 -->
  <template v-if="open">
    <AppButton
      v-for="dir in library.directories"
      :key="dir"
      icon="FolderClosed"
      :title="dir"
      style="padding-left: 18px"
      :class="{ on: organizer.mode === 'disk' && organizer.trail[0] === dir }"
      @click="organizer.changeToDisk(dir)"
    >
      {{ dir }}<small>{{ library.countByDirectory(dir) }}</small>
    </AppButton>
  </template>
</template>
