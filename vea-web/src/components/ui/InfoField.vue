<script setup lang="ts">
/** 键值信息行：替代原型中的 field() */
defineProps<{ label: string; value: string }>()
</script>

<template>
  <div class="split">
    <label>{{ label }}</label>
    <span>{{ value }}</span>
  </div>
</template>
