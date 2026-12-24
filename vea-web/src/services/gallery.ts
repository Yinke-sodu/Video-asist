import { AXIS_LABEL } from '@/constants/axes'
import { dimensionValue, isInPath } from '@/services/directory'
import type { DimensionKey, GalleryView, VideoFile } from '@/types'
import { unique } from '@/utils/array'

/**
 * 由当前路径 + 搜索词 + 排序构建画廊视图。
 * 与原型 `gallery()` 保持同一顺序：先路径过滤 → 再按文件名搜索 → 再倒序 → 最后分组，
 * 因此倒序时文件夹顺序也会同步反转。
 */
export function buildGallery(
  files: VideoFile[],
  rule: DimensionKey[],
  trail: string[],
  query: string,
  reverse: boolean,
): GalleryView {
  const keyword = query.toLowerCase()
  const matched = files.filter(
    (file) => isInPath(file, rule, trail) && file.name.toLowerCase().includes(keyword),
  )
  const rows = reverse ? [...matched].reverse() : matched

  const dimension = rule[trail.length]
  const folders = dimension
    ? unique(rows.map((file) => dimensionValue(file, dimension))).map((key) => {
        const group = rows.filter((file) => dimensionValue(file, dimension) === key)
        return { key, count: group.length, covers: group.slice(0, 2).map((file) => file.coverUrl) }
      })
    : []

  return {
    groupLabel: dimension ? AXIS_LABEL[dimension] : AXIS_LABEL.dir,
    folders,
    files: rows,
  }
}
