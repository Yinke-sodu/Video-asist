<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import type { NavItem } from '@/constants/navigation'

/** 单个导航项：与原型 nav button 结构一致（图标在上、文案在下） */
const props = defineProps<{ item: NavItem }>()

const route = useRoute()
const router = useRouter()
const active = computed(() => route.path === props.item.path)
</script>

<template>
  <AppButton
    :icon="item.icon"
    :label="item.label"
    :class="{ active }"
    :aria-current="active ? 'page' : undefined"
    @click="router.push(item.path)"
  />
</template>
