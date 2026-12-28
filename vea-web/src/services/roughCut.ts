import { CLIP_SECONDS } from '@/constants/defaults'
import type { Clip } from '@/types'

/** 由素材 id 生成粗剪候选：每条取源片前 5 秒（原型演示规则） */
export function createClips(fileIds: string[]): Clip[] {
  return fileIds.map((fileId, index) => ({
    id: `clip-${fileId}-${index}`,
    fileId,
    startSec: 0,
    endSec: CLIP_SECONDS,
  }))
}

/** 候选总时长（秒） */
export function totalDuration(clips: Clip[]): number {
  return clips.reduce((sum, clip) => sum + (clip.endSec - clip.startSec), 0)
}

/** 播放头所在的候选序号；无候选时返回 -1 */
export function clipIndexAt(clips: Clip[], seconds: number): number {
  if (!clips.length) return -1
  let elapsed = 0
  for (let index = 0; index < clips.length; index += 1) {
    const duration = Math.max(0, clips[index].endSec - clips[index].startSec)
    if (seconds < elapsed + duration) return index
    elapsed += duration
  }
  return clips.length - 1
}

/** 第 index 条候选在时间轴上的起点；传入 clips 时按各片段实际时长累加 */
export function clipStart(index: number, clips?: Clip[]): number {
  if (!clips) return index * CLIP_SECONDS
  let elapsed = 0
  for (let position = 0; position < index && position < clips.length; position += 1) {
    elapsed += Math.max(0, clips[position].endSec - clips[position].startSec)
  }
  return elapsed
}
