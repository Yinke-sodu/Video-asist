/**
 * 本地视频素材索引。
 * 把 `src/assets/media/*.mp4` 建成两级映射：
 * 1. 精确匹配：素材 `DJI_1024.MP4` ↔ 文件 `DJI_1024.mp4`；
 * 2. 没有精确文件时，按素材序号轮流使用目录里现有的示例视频（如 sample-01/02）。
 * 目录为空时返回 null，文件卡回退到 Canvas 生成的示意封面。
 *
 * 接入后端后整体替换：`videoUrl` 直接取接口返回的播放地址即可。
 */
const modules = import.meta.glob('../../assets/media/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const entries = Object.entries(modules).sort(([a], [b]) => a.localeCompare(b))

const byBaseName = new Map<string, string>(
  entries.map(([path, url]) => [(path.split('/').pop() ?? '').replace(/\.mp4$/i, ''), url]),
)

/** 目录中现有的全部示例视频，用于按序号轮流兜底 */
const pool = entries.map(([, url]) => url)

/** 名称不含扩展名（`DJI_1024.MP4` → `DJI_1024`），index 为素材序号 */
export function videoUrlFor(baseName: string, index = 0): string | null {
  const exact = byBaseName.get(baseName)
  if (exact) return exact
  if (pool.length === 0) return null
  return pool[index % pool.length]
}
