import type { AppConfig, AxisKey } from '@/types'

/** 当前工作目录（原型为写死的示例知识库目录） */
export const DEFAULT_WORKSPACE = '秋日旅行'

/** 初始智能目录层级：场景 → 拍摄日期 → 景别 */
export const INITIAL_LEVELS: AxisKey[] = ['scene', 'date', 'shotSize']

/** 初始勾选素材（原型 chosen = new Set([1,5,9,13])） */
export const INITIAL_CHOSEN_IDS = ['1', '5', '9', '13']

/** 初始选中文件（原型 sel = 1） */
export const INITIAL_SELECTED_FILE_ID = '1'

/** 智能目录最多层数 */
export const MAX_LEVELS = 3

/** 每条粗剪候选的时长（秒），原型中硬编码为 5 */
export const CLIP_SECONDS = 5

/** Toast 展示时长（毫秒） */
export const TOAST_DURATION = 2700

/** 会话模型可选项 */
export const MODEL_OPTIONS = ['NAS 默认模型', '本地视觉模型（示例）', '自定义模型']

/** 自定义模型选项文案（校验时用于判断是否必须填写模型 ID） */
export const CUSTOM_MODEL_OPTION = '自定义模型'

export function createDefaultConfig(): AppConfig {
  return {
    model: 'NAS 默认模型',
    modelId: '',
    minSimilarity: 0.55,
    tools: [
      {
        key: 'davinci',
        name: 'DaVinci Resolve · 达芬奇',
        enabled: true,
        endpoint: 'http://localhost:9050/mcp',
      },
      { key: 'capcut', name: '剪映 · CapCut', enabled: false, endpoint: '' },
    ],
  }
}
