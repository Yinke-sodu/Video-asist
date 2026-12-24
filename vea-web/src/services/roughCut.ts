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
  return Math.min(clips.length - 1, Math.max(0, Math.floor(seconds / CLIP_SECONDS)))
}

/** 第 index 条候选在时间轴上的起点 */
export function clipStart(index: number): number {
  return index * CLIP_SECONDS
}
