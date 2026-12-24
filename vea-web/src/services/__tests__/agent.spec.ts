import { describe, expect, it } from 'vitest'
import { buildAgentReply } from '../agent'
import { makeFile } from './fixtures'

const files = [
  makeFile('1', { voice: '无语音' }),
  makeFile('2', { voice: '有语音' }),
  makeFile('3', { voice: '未知' }),
]

describe('agent service', () => {
  it('无关键词时按勾选顺序生成候选', () => {
    const result = buildAgentReply('剪成旅行短片', ['2', '1'], files)
    expect(result.clips.map((clip) => clip.fileId)).toEqual(['2', '1'])
    expect(result.reply).toBe('模拟生成 2 条候选，共 10 秒。可以在右侧调序或移除。')
  })

  it('识别「无语音」并过滤', () => {
    const result = buildAgentReply('仅保留无语音片段', ['1', '2'], files)
    expect(result.clips.map((clip) => clip.fileId)).toEqual(['1'])
  })

  it('无匹配时返回提示且候选为空', () => {
    const result = buildAgentReply('只要有语音的', ['1', '3'], files)
    expect(result.clips).toEqual([])
    expect(result.reply).toBe('选中素材没有匹配片段，请调整筛选。')
  })
})
