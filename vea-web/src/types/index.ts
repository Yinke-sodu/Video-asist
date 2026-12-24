/**
 * 全局数据类型定义。
 * 与原型 `files[].f[]` 的位置数组相比，这里把 6 个维度显式命名，并拆出原始目录。
 */

/** 智能分类维度（对应原型 axes 的 5 项，按顺序） */
export type AxisKey = 'scene' | 'date' | 'shotSize' | 'subject' | 'voice'

/** 分组维度：智能分类 5 项 + 真实目录 */
export type DimensionKey = AxisKey | 'dir'

export interface AxisOption {
  key: AxisKey
  label: string
}

/** 单条视频素材 */
export interface VideoFile {
  id: string
  name: string
  /** 文件体积（MB） */
  sizeMB: number
  durationSec: number
  /** 示意帧：原型由 Canvas 生成，接入后端后替换为缩略图 URL */
  coverUrl: string
  /**
   * 本地示例视频地址：`src/assets/media` 下存在同名 mp4 时自动关联，
   * 没有对应文件时为 null，卡片回退到示意帧封面。
   */
  videoUrl: string | null
  /** 真实目录（原型 f[5]） */
  dir: string
  attributes: Record<AxisKey, string>
  /** 分辨率与帧率：原型为写死的展示值，待接口提供，见 README 待确认项 */
  resolution: string
  frameRate: number
}

/** 粗剪候选片段。startSec / endSec 为源片内的区间，时间段长由 CLIP_SECONDS 决定 */
export interface Clip {
  id: string
  fileId: string
  startSec: number
  endSec: number
}

export type ChatRole = 'user' | 'agent'

export interface ChatMessage {
  id: string
  role: ChatRole
  text: string
}

/** 智能目录树节点 */
export interface TreeNode {
  key: string
  /** 从根到当前节点的完整路径（用于独立记录展开状态） */
  path: string[]
  count: number
  depth: number
  /** 命中当前路径前缀 */
  active: boolean
  /** 处于最后一层，点击后不再向下钻取 */
  isLeaf: boolean
  /** 是否处于展开状态（各节点独立记录，互不影响） */
  expanded: boolean
  children: TreeNode[]
}

export interface FolderItem {
  key: string
  count: number
  /** 文件夹卡封面拼贴（最多 2 张） */
  covers: string[]
}

export interface GalleryView {
  groupLabel: string
  folders: FolderItem[]
  files: VideoFile[]
}

export interface PathChange {
  from: string
  to: string
}

export interface SyncPreview {
  count: number
  targetDir: string
  spaceText: string
  pathChanges: PathChange[]
}

export type SyncMode = 'copy' | 'move'

export type BrowserMode = 'smart' | 'disk'

export type ViewMode = 'grid' | 'list' | 'adaptive'

export interface ToolConfig {
  key: 'davinci' | 'capcut'
  name: string
  enabled: boolean
  endpoint: string
}

export interface AppConfig {
  model: string
  modelId: string
  minSimilarity: number
  tools: ToolConfig[]
}
