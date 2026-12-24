import { CLIP_SECONDS } from '@/constants/defaults'
import { createClips } from '@/services/roughCut'
import type { Clip, VideoFile } from '@/types'

export interface AgentResult {
  clips: Clip[]
  reply: string
}

/**
 * 剪辑意图 → 候选片段。
 * 当前为纯前端演示规则（原型行为）：识别文案中的「有语音 / 无语音」做筛选，每条取前 5 秒。
 * 接入真实 Agent 时替换此函数为接口调用，返回值结构保持不变。
 */
export function buildAgentReply(
  input: string,
  chosenIds: string[],
  files: VideoFile[],
): AgentResult {
  const keyword = input.match(/[有无]语音/)?.[0]
  const selected = chosenIds
    .map((id) => files.find((file) => file.id === id))
    .filter((file): file is VideoFile => Boolean(file))
  const matched = selected.filter((file) => !keyword || file.attributes.voice === keyword)
  const clips = createClips(matched.map((file) => file.id))

  const reply = clips.length
    ? `模拟生成 ${clips.length} 条候选，共 ${clips.length * CLIP_SECONDS} 秒。可以在右侧调序或移除。`
    : '选中素材没有匹配片段，请调整筛选。'

  return { clips, reply }
}
