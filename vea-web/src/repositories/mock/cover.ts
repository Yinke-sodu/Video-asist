/**
 * 示意帧生成器（原型 cover() 的等价实现）。
 * 用固定种子绘制 4 类场景的抽象画面，保证每次刷新得到同一张图。
 * 接入真实素材后，此文件仅保留给 Mock 数据使用，不再参与业务渲染。
 */
export function buildCover(index: number): string {
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d')
  if (!g) return ''
  canvas.width = 720
  canvas.height = 420

  let seed = index + 41
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  const variant = index % 4
  const palettes = [
    ['#344b68', '#ff9968', '#ffd49b', '#25364b'],
    ['#295576', '#95c3d9', '#fbecdc', '#174659'],
    ['#090d24', '#405489', '#ec8d83', '#101832'],
    ['#183937', '#91a96f', '#eed49d', '#102e29'],
  ]
  const colors = palettes[variant]

  const gradient = g.createLinearGradient(0, 0, 0, 420)
  ;[0, 0.41, 0.58, 1].forEach((stop, i) => gradient.addColorStop(stop, colors[i]))
  g.fillStyle = gradient
  g.fillRect(0, 0, 720, 420)

  const rect = (x: number, y: number, w: number, h: number, color: string | CanvasGradient) => {
    g.fillStyle = color
    g.fillRect(x, y, w, h)
  }

  const sunX = 120 + random() * 480
  const sunY = 120 + random() * 100

  const glow = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, 180)
  glow.addColorStop(0, '#fffad296')
  glow.addColorStop(1, '#ffcc6400')
  rect(0, 0, 720, 420, glow)

  if (!variant) {
    g.fillStyle = '#fff5ca'
    g.beginPath()
    g.arc(sunX, sunY, 22, 0, 7)
    g.fill()
  }

  for (let layer = 0; layer < 3; layer += 1) {
    let height = 160
    const phase = random() * 6
    for (let x = 0; x < 720; x += 1) {
      height += random() * 7 - 3.5
      height = height * 0.97 + 160 * 0.03
      let z = height + Math.sin(x / 70 + phase) * 28 + Math.cos(x / 28) * 8 + layer * 38
      if (variant === 1) z -= 65 + Math.abs(Math.sin(x / 88 + phase)) * 45
      if (variant === 0) z += 94 - Math.abs(x - 360) * 0.18
      if (variant === 2) continue
      rect(x, z, 1, Math.max(0, 254 - z), ['#52658299', '#345065', '#162e3c'][layer])
      if (variant === 1 && z < 110) rect(x, z, 1, (110 - z) * random(), '#e2ecf4cc')
    }
  }

  if (variant === 2) {
    for (let x = 0; x < 720; ) {
      const w = 13 + random() * 44
      const z = 55 + random() * 174
      rect(x, z, w, 255 - z, '#101929')
      for (let y = z + 7; y < 250; y += 7) {
        for (let l = 3; l < w - 2; l += 6) {
          if (random() > 0.58) rect(x + l, y, 3, 3, random() > 0.4 ? '#ffca89' : '#86d9ff')
        }
      }
      x += w + 2
    }
  }

  for (let y = 255; y < 420; y += 1) {
    g.globalAlpha = 0.54
    g.drawImage(canvas, 0, 508 - y, 720, 1, (random() - 0.5) * 14, y, 720, 1)
    g.globalAlpha = 1
    for (let i = 0; i < 13; i += 1) rect(random() * 720, y, random() * 40, 1, '#ffe8c529')
  }

  if (variant === 3) {
    for (let i = 0; i < 100; i += 1) {
      const x = random() * 720
      const w = random() * 21
      if (Math.abs(x - sunX) > 76) rect(x, 0, w, 270 + random() * 160, '#0a241ec9')
    }
  }

  if (index % 3 === 1) {
    const x = 205 + random() * 330
    rect(x - 12, 256, 24, 70, '#111820')
    rect(x - 11, 316, 8, 53, '#121921')
    rect(x + 3, 316, 8, 53, '#121921')
    g.beginPath()
    g.arc(x, 246, 13, 0, 7)
    g.fill()
  }

  const image = g.getImageData(0, 0, 720, 420)
  for (let i = 0; i < image.data.length; i += 4) {
    const noise = (random() - 0.5) * 15
    for (let channel = 0; channel < 3; channel += 1) image.data[i + channel] += noise
  }
  g.putImageData(image, 0, 0)

  return canvas.toDataURL('image/jpeg', 0.86)
}
