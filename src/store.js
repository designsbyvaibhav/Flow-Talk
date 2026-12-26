// All flows, which one is open, and undo. Flows are saved in this browser.

import { checkout } from './example.js'

const KEY = 'flow-talk:v1'
const UNDO_LIMIT = 100

const emptyFlow = (flows) => ({
  id: Math.max(0, ...flows.map((f) => f.id)) + 1,
  name: '',
  nodes: [],
  edges: [],
  past: [],
})

export const titleOf = (flow) => flow.name || 'Untitled flow'

function withExample(flows) {
  const flow = { ...emptyFlow(flows), ...checkout() }
  return { flows: [flow, ...flows], activeId: flow.id }
}

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    const flows = saved.flows.map(({ id, name, nodes, edges }) => ({ id, name, nodes, edges, past: [] }))
    const valid = flows.every((f) => Number.isInteger(f.id) && Array.isArray(f.nodes) && Array.isArray(f.edges))
    if (flows.length && valid) {
      if (!saved.example) return withExample(flows.filter((f) => f.nodes.length || f.name))
      const activeId = flows.some((f) => f.id === saved.activeId) ? saved.activeId : flows[0].id
      return { flows, activeId }
    }
  } catch {
    // Nothing saved yet, or storage is unavailable: start fresh.
  }
  return withExample([])
}

/** Returns false if the browser refused to save. */
export function saveState({ flows, activeId }) {
  const data = {
    activeId,
    example: true, // Added once, so it never comes back after being changed.
    flows: flows.map(({ id, name, nodes, edges }) => ({
      id,
      name,
      nodes: nodes.map(({ id, type, position, data }) => ({ id, type, position, data })),
      edges: edges.map(({ id, type, source, target, data }) => ({ id, type, source, target, data })),
    })),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

const remember = ({ past, name, nodes, edges }) => [...past, { name, nodes, edges }].slice(-UNDO_LIMIT)

export function reducer(state, action) {
  const updateActive = (update) => ({
    ...state,
    flows: state.flows.map((f) => (f.id === state.activeId ? { ...f, ...update(f) } : f)),
  })

  switch (action.type) {
    case 'new': {
      // Reuse a flow that is still empty rather than piling up untitled ones.
      const blank = state.flows.find((f) => !f.nodes.length && !f.name && !f.past.length)
      if (blank) return { ...state, activeId: blank.id }
      const flow = emptyFlow(state.flows)
      return { flows: [flow, ...state.flows], activeId: flow.id }
    }
    case 'open':
      return { ...state, activeId: action.id }
    case 'edit': // A change that undo can take back.
      return updateActive((f) => ({ past: remember(f), ...action.update(f) }))
    case 'remember': // Called as a drag starts, so undo returns boxes to where they were.
      return updateActive((f) => ({ past: remember(f) }))
    case 'live': // Selecting, measuring and moving: no undo step.
      return updateActive(action.update)
    case 'undo':
      return updateActive((f) => {
        const last = f.past[f.past.length - 1]
        return last ? { ...last, past: f.past.slice(0, -1) } : {}
      })
    default:
      return state
  }
}
