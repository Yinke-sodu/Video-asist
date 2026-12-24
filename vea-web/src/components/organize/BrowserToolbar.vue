<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import { useOrganizerStore } from '@/stores/organizer'

/** 画廊工具栏：视图切换 / 排序 / 搜索 / 同步入口 */
const organizer = useOrganizerStore()
const emit = defineEmits<{ openSync: [] }>()

function onSearch(event: Event) {
  organizer.setQuery((event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="bar">
    <!-- 视图切换与排序只保留图标，文字仅作为 title / aria-label -->
    <AppButton
      :icon="organizer.viewMode === 'list' ? 'Grid2X2' : 'List'"
      :title="organizer.viewMode === 'list' ? '网格' : '列表'"
      @click="organizer.toggleView()"
    />
    <AppButton
      icon="SlidersHorizontal"
      :title="organizer.reverse ? '倒序' : '正序'"
      @click="organizer.toggleReverse()"
    />
    <input
      class="search"
      type="search"
      placeholder="搜索文件名"
      :value="organizer.query"
      @input="onSearch"
    />
    <!-- 占位撑开，让「同步到 NAS」仍贴右 -->
    <span class="grow" />
    <AppButton
      v-if="organizer.mode === 'smart'"
      icon="HardDrive"
      label="同步到 NAS"
      class="primary"
      @click="emit('openSync')"
    />
  </div>
</template>
