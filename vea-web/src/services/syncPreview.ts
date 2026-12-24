import { buildPath } from '@/services/directory'
import type { DimensionKey, PathChange, SyncMode, SyncPreview, VideoFile } from '@/types'
import { formatGigabytes } from '@/utils/format'

/**
 * 构建「同步到 NAS」预览数据（纯函数，不做任何写入）。
 * rows 应为当前目录下的全部文件，调用方需保证不受搜索过滤影响。
 */
export function buildSyncPreview(
  rows: VideoFile[],
  rule: DimensionKey[],
  workspace: string,
  mode: SyncMode,
): SyncPreview {
  const targetDir = `/视频/${mode === 'copy' ? `${workspace}_智能整理` : workspace}`
  const spaceText =
    mode === 'move'
      ? '同卷移动，需校验'
      : formatGigabytes(rows.reduce((sum, file) => sum + file.sizeMB, 0))

  const pathChanges: PathChange[] = rows.map((file) => ({
    from: `${file.dir}/${file.name}`,
    to: `${buildPath(file, rule).join('/')}/${file.name}`,
  }))

  return { count: rows.length, targetDir, spaceText, pathChanges }
}
