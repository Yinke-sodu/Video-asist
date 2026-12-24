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

/** 节点路径的唯一键：按层级 key 拼接，避免 key 内含分隔符时冲突 */
export function pathKey(path: string[]): string {
  return path.join('\u0000')
}

/**
 * 递归构建左侧智能目录树。
 * 展开状态由 `expanded` 路径集合决定，各分支独立展开、互不影响；
 * 未传 `expanded` 时沿用旧行为：只展开当前路径 `trail`。
 */
export function buildTree(
  files: VideoFile[],
  levels: AxisKey[],
  trail: string[],
  expanded: string[][] = trail.length ? [trail] : [],
  depth = 0,
  parentPath: string[] = [],
): TreeNode[] {
  if (depth >= levels.length) return []
  const dimension = levels[depth]
  const isLeafDepth = depth === levels.length - 1
  return unique(files.map((file) => dimensionValue(file, dimension))).map((key) => {
    const children = files.filter((file) => dimensionValue(file, dimension) === key)
    const path = [...parentPath, key]
    const active = trail[depth] === key
    const isExpanded =
      !isLeafDepth &&
      expanded.some((item) => item.length > depth && path.every((value, index) => item[index] === value))
    return {
      key,
      path,
      count: children.length,
      depth,
      active,
      isLeaf: isLeafDepth,
      expanded: isExpanded,
      children: isExpanded ? buildTree(children, levels, trail, expanded, depth + 1, path) : [],
    }
  })
}

/** 当前路径对应的文件（同步到 NAS 的范围，不受搜索过滤影响） */
export function filesInPath(files: VideoFile[], rule: DimensionKey[], trail: string[]): VideoFile[] {
  return files.filter((file) => isInPath(file, rule, trail))
}
