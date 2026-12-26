import { toBlob } from 'html-to-image'
import { boxOf } from './flow.js'

const MARGIN = 48
const MAX_PIXELS = 8000

/** Downloads the whole flow, not only the part on screen. */
export async function downloadPng(flow, routes) {
  const xs = []
  const ys = []
  for (const b of flow.nodes.map(boxOf)) {
    xs.push(b.x, b.x + b.w)
    ys.push(b.y, b.y + b.h)
  }
  for (const { points, label } of routes.values()) {
    for (const p of points) {
      xs.push(p.x)
      ys.push(p.y)
    }
    ys.push(label.y - 14, label.y + 14)
  }
  const left = Math.min(...xs) - MARGIN
  const top = Math.min(...ys) - MARGIN
  const width = Math.ceil(Math.max(...xs) - left + MARGIN)
  const height = Math.ceil(Math.max(...ys) - top + MARGIN)

  const blob = await toBlob(document.querySelector('.react-flow__viewport'), {
    backgroundColor: '#ffffff',
    width,
    height,
    pixelRatio: Math.min(2, MAX_PIXELS / Math.max(width, height)),
    style: { width: `${width}px`, height: `${height}px`, transform: `translate(${-left}px, ${-top}px) scale(1)` },
  })
  if (!blob) throw new Error('The browser could not draw the picture')

  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${(flow.name || 'flow').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'flow'}.png`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
