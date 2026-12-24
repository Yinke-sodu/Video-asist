<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'
import AppDialog from '@/components/ui/AppDialog.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { useLibraryStore } from '@/stores/library'

/** 选择工作目录：仅展示已完成索引且有权限的知识库目录 */
defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [boolean] }>()

const library = useLibraryStore()
</script>

<template>
  <AppDialog
    :open="open"
    title="选择工作目录"
    @update:open="emit('update:open', $event)"
  >
    <p>仅可添加已完成索引且有访问权限的知识库目录。</p>
    <div class="panel">
      <AppIcon name="Folder" /> {{ library.workspace }}　 ·　{{ library.totalCount }} 个视频　<span
        class="ok"
        >索引完成</span
      >
    </div>
    <p>冬季拍摄　 ·　索引中 68%　暂不可选</p>
    <AppButton
      icon="Check"
      :label="`使用${library.workspace}`"
      class="primary wide"
      @click="emit('update:open', false)"
    />
  </AppDialog>
</template>
