// Pure functions that turn sentences into boxes and arrows.

const CONNECTOR = /\s+(?:goes\s+to|go\s+to|leads\s+to)\s+|\s*(?:->|→)\s*/i
const CONDITION = /^(.+?)\s+if\s+(.+)$/i

export const ROW_HEIGHT = 130
const MIN_WIDTH = 138
const MAX_WIDTH = 220
const HEIGHT = 46

const clean = (text) =>
  text
    .trim()
    .replace(/^["'“‘]+|["'”’.!,;]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1)

export const sameName = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase()

const findBox = (nodes, name) => nodes.find((n) => sameName(n.data.label, name))

/**
 * "login goes to home if success" -> [{ name: "login" }, { name: "home", label: "success" }]
 * The label belongs to the arrow that arrives at that box. Returns null if it isn't a connection.
 */
export function parseSentence(sentence) {
  const steps = sentence
    .trim()
    .split(CONNECTOR)
    .map((part, i) => {
      const match = i > 0 && part.trim().match(CONDITION)
      return match
        ? { name: clean(match[1]), label: clean(match[2]) }
        : { name: clean(part), label: '' }
    })
  return steps.length >= 2 && steps.every((s) => s.name) ? steps : null
}

const nextId = (prefix, items) =>
  prefix + (Math.max(0, ...items.map((item) => Number(item.id.slice(prefix.length)) || 0)) + 1)

/** A box's rectangle, estimated from its text until the browser has measured it. */
export function boxOf(node) {
  const guess = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, node.data.label.length * 7.2 + 22))
  return {
    id: node.id,
    x: node.position.x,
    y: node.position.y,
    w: node.measured?.width ?? guess,
    h: node.measured?.height ?? HEIGHT,
  }
}

const isFree = (boxes, x, y) =>
  !boxes.some(
    (b) => x < b.x + b.w + 30 && x + MAX_WIDTH > b.x && y < b.y + b.h + 30 && y + HEIGHT + 30 > b.y,
  )

/** The nearest open spot: the same row first, then below, then above, and so on outwards. */
function openSpot(nodes, x, y) {
  const boxes = nodes.map(boxOf)
  for (let i = 0; ; i++) {
    const row = i % 2 ? (i + 1) / 2 : -i / 2
    if (isFree(boxes, x, y + row * ROW_HEIGHT)) return { x, y: y + row * ROW_HEIGHT }
  }
}

/** Adds the steps to a flow, reusing boxes and arrows that already exist. */
export function connect({ nodes, edges }, steps) {
  nodes = [...nodes]
  edges = [...edges]
  let previous = null

  for (const { name, label } of steps) {
    let box = findBox(nodes, name)
    if (!box) {
      let position
      if (previous) {
        const from = boxOf(previous)
        const gap = Math.max(108, label.length * 7.5 + 33)
        position = openSpot(nodes, from.x + from.w + gap, from.y)
      } else {
        const boxes = nodes.map(boxOf)
        position = boxes.length
          ? { x: Math.min(...boxes.map((b) => b.x)), y: Math.max(...boxes.map((b) => b.y + b.h)) + 80 }
          : { x: 0, y: 0 }
      }
      box = { id: nextId('n', nodes), type: 'box', position, data: { label: capitalise(name) } }
      nodes.push(box)
    }

    if (previous) {
      const source = previous.id
      const target = box.id
      const at = edges.findIndex((e) => e.source === source && e.target === target)
      if (at < 0) {
        edges.push({ id: nextId('e', edges), type: 'arrow', source, target, data: { label } })
      } else if (label && label !== edges[at].data.label) {
        // A new label replaces the old one, along with any colour picked for it.
        edges[at] = { ...edges[at], data: { label } }
      }
    }
    previous = box
  }

  return { nodes, edges }
}

/** Renames a box. Returns null if the name is empty or belongs to another box. */
export function renameBox({ nodes, edges }, id, name) {
  const label = clean(name)
  const taken = findBox(nodes, label)
  if (!label || (taken && taken.id !== id)) return null
  return {
    nodes: nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, label } } : n)),
    edges,
  }
}

export function removeItems({ nodes, edges }, nodeIds, edgeIds) {
  const gone = new Set(nodeIds)
  const goneEdges = new Set(edgeIds)
  return {
    nodes: nodes.filter((n) => !gone.has(n.id)),
    edges: edges.filter((e) => !goneEdges.has(e.id) && !gone.has(e.source) && !gone.has(e.target)),
  }
}
