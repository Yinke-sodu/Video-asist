import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { INITIAL_LEVELS, INITIAL_SELECTED_FILE_ID, MAX_LEVELS } from '@/constants/defaults'
import {
  buildRule,
  buildTree,
  describeLevels,
  filesInPath,
  isInPath,
} from '@/services/directory'
import { buildGallery } from '@/services/gallery'
import { useLibraryStore } from '@/stores/library'
import type { AxisKey, BrowserMode, ViewMode } from '@/types'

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
  const selectedFileId = ref(INITIAL_SELECTED_FILE_ID)

  const rule = computed(() => buildRule(mode.value, levels.value))
  const levelLabel = computed(() => describeLevels(levels.value))
  /** 当前路径拼接文案（原型 group），用于弹窗展示；不再手工维护 */
  const trailPath = computed(() => trail.value.join(' / '))
  /** 智能目录树始终按智能目录自己的路径展开，不受文件目录浏览影响 */
  const treeNodes = computed(() => buildTree(library.files, levels.value, smartTrail.value))
  const gallery = computed(() =>
    buildGallery(library.files, rule.value, trail.value, query.value, reverse.value),
  )
  /** 当前目录下的全部文件（不受搜索影响，用于同步范围） */
  const currentFolderFiles = computed(() => filesInPath(library.files, rule.value, trail.value))
  const selectedFile = computed(
    () => library.files.find((file) => file.id === selectedFileId.value) ?? null,
  )
  const rootLabel = computed(() => (mode.value === 'disk' ? library.workspace : '全部视频'))

  /** 进入某个逻辑路径：清空搜索，并把选中项重置为该目录下第一个文件 */
  function visit(path: string[]) {
    if (mode.value === 'smart') smartTrail.value = [...path]
    else diskTrail.value = [...path]
    query.value = ''
    const first = library.files.find((file) => isInPath(file, rule.value, path))
    if (first) selectedFileId.value = first.id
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
    mode.value = 'smart'
    visit([])
  }

  function selectFile(id: string) {
    selectedFileId.value = id
  }

  /** 点击智能目录树节点：始终回到智能目录浏览，并沿用智能目录自身的展开路径 */
  function selectNode(depth: number, key: string) {
    mode.value = 'smart'
    visit([...smartTrail.value.slice(0, depth), key])
  }

  function collapseNode(depth: number) {
    mode.value = 'smart'
    visit(smartTrail.value.slice(0, depth))
  }

  function setQuery(value: string) {
    query.value = value
  }

  function toggleView() {
    viewMode.value = viewMode.value === 'list' ? 'grid' : 'list'
  }

  function toggleReverse() {
    reverse.value = !reverse.value
  }

  return {
    mode,
    levels,
    trail,
    query,
    viewMode,
    reverse,
    selectedFileId,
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
    selectNode,
    collapseNode,
    setQuery,
    toggleView,
    toggleReverse,
  }
})
