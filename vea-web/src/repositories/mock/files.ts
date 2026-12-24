import type { VideoFile } from '@/types'
import { buildCover } from './cover'
import { videoUrlFor } from './media'

/** Mock 数据源：24 条虚构素材，取值规则与原型逐条一致，保证视觉与排序无差异。 */
const SCENES = ['海岸日落', '雪山湖泊', '城市夜景', '林间徒步']
const DIRECTORIES = ['DJI', 'SONY', 'iPhone']
const SHOT_SIZES = ['远景', '全景', '中景', '近景', '特写']

function subjectFor(index: number): string {
  if (index % 3 === 1) return '人物'
  if (index % 4 === 2) return '建筑'
  if (index % 4 === 3) return '植物'
  return '自然风光'
}

export const MOCK_DIRECTORIES = DIRECTORIES

export const MOCK_FILES: VideoFile[] = Array.from({ length: 24 }, (_, index) => {
  const dir = DIRECTORIES[index % 3]
  const baseName = `${dir}_${1024 + index}`
  return {
    id: String(index),
    name: `${baseName}.MP4`,
    sizeMB: 56 + index * 13,
    durationSec: 18 + index * 7,
    coverUrl: buildCover(index),
    videoUrl: videoUrlFor(baseName, index),
    dir,
    attributes: {
      scene: SCENES[index % 4],
      date: `2026-10-0${1 + Math.floor(index / 6)}`,
      shotSize: SHOT_SIZES[index % 5],
      subject: subjectFor(index),
      voice: index === 23 ? '未知' : index % 3 === 1 ? '有语音' : '无语音',
    },
    resolution: '3840 × 2160',
    frameRate: 25,
  }
})
