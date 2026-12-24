<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'
import { useLightboxStore } from '@/stores/lightbox'

/** 视频全屏浮层：带原生控件，右上角提供退出按钮，Esc 与点击遮罩同样可退出 */
const lightbox = useLightboxStore()

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') lightbox.close()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div v-if="lightbox.current" class="lightbox" @click.self="lightbox.close()">
      <button
        class="lightbox-exit"
        title="退出全屏"
        aria-label="退出全屏"
        @click="lightbox.close()"
      >
        <AppIcon name="X" />
      </button>
      <video
        class="lightbox-video"
        :src="lightbox.current.url"
        :aria-label="lightbox.current.name"
        controls
        autoplay
        playsinline
      />
    </div>
  </Teleport>
</template>
