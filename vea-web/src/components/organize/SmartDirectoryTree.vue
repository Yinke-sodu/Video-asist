<script setup lang="ts">
import TreeNode from './TreeNode.vue'
import { useOrganizerStore } from '@/stores/organizer'

/** 智能目录树容器：层级由配置决定，数据来自 organizer.treeNodes */
const organizer = useOrganizerStore()
</script>

<template>
  <div>
    <TreeNode v-for="node in organizer.treeNodes" :key="node.key" :node="node" />
  </div>
</template>
