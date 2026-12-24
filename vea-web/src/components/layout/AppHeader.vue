<script setup lang="ts">
import { useRoute } from 'vue-router'
import HelpButton from './HelpButton.vue'
import WorkspacePicker from './WorkspacePicker.vue'

/** 顶部栏：工作目录入口 / 分隔符 / 当前页标题 / 需求说明（右对齐） */
const route = useRoute()
</script>

<template>
  <header>
    <WorkspacePicker />
    <span class="dim">/</span>
    <strong>{{ route.meta.title }}</strong>
    <div class="grow"></div>
    <HelpButton />
  </header>
</template>
