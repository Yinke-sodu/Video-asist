import { describe, expect, it } from 'vitest'
import { buildGallery } from '../gallery'
import { makeFile } from './fixtures'

const files = [
  makeFile('1', { scene: '海岸日落', date: '2026-10-01' }),
  makeFile('2', { scene: '海岸日落', date: '2026-10-02' }),
  makeFile('3', { scene: '雪山湖泊', date: '2026-10-01' }),
]

const rule = ['scene', 'date'] as const

describe('gallery service', () => {
  it('根目录按第一个维度分组，文件列表包含全部匹配项', () => {
    const view = buildGallery(files, [...rule], [], '', false)
    expect(view.groupLabel).toBe('场景')
    expect(view.folders.map((folder) => folder.key)).toEqual(['海岸日落', '雪山湖泊'])
    expect(view.folders[0].count).toBe(2)
    expect(view.folders[0].covers).toHaveLength(2)
    expect(view.files).toHaveLength(3)
  })

  it('进入目录后按下一维度分组，最后一层不再分组', () => {
    const inside = buildGallery(files, [...rule], ['海岸日落'], '', false)
    expect(inside.groupLabel).toBe('拍摄日期')
    expect(inside.folders.map((folder) => folder.key)).toEqual(['2026-10-01', '2026-10-02'])

    const leaf = buildGallery(files, [...rule], ['海岸日落', '2026-10-01'], '', false)
    expect(leaf.folders).toEqual([])
    expect(leaf.files).toHaveLength(1)
  })

  it('搜索只按文件名过滤当前视图', () => {
    const view = buildGallery(files, [...rule], ['海岸日落'], 'DJI_2', false)
    expect(view.files.map((file) => file.id)).toEqual(['2'])
    expect(view.folders).toHaveLength(1)
  })

  it('倒序同时反转文件与文件夹顺序', () => {
    const view = buildGallery(files, [...rule], [], '', true)
    expect(view.files.map((file) => file.id)).toEqual(['3', '2', '1'])
    expect(view.folders.map((folder) => folder.key)).toEqual(['雪山湖泊', '海岸日落'])
  })
})
