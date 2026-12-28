<script setup lang="ts">
import AgentChatPanel from '@/components/edit/AgentChatPanel.vue'
import CandidateList from '@/components/edit/CandidateList.vue'
import MaterialListPanel from '@/components/edit/MaterialListPanel.vue'
import RoughCutPanel from '@/components/edit/RoughCutPanel.vue'
</script>

<template>
  <MaterialListPanel />
  <div class="edit-center">
    <RoughCutPanel />
    <AgentChatPanel />
  </div>
  <CandidateList />
</template>
