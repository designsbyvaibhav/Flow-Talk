// Works out where each arrow runs: spaced apart where arrows meet, and around boxes in the way.
import { boxOf } from './flow.js'

const STUB = 22
const LANE_GAP = 30

/** Shares out the arrows on one side of a box so that they don't cover each other. */
function spread(box, edges, order) {
  const sorted = [...edges].sort((a, b) => order(a) - order(b))
  const step = sorted.length > 1 ? Math.min(12, (box.h - 18) / (sorted.length - 1)) : 0
  return new Map(
    sorted.map((e, i) => [
      e.id,
      { y: box.y + box.h / 2 + (i - (sorted.length - 1) / 2) * step, i },
    ]),
  )
}

const bezier = (a, b, c, d, t) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d

function curveHits(s, t, boxes) {
  const mid = (s.x + t.x) / 2
  for (let i = 1; i < 40; i++) {
    const x = bezier(s.x, mid, mid, t.x, i / 40)
    const y = bezier(s.y, s.y, t.y, t.y, i / 40)
    if (boxes.some((b) => x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 6 && y < b.y + b.h + 6)) {
      return true
    }
  }
  return false
}

function roundedPath(points, radius = 12) {
  let d = `M${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]]
    const before = Math.hypot(a.x - b.x, a.y - b.y)
    const after = Math.hypot(c.x - b.x, c.y - b.y)
    const r = Math.min(radius, before / 2, after / 2)
    const towards = (p, length) =>
      length ? `${b.x + ((p.x - b.x) * r) / length} ${b.y + ((p.y - b.y) * r) / length}` : `${b.x} ${b.y}`
    d += `L${towards(a, before)}Q${b.x} ${b.y} ${towards(c, after)}`
  }
  const end = points[points.length - 1]
  return `${d}L${end.x} ${end.y}`
}

/** Finds a clear horizontal line above or below everything between two points. */
function findLane(x1, x2, from, to, s, t, boxes, lanes) {
  const left = Math.min(x1, x2)
  const right = Math.max(x1, x2)
  const near = boxes.filter((b) => b.x < right + 14 && b.x + b.w > left - 14)
  const clear = (y) =>
    !near.some((b) => y > b.y - 18 && y < b.y + b.h + 18) &&
    !lanes.some((l) => Math.abs(l.y - y) < LANE_GAP && l.left < right + 14 && l.right > left - 14)
  const search = (y, step) => {
    while (!clear(y)) y += step
    return y
  }
  const below = search(Math.max(from.y + from.h, to.y + to.h) + 32, 6)
  const above = search(Math.min(from.y, to.y) - 32, -6)
  const cost = (y) => Math.abs(y - s.y) + Math.abs(y - t.y)
  const y = cost(below) <= cost(above) ? below : above
  lanes.push({ y, left, right })
  return y
}

/** Returns a Map of edge id -> { path, end, label, points }. */
export function routeEdges(nodes, edges) {
  const boxes = nodes.map(boxOf)
  const byId = new Map(boxes.map((b) => [b.id, b]))
  const drawable = edges.filter((e) => byId.has(e.source) && byId.has(e.target))
  const goesBack = (e) => {
    const s = byId.get(e.source)
    return byId.get(e.target).x - (s.x + s.w) < 40
  }
  // Arrows that loop back leave and arrive at the bottom, under the ones that go forwards.
  const order = (end) => (e) => (goesBack(e) ? 1e6 : 0) + byId.get(e[end]).y

  const starts = new Map()
  const ends = new Map()
  for (const box of boxes) {
    starts.set(box.id, spread(box, drawable.filter((e) => e.source === box.id), order('target')))
    ends.set(box.id, spread(box, drawable.filter((e) => e.target === box.id), order('source')))
  }

  const lanes = []
  const routes = new Map()
  for (const edge of drawable) {
    const from = byId.get(edge.source)
    const to = byId.get(edge.target)
    const start = starts.get(from.id).get(edge.id)
    const finish = ends.get(to.id).get(edge.id)
    const s = { x: from.x + from.w, y: start.y }
    const t = { x: to.x - 4, y: finish.y }
    const others = boxes.filter((b) => b !== from && b !== to)

    if (!goesBack(edge) && !curveHits(s, t, others)) {
      const mid = (s.x + t.x) / 2
      routes.set(edge.id, {
        path: `M${s.x} ${s.y}C${mid} ${s.y} ${mid} ${t.y} ${t.x} ${t.y}`,
        end: t,
        label: { x: mid, y: (s.y + t.y) / 2 },
        points: [s, t],
      })
      continue
    }

    const x1 = s.x + STUB + start.i * 8
    const x2 = t.x - STUB - finish.i * 8
    const y = findLane(x1, x2, from, to, s, t, boxes, lanes)
    const points = [s, { x: x1, y: s.y }, { x: x1, y }, { x: x2, y }, { x: x2, y: t.y }, t]
    routes.set(edge.id, { path: roundedPath(points), end: t, label: { x: (x1 + x2) / 2, y }, points })
  }
  return routes
}
