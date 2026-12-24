<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useOrganizerStore } from '@/stores/organizer'

/** 面包屑：根节点 + 当前路径逐级 */
const organizer = useOrganizerStore()
</script>

<template>
  <div class="row crumb">
    <AppButton icon="FileVideoCamera" :label="organizer.rootLabel" @click="organizer.visit([])" />
    <template v-for="(key, index) in organizer.trail" :key="`${key}-${index}`">
      <AppIcon name="ChevronRight" />
      <AppButton
        :label="key"
        @click="organizer.visit(organizer.trail.slice(0, index + 1))"
      />
    </template>
  </div>
</template>
