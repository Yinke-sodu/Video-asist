<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import RangeSlider from '@/components/ui/RangeSlider.vue'

/** 最低相似度：0.10–1.00，实时回显两位小数 */
const value = defineModel<number>({ required: true })
</script>

<template>
  <div class="panel">
    <div class="split">
      <h3 class="row"><AppIcon name="SlidersHorizontal" /> 最低相似度</h3>
      <b class="mark">{{ value.toFixed(2) }}</b>
    </div>
    <RangeSlider
      v-model="value"
      :min="0.1"
      :max="1"
      :step="0.01"
      label="最低相似度"
    />
    <div class="split">
      <small>0.10 · 更多结果</small>
      <small>1.00 · 更严格</small>
    </div>
  </div>
</template>
