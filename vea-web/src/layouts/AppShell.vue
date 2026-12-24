<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import SideRail from '@/components/layout/SideRail.vue'
import VideoLightbox from '@/components/ui/VideoLightbox.vue'

/** 应用外壳：左侧 rail + 顶部栏 + 页面容器（body 为 grid 容器，三块必须同级） */
</script>

<template>
  <SideRail />
  <AppHeader />
  <main>
    <RouterView />
  </main>
  <VideoLightbox />
</template>
