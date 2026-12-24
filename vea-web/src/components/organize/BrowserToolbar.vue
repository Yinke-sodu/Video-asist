<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { vTip } from '@/directives/tooltip'
import { useOrganizerStore } from '@/stores/organizer'

/** 画廊工具栏：视图切换 / 排序 / 搜索 / 同步入口 */
const organizer = useOrganizerStore()
const emit = defineEmits<{ openSync: [] }>()

function onSearch(event: Event) {
  organizer.setQuery((event.target as HTMLInputElement).value)
}

function onZoomInput(event: Event) {
  organizer.setZoom(Number((event.target as HTMLInputElement).value))
}
</script>

<template>
  <div class="bar">
    <!-- 左侧：缩放控件（减号按钮 + 滑块 + 加号），用于缩小 / 放大文件卡尺寸 -->
    <div class="zoom" role="group" aria-label="文件尺寸">
      <button
        v-tip="'缩小'"
        class="zoom-btn zoom-out"
        aria-label="缩小"
        :disabled="organizer.zoom <= 0"
        @click="organizer.stepZoom(-10)"
      >
        <AppIcon name="Minus" />
      </button>
      <!-- 轨道由外层绘制、圆点与输入框同高，保证各浏览器下圆点与轨道上下居中对齐 -->
      <span class="zoom-track" :style="{ '--fill': `${organizer.zoom}%` }">
        <input
          class="zoom-range"
          type="range"
          min="0"
          max="100"
          step="1"
          :value="organizer.zoom"
          aria-label="调整文件尺寸"
          @input="onZoomInput"
        />
      </span>
      <button
        v-tip="'放大'"
        class="zoom-btn zoom-in"
        aria-label="放大"
        :disabled="organizer.zoom >= 100"
        @click="organizer.stepZoom(10)"
      >
        <AppIcon name="Plus" />
      </button>
    </div>
    <!-- 占位撑开：视图切换 / 排序按钮、搜索框与「同步到 NAS」一组整体右对齐，间距 8px -->
    <span class="grow" />
    <!-- 视图切换与排序只保留图标，文字仅作为无障碍名称与悬浮气泡文案 -->
    <AppButton
      class="icon-btn"
      :icon="organizer.viewMode === 'list' ? 'Grid2X2' : 'List'"
      :title="organizer.viewMode === 'list' ? '网格' : '列表'"
      :tip="organizer.viewMode === 'list' ? '网格' : '列表'"
      @click="organizer.toggleView()"
    />
    <AppButton
      class="icon-btn"
      icon="SlidersHorizontal"
      :title="organizer.reverse ? '倒序' : '正序'"
      :tip="organizer.reverse ? '倒序' : '正序'"
      @click="organizer.toggleReverse()"
    />
    <input
      class="search"
      type="search"
      placeholder="搜索文件名"
      :value="organizer.query"
      @input="onSearch"
    />
    <AppButton
      v-if="organizer.mode === 'smart'"
      icon="HardDrive"
      label="同步到 NAS"
      class="primary"
      @click="emit('openSync')"
    />
  </div>
</template>
