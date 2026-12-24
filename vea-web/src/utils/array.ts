/** 去重并保留首次出现顺序 */
export function unique<T>(list: T[]): T[] {
  return [...new Set(list)]
}

/** 把 from 位置的元素移动到 to 位置，返回新数组 */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}
