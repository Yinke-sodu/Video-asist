<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/stores/app'

const { toastMessage } = storeToRefs(useAppStore())
</script>

<template>
  <Teleport to="body">
    <div v-show="toastMessage" id="toast" role="status">{{ toastMessage }}</div>
  </Teleport>
</template>
