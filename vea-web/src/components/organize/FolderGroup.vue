<script setup lang="ts">
import MediaThumb from '@/components/ui/MediaThumb.vue'
import type { FolderItem } from '@/types'

/** 文件夹卡：最多四张封面拼贴（按数量自适应布局）+ 名称 + 计数 */
defineProps<{ folder: FolderItem }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <button class="item folder" @click="emit('open')">
    <div class="covers" :class="`n${folder.covers.length}`">
      <MediaThumb
        v-for="(cover, index) in folder.covers"
        :key="index"
        :src="cover"
        variant="cover"
      />
    </div>
    <div class="caption">
      {{ folder.key }}<small>{{ folder.count }} 项</small>
    </div>
  </button>
</template>
