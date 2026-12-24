<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'
import { useLightboxStore } from '@/stores/lightbox'
import { useOrganizerStore } from '@/stores/organizer'

/** 视频全屏浮层：带原生控件，右上角提供退出按钮，Esc 与点击遮罩同样可退出 */
const lightbox = useLightboxStore()
const organizer = useOrganizerStore()

/** 输入框、弹窗内不拦截空格键 */
function isTypingOrDialog(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  if (target.closest('dialog, .dialog')) return true
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    lightbox.close()
    return
  }
  // 空格切换全屏预览：未预览时打开当前选中文件，预览中再按一次关闭
  if (event.key !== ' ' && event.key !== 'Spacebar') return
  if (event.defaultPrevented || event.repeat) return
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (lightbox.current) {
    event.preventDefault()
    lightbox.close()
    return
  }
  if (isTypingOrDialog(event.target)) return
  if (!organizer.selectedIds.length) return
  const file = organizer.selectedFile
  if (!file?.videoUrl) return
  event.preventDefault()
  lightbox.open(file)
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
