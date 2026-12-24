import type { VideoFile } from '@/types'
import { MOCK_DIRECTORIES, MOCK_FILES } from './mock/files'

/**
 * 素材数据仓库 —— 组件层唯一的素材数据来源。
 *
 * 当前实现为内存 Mock。接入后端时只需替换 `mockVideoRepository`，
 * 上层 store / 组件不感知数据来源，改动范围仅限本文件（见 README「接口对接说明」）。
 */
export interface VideoRepository {
  /** 工作目录下的素材列表 */
  listFiles(): VideoFile[]
  /** 工作目录下的真实一级目录 */
  listDirectories(): string[]
}

const mockVideoRepository: VideoRepository = {
  listFiles: () => MOCK_FILES,
  listDirectories: () => MOCK_DIRECTORIES,
}

export const videoRepository: VideoRepository = mockVideoRepository
