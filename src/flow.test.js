import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boxOf, connect, parseSentence, removeItems, renameBox } from './flow.js'
import { kindFromLabel, kindOf } from './colours.js'
import { checkout } from './example.js'
import { routeEdges } from './route.js'

const build = (...sentences) =>
  sentences.reduce((flow, s) => connect(flow, parseSentence(s)), { nodes: [], edges: [] })
const names = (flow) => flow.nodes.map((n) => n.data.label)

test('reads sentences', () => {
  assert.deepEqual(parseSentence('start goes to login'), [
    { name: 'start', label: '' },
    { name: 'login', label: '' },
  ])
  assert.deepEqual(parseSentence(' Sign  up GOES TO home page if Success. '), [
    { name: 'Sign up', label: '' },
    { name: 'home page', label: 'Success' },
  ])
  assert.equal(parseSentence('a goes to b goes to c').length, 3)
})

test('rejects text that is not a connection', () => {
  for (const s of ['', 'hello', 'start goes to', 'goes to login', 'start goes to .']) {
    assert.equal(parseSentence(s), null, s)
  }
})

test('adds boxes and arrows, and reuses them', () => {
  const flow = build('start goes to login', 'LOGIN goes to home if success', 'Start goes to login')
  assert.deepEqual(names(flow), ['Start', 'Login', 'Home'])
  assert.equal(flow.edges.length, 2)
  assert.equal(flow.edges[1].data.label, 'success')
})

test('typing a sentence again with a label updates the arrow', () => {
  const flow = build('a goes to b', 'a goes to b if failed')
  assert.equal(flow.edges.length, 1)
  assert.equal(flow.edges[0].data.label, 'failed')
})

test('new boxes never overlap', () => {
  const flow = build('a goes to b', 'a goes to c', 'a goes to d', 'b goes to e', 'c goes to f', 'x goes to y')
  const boxes = flow.nodes.map(boxOf)
  boxes.forEach((p, i) =>
    boxes.slice(i + 1).forEach((q) => {
      const apart = p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y
      assert.ok(apart, `${p.id} overlaps ${q.id}`)
    }),
  )
})

test('a renamed box is found by its new name', () => {
  const start = build('start goes to login')
  const renamed = renameBox(start, 'n2', 'Sign in')
  assert.deepEqual(names(connect(renamed, parseSentence('sign in goes to home'))), ['Start', 'Sign in', 'Home'])
  assert.equal(renameBox(start, 'n2', 'START'), null)
  assert.equal(renameBox(start, 'n2', '  '), null)
})

test('removing a box removes its arrows, and ids stay unique', () => {
  const flow = removeItems(build('a goes to b goes to c'), ['n2'], [])
  assert.deepEqual(names(flow), ['A', 'C'])
  assert.equal(flow.edges.length, 0)
  const ids = connect(flow, parseSentence('c goes to d')).nodes.map((n) => n.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('picks colours from labels', () => {
  const cases = {
    success: ['success', 'Payment approved', 'signed in', 'no errors', 'valid'],
    failed: ['failed', 'invalid', 'not approved', "isn't valid", 'timed out', 'wrong password', 'unsuccessful'],
    waiting: ['waiting', 'pending', 'in review'],
    route: ['guest', 'skipped'],
    neutral: ['', 'first visit', 'new user', undefined],
  }
  for (const [kind, labels] of Object.entries(cases)) {
    for (const label of labels) assert.equal(kindFromLabel(label), kind, String(label))
  }
  assert.equal(kindOf({ data: { label: 'success', kind: 'failed' } }), 'failed')
})

test('arrows that meet at a box end at its middle', () => {
  const flow = build('a goes to b', 'a goes to c', 'b goes to d', 'c goes to d')
  const routes = routeEdges(flow.nodes, flow.edges)
  const d = boxOf(flow.nodes[3])
  for (const id of ['e3', 'e4']) assert.equal(routes.get(id).end.y, d.y + d.h / 2)
})

test('the example is drawn with curves only, in the designed colours', () => {
  const { nodes, edges } = checkout()
  const routes = routeEdges(nodes, edges)
  assert.equal(routes.size, 13)
  for (const { points } of routes.values()) assert.equal(points.length, 2)
  const count = (kind) => edges.filter((e) => kindOf(e) === kind).length
  assert.deepEqual(['success', 'failed', 'waiting', 'route', 'neutral'].map(count), [3, 4, 1, 1, 4])
})

test('arrows go around boxes, forwards and back', () => {
  const flow = build('a goes to b goes to c', 'a goes to c', 'c goes to a', 'c goes to b')
  const routes = routeEdges(flow.nodes, flow.edges)
  const lanes = ['e3', 'e4', 'e5'].map((id) => routes.get(id).points)
  for (const points of lanes) {
    assert.equal(points.length, 6)
    const [, , p, q] = points
    for (const b of flow.nodes.map(boxOf)) {
      const crosses = p.y > b.y && p.y < b.y + b.h && Math.min(p.x, q.x) < b.x + b.w && Math.max(p.x, q.x) > b.x
      assert.ok(!crosses)
    }
  }
  assert.equal(new Set(lanes.map((p) => p[2].y)).size, 3)
})
