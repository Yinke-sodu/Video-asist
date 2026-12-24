import type { AxisKey, AxisOption, DimensionKey } from '@/types'

/** 智能分类维度，顺序与原型一致 */
export const AXES: AxisOption[] = [
  { key: 'scene', label: '场景' },
  { key: 'date', label: '拍摄日期' },
  { key: 'shotSize', label: '景别' },
  { key: 'subject', label: '画面主体' },
  { key: 'voice', label: '语音情况' },
]

/** 真实目录维度的固定文案（原型中 `axes[next] || '文件夹'`） */
export const DISK_DIMENSION = 'dir' satisfies DimensionKey

export const AXIS_LABEL: Record<DimensionKey, string> = {
  scene: '场景',
  date: '拍摄日期',
  shotSize: '景别',
  subject: '画面主体',
  voice: '语音情况',
  dir: '文件夹',
}

/** 智能分类维度 key 列表，供层级配置弹窗使用 */
export const AXIS_KEYS: AxisKey[] = AXES.map((axis) => axis.key)
