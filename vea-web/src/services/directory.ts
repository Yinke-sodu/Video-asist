import { AXIS_LABEL, DISK_DIMENSION } from '@/constants/axes'
import type { AxisKey, BrowserMode, DimensionKey, TreeNode, VideoFile } from '@/types'
import { unique } from '@/utils/array'

/** 当前生效的分组维度序列：智能模式用配置层级，文件目录模式固定为真实目录 */
export function buildRule(mode: BrowserMode, levels: AxisKey[]): DimensionKey[] {
  return mode === 'disk' ? [DISK_DIMENSION] : levels
}

/** 取文件在某个维度上的取值 */
export function dimensionValue(file: VideoFile, dimension: DimensionKey): string {
  return dimension === DISK_DIMENSION ? file.dir : file.attributes[dimension]
}

/** 文件在当前层级规则下的完整逻辑路径 */
export function buildPath(file: VideoFile, rule: DimensionKey[]): string[] {
  return rule.map((dimension) => dimensionValue(file, dimension))
}

/** 文件是否落在当前路径下 */
export function isInPath(file: VideoFile, rule: DimensionKey[], trail: string[]): boolean {
  return trail.every((value, index) => dimensionValue(file, rule[index]) === value)
}

/** 层级摘要文案：「场景 → 拍摄日期 → 景别」 */
export function describeLevels(levels: AxisKey[]): string {
  return levels.map((key) => AXIS_LABEL[key]).join(' → ')
}

/**
 * 递归构建左侧智能目录树。
 * 只有命中当前路径的节点才展开子级，与原型 `tree()` 的渲染条件一致。
 */
export function buildTree(
  files: VideoFile[],
  levels: AxisKey[],
  trail: string[],
  depth = 0,
): TreeNode[] {
  if (depth >= levels.length) return []
  const dimension = levels[depth]
  return unique(files.map((file) => dimensionValue(file, dimension))).map((key) => {
    const children = files.filter((file) => dimensionValue(file, dimension) === key)
    const active = trail[depth] === key
    return {
      key,
      count: children.length,
      depth,
      active,
      isLeaf: depth === levels.length - 1,
      expanded: active && depth === trail.length - 1,
      children: active ? buildTree(children, levels, trail, depth + 1) : [],
    }
  })
}

/** 当前路径对应的文件（同步到 NAS 的范围，不受搜索过滤影响） */
export function filesInPath(files: VideoFile[], rule: DimensionKey[], trail: string[]): VideoFile[] {
  return files.filter((file) => isInPath(file, rule, trail))
}
