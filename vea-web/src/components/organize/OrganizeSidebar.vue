<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import LevelConfigDialog from './dialogs/LevelConfigDialog.vue'
import FileDirectoryList from './FileDirectoryList.vue'
import OrganizeScopeSummary from './OrganizeScopeSummary.vue'
import SmartDirectoryTree from './SmartDirectoryTree.vue'
import { useOrganizerStore } from '@/stores/organizer'

/** 左栏：全部视频 + 智能目录 + 文件目录 + 整理范围 */
const organizer = useOrganizerStore()

/** 层级配置弹窗：标题或右侧设置同时打开 */
const levelsOpen = ref(false)

/** 智能目录树是否展开（纯展示状态，不下沉到 store） */
const treeOpen = ref(true)
</script>

<template>
  <aside class="organize-sidebar">
    <AppButton
      icon="FolderTree"
      label="全部视频"
      :class="{ on: organizer.mode === 'smart' && !organizer.trailPath }"
      @click="organizer.visitSmart()"
    />

    <!-- 智能目录标题行：按设计稿为 42px 卡片行（文字 + 实心箭头 + 右侧设置） -->
    <div class="section-head">
      <button class="section-title" @click="levelsOpen = true">智能目录</button>
      <button
        class="tree-caret"
        :class="{ open: treeOpen }"
        :title="treeOpen ? '收起智能目录' : '展开智能目录'"
        :aria-label="treeOpen ? '收起智能目录' : '展开智能目录'"
        :aria-expanded="treeOpen"
        @click="treeOpen = !treeOpen"
      >
        <svg class="solid-caret" viewBox="0 0 6 10" aria-hidden="true">
          <path
            d="M1.7 1.7 L4.9 5 L1.7 8.3 Z"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
        </svg>
      </button>
      <button class="section-action" title="设置层级" aria-label="设置层级" @click="levelsOpen = true">
        <AppIcon name="SlidersHorizontal" />
      </button>
    </div>
    <SmartDirectoryTree v-show="treeOpen" />

    <hr />
    <div class="group">文件目录</div>
    <FileDirectoryList />

    <hr />
    <div class="group">整理范围</div>
    <OrganizeScopeSummary />

    <LevelConfigDialog v-model:open="levelsOpen" />
  </aside>
</template>
