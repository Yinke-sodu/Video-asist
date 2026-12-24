<script setup lang="ts">
import { useLibraryStore } from '@/stores/library'

/** 整理范围摘要 */
const library = useLibraryStore()
</script>

<template>
  <div style="padding: 0 10px">
    <small>{{ library.totalCount }} 个视频 · 已完成索引</small>
    <p class="ok">● 分类完成</p>
  </div>
</template>
