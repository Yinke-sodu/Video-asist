import { CUSTOM_MODEL_OPTION } from '@/constants/defaults'
import type { AppConfig } from '@/types'

export type SettingsValidation =
  | { ok: true; config: AppConfig }
  | { ok: false; message: string }

/**
 * 设置项校验，提示文案与原型一致：
 * 1. 选择「自定义模型」时必须填写模型名称；
 * 2. 已启用的 MCP 工具必须填写 http/https 服务地址。
 */
export function validateSettings(draft: AppConfig): SettingsValidation {
  const modelId = draft.modelId.trim()
  if (draft.model === CUSTOM_MODEL_OPTION && !modelId) {
    return { ok: false, message: '请填写模型名称' }
  }
  for (const tool of draft.tools) {
    if (tool.enabled && !/^https?:\/\/[^/\s]+/.test(tool.endpoint)) {
      return { ok: false, message: '请填写已启用工具的 HTTP 或 HTTPS 地址' }
    }
  }
  return { ok: true, config: { ...draft, modelId, tools: draft.tools.map((tool) => ({ ...tool })) } }
}
