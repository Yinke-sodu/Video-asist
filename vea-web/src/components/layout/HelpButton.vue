<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import HelpDialog from './HelpDialog.vue'

/** 需求说明入口 */
const open = ref(false)
</script>

<template>
  <AppButton icon="CircleHelp" label="需求说明" @click="open = true" />
  <HelpDialog v-model:open="open" />
</template>
