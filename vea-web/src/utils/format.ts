/** 秒 → mm:ss（原型 time()） */
export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`
}

/** MB 汇总 → GB 文本，保留两位小数（原型同步弹窗的预计新增空间） */
export function formatGigabytes(sizeMB: number): string {
  return `${(sizeMB / 1024).toFixed(2)} GB`
}
