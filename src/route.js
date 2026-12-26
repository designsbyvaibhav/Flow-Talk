// Works out where each arrow runs: from the middle of one box to the middle of the next, and around boxes in the way.
import { boxOf } from './flow.js'

const STUB = 22
const LANE_GAP = 30

const bezier = (a, b, c, d, t) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d

/** The curve between two points. A steep one climbs straight away, to clear boxes in the next column. */
function curve(s, t, steep) {
  const w = t.x - s.x
  const c1 = s.x + (steep ? 8 : w / 2)
  const c2 = s.x + (steep ? 50 : w / 2)
  return {
    path: `M${s.x} ${s.y}C${c1} ${s.y} ${c2} ${t.y} ${t.x} ${t.y}`,
    at: (i) => ({ x: bezier(s.x, c1, c2, t.x, i), y: bezier(s.y, s.y, t.y, t.y, i) }),
  }
}

function curveHits({ at }, boxes) {
  for (let i = 1; i < 40; i++) {
    const { x, y } = at(i / 40)
    if (boxes.some((b) => x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 6 && y < b.y + b.h + 6)) {
      return true
    }
  }
  return false
}

/** Labels sit in the middle of a curve, and just above a straight arrow. */
function labelSpot(s, t, { at }, steep, text) {
  if (Math.abs(s.y - t.y) > 1) return at(steep ? 0.72 : 0.5)
  const room = (t.x - s.x - text.length * 7 - 19) / 2
  return { x: (s.x + t.x) / 2 + Math.min(14, Math.max(0, room)), y: s.y - 18 }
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
  const lanes = []
  const routes = new Map()
  for (const edge of drawable) {
    const from = byId.get(edge.source)
    const to = byId.get(edge.target)
    const s = { x: from.x + from.w, y: from.y + from.h / 2 }
    const t = { x: to.x - 6, y: to.y + to.h / 2 }
    const others = boxes.filter((b) => b !== from && b !== to)

    if (!goesBack(edge)) {
      const steep = curveHits(curve(s, t, false), others)
      const line = curve(s, t, steep)
      if (!steep || (Math.abs(s.y - t.y) > 1 && !curveHits(line, others))) {
        routes.set(edge.id, {
          path: line.path,
          end: t,
          label: labelSpot(s, t, line, steep, edge.data.label),
          points: [s, t],
        })
        continue
      }
    }

    const x1 = s.x + STUB
    const x2 = t.x - STUB
    const y = findLane(x1, x2, from, to, s, t, boxes, lanes)
    const points = [s, { x: x1, y: s.y }, { x: x1, y }, { x: x2, y }, { x: x2, y: t.y }, t]
    routes.set(edge.id, { path: roundedPath(points), end: t, label: { x: (x1 + x2) / 2, y }, points })
  }
  return routes
}
