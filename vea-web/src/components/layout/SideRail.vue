<script setup lang="ts">
import { NAV_ITEMS } from '@/constants/navigation'
import SideNavItem from './SideNavItem.vue'

/** 左侧竖向导航栏（品牌 + 三个入口） */
</script>

<template>
  <div class="rail">
    <strong>VEA</strong>
    <nav aria-label="主导航">
      <SideNavItem v-for="item in NAV_ITEMS" :key="item.path" :item="item" />
    </nav>
  </div>
</template>
