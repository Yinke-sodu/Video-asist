<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useOrganizerStore } from '@/stores/organizer'
import type { TreeNode } from '@/types'

/** 智能目录树节点（递归）。点击当前激活节点收起，点击其他节点进入该路径。 */
const props = defineProps<{ node: TreeNode }>()
const organizer = useOrganizerStore()

const icon = computed(() => {
  if (props.node.isLeaf) return 'Folder'
  return props.node.expanded ? 'ChevronDown' : 'ChevronRight'
})

function onClick() {
  if (props.node.active) organizer.collapseNode(props.node.depth)
  else organizer.selectNode(props.node.depth, props.node.key)
}
</script>

<template>
  <div :style="{ paddingLeft: node.depth ? '12px' : '0' }">
    <AppButton
      :icon="icon"
      :title="node.key"
      :class="{ on: node.expanded }"
      @click="onClick"
    >
      {{ node.key }}<small>{{ node.count }}</small>
    </AppButton>
    <TreeNode v-for="child in node.children" :key="child.key" :node="child" />
  </div>
</template>
