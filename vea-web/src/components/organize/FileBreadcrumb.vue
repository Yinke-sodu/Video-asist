<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useOrganizerStore } from '@/stores/organizer'

/** 面包屑：根节点 + 当前路径逐级 */
const organizer = useOrganizerStore()

/** 智能目录下不再显示「全部视频」前缀，直接以智能目录首层作为根节点 */
const smartTrail = computed(() =>
  organizer.mode === 'smart' && organizer.trail.length ? organizer.trail : [],
)
const rootLabel = computed(() => (smartTrail.value.length ? smartTrail.value[0] : organizer.rootLabel))
const rootPath = computed(() => (smartTrail.value.length ? [smartTrail.value[0]] : []))
const restCrumbs = computed(() => {
  const offset = smartTrail.value.length ? 1 : 0
  return organizer.trail.slice(offset).map((key, index) => ({
    key,
    path: organizer.trail.slice(0, offset + index + 1),
  }))
})
</script>

<template>
  <div class="row crumb">
    <AppButton :label="rootLabel" @click="organizer.visit(rootPath)" />
    <template v-for="crumb in restCrumbs" :key="crumb.path.join('/')">
      <AppIcon name="ChevronRight" />
      <AppButton :label="crumb.key" @click="organizer.visit(crumb.path)" />
    </template>
  </div>
</template>
