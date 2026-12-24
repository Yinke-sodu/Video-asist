<script setup lang="ts">
import { ref } from 'vue'

/**
 * 视频预览：有视频地址时渲染 video（默认显示首帧，悬停播放、移出复位），
 * 否则回退到静态封面图（原型为 Canvas 绘制的示意帧）。
 */
const props = defineProps<{ src: string; alt?: string; videoUrl?: string | null }>()

const video = ref<HTMLVideoElement | null>(null)

function play() {
  video.value?.play().catch(() => {
    /* 浏览器拒绝播放时保持首帧 */
  })
}

function stop() {
  const el = video.value
  if (!el) return
  el.pause()
  el.currentTime = 0
}
</script>

<template>
  <video
    v-if="props.videoUrl"
    ref="video"
    class="cover"
    :src="props.videoUrl"
    :poster="props.src"
    :aria-label="props.alt"
    muted
    loop
    playsinline
    preload="auto"
    @mouseenter="play"
    @mouseleave="stop"
  />
  <img v-else class="cover" :src="props.src" :alt="props.alt ?? '视频封面'" />
</template>
