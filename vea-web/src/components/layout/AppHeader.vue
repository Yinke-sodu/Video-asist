<script setup lang="ts">
import { useRoute } from 'vue-router'
import WorkspacePicker from './WorkspacePicker.vue'

/** 顶部栏：工作目录入口 / 分隔符 / 当前页标题 */
const route = useRoute()
</script>

<template>
  <header>
    <WorkspacePicker />
    <span class="dim">/</span>
    <strong>{{ route.meta.title }}</strong>
  </header>
</template>
