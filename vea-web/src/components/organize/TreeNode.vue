<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useOrganizerStore } from '@/stores/organizer'
import type { TreeNode } from '@/types'

/** 智能目录树节点（递归）。选中态只跟随当前浏览路径；点击进入并展开该路径。 */
const props = defineProps<{ node: TreeNode }>()
const organizer = useOrganizerStore()

/** 当前页面是否正是该节点（唯一选中态，不随展开状态变化） */
const current = computed(
  () =>
    organizer.mode === 'smart' &&
    organizer.trail.length === props.node.path.length &&
    organizer.trail.every((value, index) => value === props.node.path[index]),
)

function onClick() {
  // 点击当前页对应节点：收起它自身并回到上一级；点击其他节点：进入并展开该路径
  if (current.value && props.node.expanded) organizer.collapseNode(props.node.path)
  else organizer.selectNode(props.node.path)
}
</script>

<template>
  <div :style="{ paddingLeft: node.depth ? '12px' : '0' }">
    <AppButton
      icon="FolderCog"
      :title="node.key"
      :class="{ on: current }"
      @click="onClick"
    >
      {{ node.key }}<small>{{ node.count }}</small>
    </AppButton>
    <TreeNode v-for="child in node.children" :key="child.key" :node="child" />
  </div>
</template>
