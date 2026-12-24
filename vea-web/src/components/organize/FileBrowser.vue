<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BrowserToolbar from './BrowserToolbar.vue'
import FileBreadcrumb from './FileBreadcrumb.vue'
import FileCard from './FileCard.vue'
import FolderGroup from './FolderGroup.vue'
import { useOrganizerStore } from '@/stores/organizer'

/** 中栏：工具栏 + 画廊（文件夹分组 + 文件网格/列表） */
const organizer = useOrganizerStore()

/** 画廊容器：用于测量可用宽度，计算缩放后的网格列数 */
const galleryRef = ref<HTMLElement | null>(null)
const galleryWidth = ref(0)
let galleryObserver: ResizeObserver | null = null

onMounted(() => {
  const element = galleryRef.value
  if (!element) return
  galleryObserver = new ResizeObserver((entries) => {
    galleryWidth.value = entries[0].contentRect.width
  })
  galleryObserver.observe(element)
})

onBeforeUnmount(() => galleryObserver?.disconnect())

/**
 * 网格列数：随缩放滑块连续变化。
 * 50 为默认尺寸（列数与原来的 auto-fill 一致）；0~50 等比缩小；
 * 50~100 等比放大，滑块到最大（100）时正好固定在两列，不会出现一列或超过两列的上限问题。
 */
const gridColumns = computed(() => {
  const width = galleryWidth.value
  if (!width) return 2
  const gap = 12
  const base = Math.min(210, Math.max(148, window.innerWidth * 0.115))
  // 恰好两列时的卡片最小宽度
  const twoColumnMin = Math.max(1, (width - gap) / 2)
  const maxScale = Math.max(1, twoColumnMin / base)
  const t = organizer.zoom / 100
  const minWidth =
    t <= 0.5
      ? base * 0.6 * Math.pow(1 / 0.6, t / 0.5)
      : base * Math.pow(maxScale, (t - 0.5) / 0.5)
  return Math.max(2, Math.floor((width + gap) / (minWidth + gap)))
})

/** 文件网格容器：框选时用于命中卡片与设置指针捕获 */
const filesGrid = ref<HTMLElement | null>(null)
/** 框选矩形（视口坐标），null 表示未在框选 */
const marqueeRect = ref<{ left: number; top: number; width: number; height: number } | null>(null)
/** 框选过程中命中的文件 id，松手后才写入 store */
const marqueeIds = ref<string[]>([])

let marqueePointerId: number | null = null
let startX = 0
let startY = 0
/** 是否已超过阈值进入框选（进入后阻止卡片自身的点击 / 视频进度拖动） */
let selecting = false
/** 框选松手后紧跟的 click 需要吞掉，避免误触发卡片选中 */
let suppressClick = false

/** 单击选中文件；按住 Command 切换多选，按住 Shift 从上次点击的文件连续选到当前文件 */
function onSelect(id: string, event: MouseEvent) {
  if (event.metaKey || event.ctrlKey) organizer.toggleSelectFile(id)
  else if (event.shiftKey) organizer.selectRangeTo(id)
  else organizer.selectFile(id)
}

/** 点击画廊空白处（非卡片、非按钮）取消多选，只保留主文件 */
function onGalleryClick(event: MouseEvent) {
  if (organizer.selectedIds.length <= 1) return
  const target = event.target as HTMLElement | null
  if (target?.closest('[data-file-id], button, input, label, a')) return
  organizer.cancelMultiSelection()
}

function openFolder(key: string) {
  organizer.visit([...organizer.trail, key])
}

function isSelected(id: string) {
  return marqueeRect.value ? marqueeIds.value.includes(id) : organizer.selectedIds.includes(id)
}

function hits(card: DOMRect, rect: { left: number; top: number; width: number; height: number }) {
  return (
    card.left < rect.left + rect.width &&
    card.right > rect.left &&
    card.top < rect.top + rect.height &&
    card.bottom > rect.top
  )
}

/** 在文件网格任意位置按下鼠标即预备框选；移动超过阈值才真正开始框选（不移动则仍是单击卡片） */
function onPointerDown(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || event.button !== 0) return
  if (!filesGrid.value) return
  marqueePointerId = event.pointerId
  startX = event.clientX
  startY = event.clientY
  selecting = false
}

function onPointerMove(event: PointerEvent) {
  if (marqueePointerId !== event.pointerId) return
  const grid = filesGrid.value
  if (!grid) return
  const dx = event.clientX - startX
  const dy = event.clientY - startY
  if (!selecting) {
    if (Math.hypot(dx, dy) < 5) return
    selecting = true
    grid.setPointerCapture(event.pointerId)
  }
  // 框选期间阻止事件继续传到卡片（避免触发视频进度拖动等）
  event.stopPropagation()
  const rect = {
    left: Math.min(startX, event.clientX),
    top: Math.min(startY, event.clientY),
    width: Math.abs(dx),
    height: Math.abs(dy),
  }
  marqueeRect.value = rect
  marqueeIds.value = [...grid.querySelectorAll<HTMLElement>('[data-file-id]')]
    .filter((card) => hits(card.getBoundingClientRect(), rect))
    .map((card) => card.dataset.fileId as string)
}

function onPointerUp(event: PointerEvent) {
  if (marqueePointerId !== event.pointerId) return
  marqueePointerId = null
  const grid = filesGrid.value
  if (grid?.hasPointerCapture(event.pointerId)) grid.releasePointerCapture(event.pointerId)
  if (selecting) {
    suppressClick = true
    window.setTimeout(() => {
      suppressClick = false
    }, 0)
    organizer.selectFiles(marqueeIds.value)
  }
  marqueeRect.value = null
  marqueeIds.value = []
  selecting = false
}

/** 吞掉框选松手后紧跟的 click，避免误触发卡片选中或双击全屏 */
function onClickCapture(event: MouseEvent) {
  if (!suppressClick) return
  event.stopPropagation()
  event.preventDefault()
}
</script>

<template>
  <article>
    <BrowserToolbar />

    <div id="gallery" ref="galleryRef" class="pad" :style="{ '--cols': gridColumns }" @click="onGalleryClick">
      <FileBreadcrumb />

      <template v-if="organizer.gallery.folders.length">
        <p>{{ organizer.gallery.groupLabel }} · {{ organizer.gallery.folders.length }}</p>
        <div
          class="grid"
          :class="{ list: organizer.viewMode === 'list', adaptive: organizer.viewMode === 'adaptive' }"
        >
          <FolderGroup
            v-for="folder in organizer.gallery.folders"
            :key="folder.key"
            :folder="folder"
            @open="openFolder(folder.key)"
          />
        </div>
      </template>

      <p>文件 · {{ organizer.gallery.files.length }}</p>
      <div
        ref="filesGrid"
        class="grid"
        :class="{
          list: organizer.viewMode === 'list',
          adaptive: organizer.viewMode === 'adaptive',
          selecting: marqueeRect,
        }"
        @pointerdown.capture="onPointerDown"
        @pointermove.capture="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @click.capture="onClickCapture"
      >
        <FileCard
          v-for="file in organizer.gallery.files"
          :key="file.id"
          :file="file"
          :selected="isSelected(file.id)"
          :adaptive="organizer.viewMode === 'adaptive'"
          @select="onSelect(file.id, $event)"
        />
      </div>

      <EmptyState v-if="!organizer.gallery.files.length">未找到文件，请修改搜索词</EmptyState>
    </div>

    <Teleport to="body">
      <div
        v-if="marqueeRect"
        class="marquee"
        :style="{
          left: `${marqueeRect.left}px`,
          top: `${marqueeRect.top}px`,
          width: `${marqueeRect.width}px`,
          height: `${marqueeRect.height}px`,
        }"
      />
    </Teleport>
  </article>
</template>
