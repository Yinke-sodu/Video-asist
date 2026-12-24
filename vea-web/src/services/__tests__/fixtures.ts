import type { AxisKey, VideoFile } from '@/types'

/** 测试用素材工厂：不依赖 Canvas，避免 Mock 封面生成进入单测环境 */
export function makeFile(
  id: string,
  attributes: Partial<Record<AxisKey, string>> = {},
  overrides: Partial<VideoFile> = {},
): VideoFile {
  return {
    id,
    name: `DJI_${id}.MP4`,
    sizeMB: 100,
    durationSec: 10,
    coverUrl: '',
    videoUrl: null,
    dir: 'DJI',
    attributes: {
      scene: '海岸日落',
      date: '2026-10-01',
      shotSize: '远景',
      subject: '自然风光',
      voice: '无语音',
      ...attributes,
    },
    resolution: '3840 × 2160',
    frameRate: 25,
    ...overrides,
  }
}
