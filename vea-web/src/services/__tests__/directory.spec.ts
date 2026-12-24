import { describe, expect, it } from 'vitest'
import { buildRule, buildTree, describeLevels, dimensionValue, isInPath } from '../directory'
import { makeFile } from './fixtures'
import type { AxisKey } from '@/types'

const files = [
  makeFile('1', { scene: '海岸日落', date: '2026-10-01' }),
  makeFile('2', { scene: '海岸日落', date: '2026-10-02' }),
  makeFile('3', { scene: '雪山湖泊', date: '2026-10-01' }),
]

const levels: AxisKey[] = ['scene', 'date']
const rule = buildRule('smart', levels)

describe('directory service', () => {
  it('智能模式使用层级序列，文件目录模式固定为真实目录', () => {
    expect(rule).toEqual(['scene', 'date'])
    expect(buildRule('disk', levels)).toEqual(['dir'])
  })

  it('层级摘要文案与原型一致', () => {
    expect(describeLevels(['scene', 'date', 'shotSize'])).toBe('场景 → 拍摄日期 → 景别')
  })

  it('按维度取值：目录维度与智能维度互不混淆', () => {
    expect(dimensionValue(files[0], 'scene')).toBe('海岸日落')
    expect(dimensionValue(files[0], 'dir')).toBe('DJI')
  })

  it('路径命中判断逐层比较', () => {
    expect(isInPath(files[0], rule, ['海岸日落'])).toBe(true)
    expect(isInPath(files[0], rule, ['海岸日落', '2026-10-02'])).toBe(false)
    expect(isInPath(files[0], rule, [])).toBe(true)
  })

  it('目录树只展开命中路径的节点', () => {
    const root = buildTree(files, levels, [])
    expect(root.map((node) => node.key)).toEqual(['海岸日落', '雪山湖泊'])
    expect(root[0].count).toBe(2)
    expect(root[0].expanded).toBe(false)
    expect(root[0].children).toEqual([])

    const opened = buildTree(files, levels, ['海岸日落'])
    expect(opened[0].expanded).toBe(true)
    expect(opened[0].children.map((node) => node.key)).toEqual(['2026-10-01', '2026-10-02'])
    expect(opened[0].children[0].isLeaf).toBe(true)
    expect(opened[0].children[0].count).toBe(1)
  })
})
