import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import {
  Controls,
  EdgeChangeset,
  NodeChangeset,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react'
import { FlowActions, edgeTypes, nodeTypes } from './Canvas.jsx'
import { KINDS, kindOf } from './colours.js'
import { downloadPng } from './exportPng.js'
import { connect, parseSentence, removeItems, renameBox, sameName } from './flow.js'
import Icon from './icons.jsx'
import { routeEdges } from './route.js'
import { loadState, reducer, saveState, titleOf } from './store.js'

const VIEW = { padding: { top: '110px', bottom: '130px', left: '48px', right: '48px' }, maxZoom: 1 }

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

function Sidebar({ flows, activeId, open, onNew, onOpen }) {
  return (
    <nav className={open ? 'sidebar open' : 'sidebar'} aria-label="Your flows">
      <div className="brand">
        <span className="logo" aria-hidden="true" />
        Flow Talk
      </div>
      <button type="button" className="new-flow" onClick={onNew}>
        <Icon name="plus" /> New flow
      </button>
      <h2>Your flows</h2>
      <ul>
        {flows.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              className="flow-link"
              aria-current={f.id === activeId ? 'page' : undefined}
              onClick={() => onOpen(f.id)}
            >
              {titleOf(f)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function ColourKey({ edges }) {
  const used = new Set(edges.map(kindOf))
  const shown = Object.keys(KINDS).filter((k) => k !== 'neutral' && used.has(k))
  if (!shown.length) return null
  return (
    <ul className="key" aria-label="Arrow colours">
      {shown.map((k) => (
        <li key={k} style={{ color: KINDS[k].colour }}>
          <Icon name={k} size={14} /> {KINDS[k].name}
        </li>
      ))}
    </ul>
  )
}

function FlowTalk() {
  const [state, dispatch] = useReducer(reducer, null, loadState)
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')
  const [renamingId, setRenamingId] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [viewKey, setViewKey] = useState(0)
  const input = useRef(null)
  const { fitView } = useReactFlow()

  const flow = state.flows.find((f) => f.id === state.activeId)
  const { nodes, edges } = flow
  const canUndo = flow.past.length > 0

  // Save shortly after each change, and straight away if the page is closing.
  useEffect(() => {
    const save = () => {
      if (!saveState(state)) setMessage('This browser isn’t saving your flows. Download a PNG to keep a copy.')
    }
    const timer = setTimeout(save, 250)
    window.addEventListener('pagehide', save)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', save)
    }
  }, [state])

  useEffect(() => {
    if (viewKey) fitView({ ...VIEW, duration: 250 })
  }, [viewKey, fitView])

  const undo = useCallback(() => {
    setRenamingId(null)
    dispatch({ type: 'undo' })
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.key.toLowerCase() !== 'z') return
      // Leave the browser's own undo alone while someone is typing.
      if (e.target.matches?.('input') && e.target.value) return
      e.preventDefault()
      undo()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undo])

  const routes = useMemo(() => routeEdges(nodes, edges), [nodes, edges])
  const drawnEdges = useMemo(
    () => edges.map((e) => ({ ...e, data: { ...e.data, route: routes.get(e.id) } })),
    [edges, routes],
  )

  const actions = useMemo(
    () => ({
      renamingId,
      startRename: setRenamingId,
      finishRename(id, name) {
        setRenamingId(null)
        const box = nodes.find((n) => n.id === id)
        if (name === null || !box || name.trim() === box.data.label) return
        if (!renameBox({ nodes, edges }, id, name)) {
          setMessage(name.trim() ? `There’s already a box called “${name.trim()}”.` : 'A box needs a name.')
          return
        }
        setMessage('')
        dispatch({ type: 'edit', update: (f) => renameBox(f, id, name) })
      },
      remove: (nodeIds, edgeIds) => dispatch({ type: 'edit', update: (f) => removeItems(f, nodeIds, edgeIds) }),
      setKind: (id, kind) =>
        dispatch({
          type: 'edit',
          update: (f) => ({
            edges: f.edges.map((e) => (e.id === id ? { ...e, data: { ...e.data, kind } } : e)),
          }),
        }),
    }),
    [renamingId, nodes, edges],
  )

  const onNodesChange = useCallback((changes) => {
    const list = changes.toArray()
    dispatch({ type: 'live', update: (f) => ({ nodes: new NodeChangeset(list).applyTo(f.nodes) }) })
  }, [])

  const onEdgesChange = useCallback((changes) => {
    const list = changes.toArray()
    dispatch({ type: 'live', update: (f) => ({ edges: new EdgeChangeset(list).applyTo(f.edges) }) })
  }, [])

  function switchTo(action) {
    setMessage('')
    setRenamingId(null)
    setMenuOpen(false)
    dispatch(action)
    input.current?.focus()
  }

  function submit(event) {
    event.preventDefault()
    if (!text.trim()) return
    const steps = parseSentence(text)
    if (!steps) {
      setMessage('Try a sentence like “start goes to login”, or “login goes to home if success”.')
      return
    }
    if (steps.some((s, i) => i && sameName(s.name, steps[i - 1].name))) {
      setMessage('An arrow needs two different boxes.')
      return
    }
    setText('')
    setMessage('')

    const next = connect(flow, steps)
    const changed =
      next.nodes.length !== nodes.length || next.edges.some((e, i) => e !== edges[i])
    if (!changed) {
      setMessage('That’s already in your flow.')
      return
    }
    const name = flow.name || `${next.nodes[0].data.label} to ${next.nodes[1].data.label.toLowerCase()}`
    dispatch({ type: 'edit', update: () => ({ ...next, name }) })
    setViewKey((k) => k + 1)
  }

  async function exportPng() {
    // Clear the selection first so its outline and toolbar aren't in the picture.
    const deselect = (items) => items.map((item) => (item.selected ? { ...item, selected: false } : item))
    dispatch({ type: 'live', update: (f) => ({ nodes: deselect(f.nodes), edges: deselect(f.edges) }) })
    await nextFrame()
    await nextFrame()
    try {
      await downloadPng(flow, routes)
    } catch {
      setMessage('The PNG couldn’t be made. Try again, or use another browser.')
    }
  }

  function renameFlow(event) {
    const name = event.target.value.trim()
    if (name === flow.name) return
    dispatch({ type: 'edit', update: () => ({ name }) })
  }

  return (
    <FlowActions.Provider value={actions}>
      <div className="app">
        <Sidebar
          flows={state.flows}
          activeId={flow.id}
          open={menuOpen}
          onNew={() => switchTo({ type: 'new' })}
          onOpen={(id) => switchTo({ type: 'open', id })}
        />
        {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

        <main>
          <ReactFlow
            key={flow.id}
            nodes={nodes}
            edges={drawnEdges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeDragStart={() => dispatch({ type: 'remember' })}
            onNodeDoubleClick={(_, node) => setRenamingId(node.id)}
            onBeforeDelete={async (gone) => {
              actions.remove(gone.nodes.map((n) => n.id), gone.edges.map((e) => e.id))
              return false // Already removed above, as a single undo step.
            }}
            deleteKeyCode={['Backspace', 'Delete']}
            nodesConnectable={false}
            elevateEdgesOnSelect={false}
            forceColorMode="light"
            zoomOnDoubleClick={false}
            minZoom={0.2}
            fitView
            fitViewOptions={VIEW}
          >
            <Controls showInteractive={false} />
          </ReactFlow>

          <header>
            <button
              type="button"
              className="menu"
              aria-label="Your flows"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" />
            </button>
            <input
              key={`${flow.id}:${flow.name}`}
              className="title"
              aria-label="Flow name"
              defaultValue={flow.name}
              placeholder="Untitled flow"
              onBlur={renameFlow}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.target.blur()
                if (e.key === 'Escape') {
                  e.target.value = flow.name
                  e.target.blur()
                }
              }}
            />
            <button type="button" className="action" onClick={undo} disabled={!canUndo}>
              <Icon name="undo" /> <span>Undo</span>
            </button>
            <button type="button" className="action" onClick={exportPng} disabled={!nodes.length}>
              <Icon name="download" /> <span>Download PNG</span>
            </button>
          </header>
          <ColourKey edges={edges} />

          {!nodes.length && (
            <div className="empty">
              <h1>Where does the flow start?</h1>
              <p>Type a step below, and it appears here.</p>
            </div>
          )}

          <form className="composer" onSubmit={submit}>
            <p className="message" role="status">
              {message}
            </p>
            <div className="composer-box">
              <input
                ref={input}
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  setMessage('')
                }}
                placeholder={nodes.length ? 'login goes to home if success' : 'start goes to login'}
                aria-label="Describe a step"
                autoComplete="off"
                autoCapitalize="none"
                autoFocus
              />
              <button type="submit" aria-label="Add to flow" disabled={!text.trim()}>
                <Icon name="up" size={18} />
              </button>
            </div>
          </form>
        </main>
      </div>
    </FlowActions.Provider>
  )
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowTalk />
    </ReactFlowProvider>
  )
}
