import { describe, expect, it } from 'vitest'
import { createDefaultConfig } from '@/constants/defaults'
import { validateSettings } from '../settingsValidate'

describe('settings validation', () => {
  it('默认配置通过校验', () => {
    const result = validateSettings(createDefaultConfig())
    expect(result.ok).toBe(true)
  })

  it('自定义模型未填名称时提示', () => {
    const config = { ...createDefaultConfig(), model: '自定义模型', modelId: '   ' }
    expect(validateSettings(config)).toEqual({ ok: false, message: '请填写模型名称' })
  })

  it('启用工具但地址非法时提示', () => {
    const base = createDefaultConfig()
    const config = {
      ...base,
      tools: base.tools.map((tool) =>
        tool.key === 'capcut' ? { ...tool, enabled: true, endpoint: 'localhost:9000' } : tool,
      ),
    }
    expect(validateSettings(config)).toEqual({
      ok: false,
      message: '请填写已启用工具的 HTTP 或 HTTPS 地址',
    })
  })

  it('空地址不会误报未启用工具', () => {
    const base = createDefaultConfig()
    const config = {
      ...base,
      tools: base.tools.map((tool) => ({ ...tool, enabled: false, endpoint: '' })),
    }
    expect(validateSettings(config).ok).toBe(true)
  })

  it('校验通过时返回去除首尾空格的模型名称', () => {
    const config = { ...createDefaultConfig(), model: '自定义模型', modelId: '  qwen-vl  ' }
    const result = validateSettings(config)
    expect(result.ok && result.config.modelId).toBe('qwen-vl')
  })
})
