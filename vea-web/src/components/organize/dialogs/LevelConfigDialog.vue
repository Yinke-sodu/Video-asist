<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppDialog from '@/components/ui/AppDialog.vue'
import { AXIS_KEYS } from '@/constants/axes'
import { MAX_LEVELS } from '@/constants/defaults'
import LevelRow from './LevelRow.vue'
import { useLibraryStore } from '@/stores/library'
import { useOrganizerStore } from '@/stores/organizer'
import type { AxisKey } from '@/types'

/** 智能目录层级配置：1–3 层，可换序、增删，只改变逻辑目录不移动原片 */
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [boolean] }>()

const organizer = useOrganizerStore()
const library = useLibraryStore()
const draft = ref<AxisKey[]>([...organizer.levels])

watch(
  () => props.open,
  (open) => {
    if (open) draft.value = [...organizer.levels]
  },
)

const preview = computed(() => {
  const sample = library.files[0]
  if (!sample) return ''
  return `${draft.value.map((key) => sample.attributes[key]).join(' / ')} / ${sample.name}`
})

function changeLevel(index: number, axis: AxisKey) {
  const next = [...draft.value]
  const existing = next.indexOf(axis)
  // 选中的维度已在其他层使用时，与该层交换位置，保证各层维度不重复
  if (existing !== -1 && existing !== index) {
    next[existing] = next[index]
  }
  next[index] = axis
  draft.value = next
}

function moveLevel(index: number) {
  const next = [...draft.value]
  ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
  draft.value = next
}

function removeLevel(index: number) {
  draft.value = draft.value.filter((_, position) => position !== index)
}

function addLevel() {
  const next = AXIS_KEYS.find((key) => !draft.value.includes(key))
  if (next) draft.value = [...draft.value, next]
}

function apply() {
  organizer.applyLevels(draft.value)
  emit('update:open', false)
}
</script>

<template>
  <AppDialog :open="open" title="智能目录层级" @update:open="emit('update:open', $event)">
    <p>按顺序选择 1 至 3 个分类维度。只改变逻辑目录，不移动原片。</p>

    <LevelRow
      v-for="(axis, index) in draft"
      :key="`${index}-${axis}`"
      :axis="axis"
      :index="index"
      :can-remove="draft.length > 1"
      @change="changeLevel(index, $event)"
      @move-up="moveLevel(index)"
      @remove="removeLevel(index)"
    />

    <AppButton
      v-if="draft.length < MAX_LEVELS"
      icon="Plus"
      label="添加一层"
      class="soft"
      @click="addLevel"
    />

    <div class="panel">
      <small>示例路径</small>
      <p>{{ preview }}</p>
    </div>

    <div class="split">
      <AppButton label="取消" @click="emit('update:open', false)" />
      <AppButton label="应用层级" class="primary" @click="apply" />
    </div>
  </AppDialog>
</template>
