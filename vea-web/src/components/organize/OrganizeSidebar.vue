<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import LevelConfigDialog from './dialogs/LevelConfigDialog.vue'
import FileDirectoryList from './FileDirectoryList.vue'
import SmartDirectoryTree from './SmartDirectoryTree.vue'
import { useLibraryStore } from '@/stores/library'
import { useOrganizerStore } from '@/stores/organizer'

/** 左栏：全部视频 + 智能目录 + 文件目录 */
const organizer = useOrganizerStore()
const library = useLibraryStore()

/** 层级配置弹窗：由右侧设置按钮打开 */
const levelsOpen = ref(false)

/** 智能目录树是否展开（纯展示状态，不下沉到 store） */
const treeOpen = ref(true)

/** 文件目录列表是否展开 */
const dirOpen = ref(true)
</script>

<template>
  <aside class="organize-sidebar">
    <AppButton
      icon="FileVideoCamera"
      title="全部视频"
      :class="{ on: organizer.mode === 'smart' && !organizer.trailPath }"
      @click="organizer.visitSmart()"
    >
      全部视频<small>{{ library.totalCount }}</small>
    </AppButton>

    <!-- 智能目录标题行：按设计稿为 42px 卡片行（文字 + 实心箭头 + 右侧设置） -->
    <div class="section-head">
      <button class="section-title" @click="treeOpen = !treeOpen">智能目录</button>
      <button
        class="tree-caret"
        :class="{ open: treeOpen }"
        :title="treeOpen ? '收起智能目录' : '展开智能目录'"
        :aria-label="treeOpen ? '收起智能目录' : '展开智能目录'"
        :aria-expanded="treeOpen"
        @click="treeOpen = !treeOpen"
      >
        <AppIcon :name="treeOpen ? 'ChevronDown' : 'ChevronRight'" />
      </button>
      <button class="section-action" title="设置层级" aria-label="设置层级" @click="levelsOpen = true">
        <AppIcon name="SlidersHorizontal" />
      </button>
    </div>
    <SmartDirectoryTree v-show="treeOpen" />

    <div class="group" @click="dirOpen = !dirOpen">
      文件目录
      <button
        class="tree-caret"
        :title="dirOpen ? '收起文件目录' : '展开文件目录'"
        :aria-label="dirOpen ? '收起文件目录' : '展开文件目录'"
        :aria-expanded="dirOpen"
        @click.stop="dirOpen = !dirOpen"
      >
        <AppIcon :name="dirOpen ? 'ChevronDown' : 'ChevronRight'" />
      </button>
    </div>
    <FileDirectoryList v-if="dirOpen" />

    <LevelConfigDialog v-model:open="levelsOpen" />
  </aside>
</template>
