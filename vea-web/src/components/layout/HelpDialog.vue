<script setup lang="ts">
import AppDialog from '@/components/ui/AppDialog.vue'

/** 需求说明弹窗：文案与原型 help() 完全一致 */
defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [boolean] }>()
</script>

<template>
  <AppDialog
    :open="open"
    title="VEA · 交互需求说明"
    @update:open="emit('update:open', $event)"
  >
    <p>本稿使用 24 条虚构视频及绘制的示意帧。所有交互仅在当前页面生效。</p>
    <div class="panel">
      <h3>01　智能整理</h3>
      <p>
        工作目录来自已完成索引的知识库。智能目录可从五种分类中任选一至三层，按顺序嵌套。各层引用同一份原片，文件目录展示真实层级。点击文件夹进入，选中文件后查看预览和详情。搜索只过滤当前视图，同步以所选目录为准。
      </p>
      <p>
        生产版按主分类落盘，人工确认优先。缺失证据归未知。同步前需检查权限、空间、重名和文件版本。重组还需确认
        KB 路径更新及工程引用风险，失败时保留恢复清单。
      </p>
    </div>
    <div class="panel">
      <h3>02　视频剪辑</h3>
      <p>
        从整理页选择素材，发送剪辑意图，预览候选并调序。正式版由 Agent
        生成方案，外部写入需另行确认并回读结果。
      </p>
    </div>
    <div class="panel">
      <h3>03　设置</h3>
      <p>模型列表、最低相似度与 MCP 服务由用户独立配置。服务端能力、协议与剪映适配仍需核实。</p>
    </div>
  </AppDialog>
</template>
