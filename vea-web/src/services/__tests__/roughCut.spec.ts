import { describe, expect, it } from 'vitest'
import { clipIndexAt, clipStart, createClips, totalDuration } from '../roughCut'

describe('roughCut service', () => {
  it('每条候选取源片前 5 秒', () => {
    const clips = createClips(['1', '2'])
    expect(clips).toHaveLength(2)
    expect(clips[0]).toMatchObject({ fileId: '1', startSec: 0, endSec: 5 })
  })

  it('总时长为候选条数 × 5 秒', () => {
    expect(totalDuration(createClips(['1', '2', '3']))).toBe(15)
    expect(totalDuration([])).toBe(0)
  })

  it('播放头按 5 秒切片映射到候选序号并夹在边界内', () => {
    const clips = createClips(['1', '2'])
    expect(clipIndexAt(clips, 0)).toBe(0)
    expect(clipIndexAt(clips, 4)).toBe(0)
    expect(clipIndexAt(clips, 5)).toBe(1)
    expect(clipIndexAt(clips, 99)).toBe(1)
    expect(clipIndexAt([], 3)).toBe(-1)
  })

  it('时间轴起点随序号线性递增', () => {
    expect(clipStart(0)).toBe(0)
    expect(clipStart(3)).toBe(15)
  })
})
