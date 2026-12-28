/** 视频抽帧缓存：同一视频地址只抽取一次，供素材列表拼成多帧胶片缩略图 */
const frameCache = new Map<string, Promise<string[]>>()

function seekVideo(video: HTMLVideoElement, time: number) {
  return new Promise<void>((resolve) => {
    const done = () => {
      video.removeEventListener('seeked', done)
      resolve()
    }
    video.addEventListener('seeked', done)
    video.currentTime = time
  })
}

async function extractFrames(url: string, count: number) {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = url

  await new Promise<void>((resolve, reject) => {
    video.addEventListener('loadedmetadata', () => resolve(), { once: true })
    video.addEventListener('error', () => reject(new Error('video load failed')), { once: true })
  })
  if (!Number.isFinite(video.duration) || video.duration <= 0) return []

  const canvas = document.createElement('canvas')
  canvas.width = 160
  canvas.height = 90
  const ctx = canvas.getContext('2d')
  if (!ctx) return []

  const frames: string[] = []
  for (let i = 0; i < count; i += 1) {
    const time = ((i + 0.5) / count) * video.duration
    await seekVideo(video, time)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    frames.push(canvas.toDataURL('image/jpeg', 0.72))
  }
  video.removeAttribute('src')
  video.load()
  return frames
}

/** 按视频时长均匀抽取 count 帧，返回 JPEG data URL 列表；失败时返回空数组 */
export function loadVideoFrames(url: string, count = 6): Promise<string[]> {
  const cached = frameCache.get(url)
  if (cached) return cached
  const task = extractFrames(url, count).catch(() => [])
  frameCache.set(url, task)
  return task
}
