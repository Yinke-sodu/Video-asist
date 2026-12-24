<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppDialog from '@/components/ui/AppDialog.vue'
import InfoField from '@/components/ui/InfoField.vue'
import { buildSyncPreview } from '@/services/syncPreview'
import { useAppStore } from '@/stores/app'
import { useLibraryStore } from '@/stores/library'
import { useOrganizerStore } from '@/stores/organizer'
import type { SyncMode } from '@/types'

/**
 * 同步到 NAS 预览弹窗（不发起任何写入）。
 * 两种模式：复制到新目录 / 重组并移动原片，重组需输入「重组」二次确认。
 */
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [boolean] }>()

const organizer = useOrganizerStore()
const library = useLibraryStore()
const app = useAppStore()

const mode = ref<SyncMode>('copy')
const confirmText = ref('')

watch(
  () => props.open,
  (open) => {
    if (open) {
      mode.value = 'copy'
      confirmText.value = ''
    }
  },
)

const preview = computed(() =>
  buildSyncPreview(organizer.currentFolderFiles, organizer.rule, library.workspace, mode.value),
)

const canConfirm = computed(() => mode.value === 'copy' || confirmText.value === '重组')

function confirm() {
  if (!canConfirm.value) return
  emit('update:open', false)
  app.showToast('模拟确认完成，未写入 NAS')
}
</script>

<template>
  <AppDialog :open="open" title="同步到 NAS · 预览" @update:open="emit('update:open', $event)">
    <p>
      范围　{{ organizer.levelLabel }} / {{ organizer.trailPath || '全部' }}　·　{{
        preview.count
      }}
      个视频（按目录同步，不受搜索过滤影响）
    </p>

    <AppButton
      :icon="mode === 'copy' ? 'Check' : 'Folder'"
      label="保留原始目录，复制到新目录"
      class="wide"
      :class="{ soft: mode === 'copy' }"
      @click="mode = 'copy'"
    />
    <AppButton
      :icon="mode === 'move' ? 'Check' : 'FolderTree'"
      label="重组原始目录，移动原片"
      class="wide"
      :class="{ danger: mode === 'move' }"
      @click="mode = 'move'"
    />

    <div class="panel">
      <InfoField label="目标目录" :value="preview.targetDir" />
      <InfoField label="预计新增空间" :value="preview.spaceText" />
      <hr />
      <details>
        <summary>查看 {{ preview.count }} 项路径变更</summary>
        <p v-for="change in preview.pathChanges" :key="change.from">
          {{ change.from }} → {{ change.to }}
        </p>
      </details>
    </div>

    <template v-if="mode === 'move'">
      <p class="danger">
        移动后旧路径会失效，可能导致剪辑工程离线。执行前需校验索引关联和恢复清单。
      </p>
      <input v-model="confirmText" class="wide" placeholder="输入「重组」确认" />
    </template>

    <p>设计稿仅模拟确认，不会连接 NAS 或改变文件。</p>
    <div class="row">
      <AppButton label="取消" @click="emit('update:open', false)" />
      <button class="primary" :disabled="!canConfirm" @click="confirm">
        模拟确认{{ mode === 'move' ? '移动' : '复制' }}
      </button>
    </div>
  </AppDialog>
</template>
