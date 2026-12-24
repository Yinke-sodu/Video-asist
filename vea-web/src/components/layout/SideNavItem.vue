<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import type { NavItem } from '@/constants/navigation'

/** 单个导航项：只显示图标，名称通过悬浮气泡提示 */
const props = defineProps<{ item: NavItem }>()

const route = useRoute()
const router = useRouter()
const active = computed(() => route.path === props.item.path)
</script>

<template>
  <AppButton
    :icon="item.icon"
    :title="item.label"
    :tip="item.label"
    data-tip-placement="right"
    :class="{ active }"
    :aria-current="active ? 'page' : undefined"
    @click="router.push(item.path)"
  />
</template>
