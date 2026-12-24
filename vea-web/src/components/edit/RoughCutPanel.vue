<script setup lang="ts">
import EmptyState from '@/components/ui/EmptyState.vue'
import CoverPreview from '@/components/player/CoverPreview.vue'
import CandidateList from './CandidateList.vue'
import { useEditorStore } from '@/stores/editor'
import { formatTime } from '@/utils/format'

/** 右栏：粗剪预览（封面图）+ 候选列表 */
const editor = useEditorStore()
</script>

<template>
  <section>
    <div class="bar">
      <h3>粗剪视频预览</h3>
      <small>{{ formatTime(editor.duration) }}</small>
    </div>
    <div class="pad">
      <CoverPreview
        v-if="editor.activeFile"
        :src="editor.activeFile.coverUrl"
        :alt="editor.activeFile.name"
        :video-url="editor.activeFile.videoUrl"
      />
      <EmptyState v-else>发送剪辑需求后生成预览</EmptyState>
      <hr />
      <CandidateList />
    </div>
  </section>
</template>
