import * as THREE from 'three'

export type DialId = 'midnight' | 'ivory' | 'forest'

export const DIALS: Record<DialId, { label: string; centre: string; edge: string; print: string; swatch: string }> = {
  midnight: { label: 'Midnight', centre: '#26345c', edge: '#0b1024', print: '#e9d3c2', swatch: '#1b2547' },
  ivory: { label: 'Ivory', centre: '#ebe1cc', edge: '#c9b796', print: '#4a3628', swatch: '#e6dac3' },
  forest: { label: 'Forest', centre: '#24503f', edge: '#0a1f17', print: '#ecd6c3', swatch: '#1d4234' },
}

const SIZE = 2048

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

const cache = new Map<string, THREE.Texture>()
function cached(key: string, make: () => THREE.Texture) {
  let t = cache.get(key)
  if (!t) {
    t = make()
    cache.set(key, t)
  }
  return t
}

export function dialTexture(id: DialId, serif: string) {
  return cached(`dial:${id}:${serif}`, () => drawDial(id, serif))
}

export function strapTexture(tone = '#2a1d17', stitch = '#c9a98c') {
  return cached(`strap:${tone}:${stitch}`, () => drawStrap(tone, stitch))
}

export function glowTexture() {
  return cached('glow', () => {
    const [c, g] = canvas(128, 128)
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, 'rgba(255,255,255,1)')
    r.addColorStop(0.35, 'rgba(255,255,255,0.35)')
    r.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  })
}

function drawDial(id: DialId, serif: string) {
  const d = DIALS[id]
  const [c, g] = canvas(SIZE, SIZE)
  const R = SIZE / 2
  g.translate(R, R)

  const base = g.createRadialGradient(0, 0, 0, 0, 0, R)
  base.addColorStop(0, d.centre)
  base.addColorStop(1, d.edge)
  g.fillStyle = base
  g.fillRect(-R, -R, SIZE, SIZE)

  const sheen = g.createConicGradient(-Math.PI / 4, 0, 0)
  const light = id === 'ivory' ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.16)'
  const dark = id === 'ivory' ? 'rgba(120,100,80,0.10)' : 'rgba(0,0,0,0.25)'
  ;[0, 0.25, 0.5, 0.75, 1].forEach((s, i) => sheen.addColorStop(s, i % 2 ? dark : light))
  g.fillStyle = sheen
  g.globalCompositeOperation = 'soft-light'
  g.beginPath()
  g.arc(0, 0, R, 0, Math.PI * 2)
  g.fill()
  g.globalCompositeOperation = 'source-over'

  for (let i = 0; i < 1440; i++) {
    const a = (i / 1440) * Math.PI * 2
    g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)'
    g.lineWidth = 1.2
    g.beginPath()
    g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30)
    g.lineTo(Math.cos(a) * R, Math.sin(a) * R)
    g.stroke()
  }

  g.strokeStyle = d.print
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const hour = i % 5 === 0
    g.lineWidth = hour ? 9 : 4
    const r1 = R * (hour ? 0.885 : 0.9)
    const r2 = R * 0.955
    g.beginPath()
    g.moveTo(Math.sin(a) * r1, -Math.cos(a) * r1)
    g.lineTo(Math.sin(a) * r2, -Math.cos(a) * r2)
    g.stroke()
  }
  g.lineWidth = 3
  g.beginPath()
  g.arc(0, 0, R * 0.955, 0, Math.PI * 2)
  g.stroke()

  g.fillStyle = d.print
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const spaced = (text: string, y: number, size: number, spacing: number, weight = 500) => {
    g.font = `${weight} ${size}px ${serif}`
    const widths = [...text].map((ch) => g.measureText(ch).width)
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1)
    let x = -total / 2
    ;[...text].forEach((ch, i) => {
      g.fillText(ch, x + widths[i] / 2, y)
      x += widths[i] + spacing
    })
  }
  spaced('ILVANE', -R * 0.4, 112, 30, 500)
  spaced('NOCTURNE', -R * 0.27, 50, 22, 400)

  const sy = R * 0.44
  const sr = R * 0.2
  g.save()
  g.translate(0, sy)
  g.fillStyle = id === 'ivory' ? 'rgba(0,0,0,0.04)' : 'rgba(0,0,0,0.22)'
  g.beginPath()
  g.arc(0, 0, sr, 0, Math.PI * 2)
  g.fill()
  for (let r = 8; r < sr; r += 7) {
    g.strokeStyle = r % 14 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'
    g.lineWidth = 3
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.stroke()
  }
  g.strokeStyle = d.print
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const big = i % 15 === 0
    g.lineWidth = big ? 6 : 2.5
    const r1 = sr * (big ? 0.72 : 0.82)
    g.beginPath()
    g.moveTo(Math.sin(a) * r1, -Math.cos(a) * r1)
    g.lineTo(Math.sin(a) * sr * 0.95, -Math.cos(a) * sr * 0.95)
    g.stroke()
  }
  g.restore()

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function drawStrap(tone: string, stitch: string) {
  const [c, g] = canvas(512, 2048)
  g.fillStyle = tone
  g.fillRect(0, 0, 512, 2048)
  const img = g.getImageData(0, 0, 512, 2048)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 22
    img.data[i] += n
    img.data[i + 1] += n * 0.8
    img.data[i + 2] += n * 0.6
  }
  g.putImageData(img, 0, 0)
  g.strokeStyle = 'rgba(0,0,0,0.35)'
  g.lineWidth = 3
  for (let y = 0; y < 2048; y += 64) {
    for (let x = 60; x < 452; x += 70) {
      g.beginPath()
      g.roundRect(x + ((y / 64) % 2) * 20, y + 6, 58, 54, 14)
      g.stroke()
    }
  }
  g.strokeStyle = stitch
  g.lineWidth = 7
  g.setLineDash([26, 18])
  ;[34, 478].forEach((x) => {
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x, 2048)
    g.stroke()
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
