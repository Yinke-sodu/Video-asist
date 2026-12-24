import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { INITIAL_LEVELS, INITIAL_SELECTED_FILE_ID, MAX_LEVELS } from '@/constants/defaults'
import {
  buildRule,
  buildTree,
  describeLevels,
  filesInPath,
  isInPath,
  pathKey,
} from '@/services/directory'
import { buildGallery } from '@/services/gallery'
import { useLibraryStore } from '@/stores/library'
import type { AxisKey, BrowserMode, VideoFile, ViewMode } from '@/types'

/**
 * 智能整理页的浏览状态：目录层级、当前位置、搜索与视图选项、当前选中文件。
 * 对应原型中的 levels / axis / trail / q / list / reverse / sel / group。
 */
export const useOrganizerStore = defineStore('organizer', () => {
  const library = useLibraryStore()

  const mode = ref<BrowserMode>('smart')
  const levels = ref<AxisKey[]>([...INITIAL_LEVELS])
  /**
   * 智能目录与文件目录各自保留自己的位置：
   * 切到文件目录不会重置智能目录的展开路径（反之亦然）。
   */
  const smartTrail = ref<string[]>([])
  const diskTrail = ref<string[]>([])
  const trail = computed(() => (mode.value === 'smart' ? smartTrail.value : diskTrail.value))
  const query = ref('')
  const viewMode = ref<ViewMode>('grid')
  const reverse = ref(false)
  /** 文件尺寸缩放滑块值：0 最小，50 默认，100 最大（两列） */
  const zoom = ref(50)
  /** 当前选中文件 id 列表（框选 / Shift 连续选可多选）；首个作为详情栏展示的主文件 */
  const selectedIds = ref<string[]>([INITIAL_SELECTED_FILE_ID])
  const selectedFileId = computed(() => selectedIds.value[0] ?? null)
  /** 上次点击选中的文件 id，作为 Shift 连续选择的起点 */
  const anchorId = ref<string | null>(INITIAL_SELECTED_FILE_ID)

  const rule = computed(() => buildRule(mode.value, levels.value))
  const levelLabel = computed(() => describeLevels(levels.value))
  /** 当前路径拼接文案（原型 group），用于弹窗展示；不再手工维护 */
  const trailPath = computed(() => trail.value.join(' / '))
  /** 智能目录树中已展开的节点路径：各分支独立展开，点击一个节点不会收起其他节点 */
  const expandedPaths = ref<string[][]>([])
  /** 智能目录树始终按智能目录自己的展开状态渲染，不受文件目录浏览影响 */
  const treeNodes = computed(() =>
    buildTree(library.files, levels.value, smartTrail.value, expandedPaths.value),
  )
  const gallery = computed(() =>
    buildGallery(library.files, rule.value, trail.value, query.value, reverse.value),
  )
  /** 当前目录下的全部文件（不受搜索影响，用于同步范围） */
  const currentFolderFiles = computed(() => filesInPath(library.files, rule.value, trail.value))
  const selectedFile = computed(
    () => library.files.find((file) => file.id === selectedFileId.value) ?? null,
  )
  /** 当前选中的全部文件（按选中顺序 / 画廊顺序） */
  const selectedFiles = computed(() =>
    selectedIds.value
      .map((id) => library.files.find((file) => file.id === id))
      .filter((file): file is VideoFile => Boolean(file)),
  )
  const rootLabel = computed(() => (mode.value === 'disk' ? library.workspace : '全部视频'))

  /** 进入某个逻辑路径：清空搜索，并把选中项重置为该目录下第一个文件 */
  function visit(path: string[]) {
    if (mode.value === 'smart') smartTrail.value = [...path]
    else diskTrail.value = [...path]
    query.value = ''
    const first = library.files.find((file) => isInPath(file, rule.value, path))
    selectedIds.value = first ? [first.id] : []
  }

  function visitSmart() {
    mode.value = 'smart'
    visit([])
  }

  function changeToDisk(dir?: string) {
    mode.value = 'disk'
    visit(dir ? [dir] : [])
  }

  function applyLevels(next: AxisKey[]) {
    levels.value = next.slice(0, MAX_LEVELS)
    expandedPaths.value = []
    mode.value = 'smart'
    visit([])
  }

  function selectFile(id: string) {
    selectedIds.value = [id]
    anchorId.value = id
  }

  /** 框选多个文件（传空数组即清空选中） */
  function selectFiles(ids: string[]) {
    const next = [...new Set(ids)]
    selectedIds.value = next
    anchorId.value = next[0] ?? null
  }

  /** Command / Ctrl + 单击：切换该文件的选中状态，实现不连续多选 */
  function toggleSelectFile(id: string) {
    if (selectedIds.value.includes(id)) {
      const next = selectedIds.value.filter((item) => item !== id)
      selectedIds.value = next
      if (anchorId.value === id) anchorId.value = next[0] ?? null
    } else {
      selectedIds.value = [...selectedIds.value, id]
      anchorId.value = id
    }
  }

  /** Shift + 单击：按当前画廊顺序，从上次点击的文件连续选到当前文件 */
  function selectRangeTo(id: string) {
    const ids = gallery.value.files.map((file) => file.id)
    const to = ids.indexOf(id)
    const from = ids.indexOf(anchorId.value ?? selectedFileId.value ?? '')
    if (to === -1 || from === -1) {
      selectFile(id)
      return
    }
    const [start, end] = from <= to ? [from, to] : [to, from]
    selectedIds.value = ids.slice(start, end + 1)
  }

  /** 取消多选：只保留当前主文件（第一个选中项） */
  function cancelMultiSelection() {
    if (selectedIds.value.length <= 1) return
    const first = selectedIds.value[0]
    selectedIds.value = [first]
    anchorId.value = first
  }

  /** 点击智能目录树节点：展开该节点并进入该路径，其他已展开的分支保持展开 */
  function selectNode(path: string[]) {
    mode.value = 'smart'
    const key = pathKey(path)
    if (!expandedPaths.value.some((item) => pathKey(item) === key)) {
      expandedPaths.value = [...expandedPaths.value, [...path]]
    }
    visit([...path])
  }

  /** 收起某个节点：仅收起它自身及其子孙，其他已展开分支不受影响 */
  function collapseNode(path: string[]) {
    mode.value = 'smart'
    const key = pathKey(path)
    const descendantPrefix = `${key}\u0000`
    expandedPaths.value = expandedPaths.value.filter((item) => {
      const itemKey = pathKey(item)
      return itemKey !== key && !itemKey.startsWith(descendantPrefix)
    })
    // 当前浏览路径位于该节点之下时回到其上一级，避免停在已收起的目录里
    const inside =
      smartTrail.value.length >= path.length &&
      path.every((value, index) => smartTrail.value[index] === value)
    if (inside) visit(smartTrail.value.slice(0, path.length - 1))
  }

  function setQuery(value: string) {
    query.value = value
  }

  /** 视图三态循环：网格 → 列表 → 自适应 */
  function toggleView() {
    const order: ViewMode[] = ['grid', 'list', 'adaptive']
    const next = (order.indexOf(viewMode.value) + 1) % order.length
    viewMode.value = order[next]
  }

  function toggleReverse() {
    reverse.value = !reverse.value
  }

  function setZoom(value: number) {
    zoom.value = Math.min(100, Math.max(0, Math.round(value)))
  }

  /** 点击减号 / 加号按步长缩小或放大文件尺寸 */
  function stepZoom(delta: number) {
    setZoom(zoom.value + delta)
  }

  return {
    mode,
    levels,
    trail,
    query,
    viewMode,
    reverse,
    zoom,
    selectedIds,
    selectedFileId,
    selectedFiles,
    rule,
    levelLabel,
    trailPath,
    treeNodes,
    gallery,
    currentFolderFiles,
    selectedFile,
    rootLabel,
    visit,
    visitSmart,
    changeToDisk,
    applyLevels,
    selectFile,
    toggleSelectFile,
    selectFiles,
    selectRangeTo,
    cancelMultiSelection,
    selectNode,
    collapseNode,
    setQuery,
    toggleView,
    toggleReverse,
    setZoom,
    stepZoom,
  }
})
