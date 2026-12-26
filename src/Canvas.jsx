import { createContext, useContext, useEffect, useRef } from 'react'
import { BaseEdge, EdgeLabelRenderer, EdgeToolbar, Handle, NodeToolbar, Position } from '@xyflow/react'
import { KINDS, kindOf } from './colours.js'
import Icon from './icons.jsx'

export const FlowActions = createContext(null)

function NameInput({ value, onDone }) {
  const ref = useRef(null)
  const finished = useRef(false)

  useEffect(() => {
    ref.current.focus()
    ref.current.select()
  }, [])

  const finish = (name) => {
    if (finished.current) return
    finished.current = true
    onDone(name)
  }

  return (
    <input
      ref={ref}
      className="box-input nodrag nopan"
      aria-label="Box name"
      defaultValue={value}
      size={Math.max(8, value.length)}
      onBlur={(e) => finish(e.target.value)}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Enter') finish(e.target.value)
        if (e.key === 'Escape') finish(null)
      }}
    />
  )
}

function Box({ id, data, selected }) {
  const { renamingId, startRename, finishRename, remove } = useContext(FlowActions)
  const renaming = renamingId === id

  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} />
      {renaming ? (
        <NameInput value={data.label} onDone={(name) => finishRename(id, name)} />
      ) : (
        data.label
      )}
      <Handle type="source" position={Position.Right} isConnectable={false} />
      <NodeToolbar isVisible={selected && !renaming} position={Position.Top} offset={10}>
        <div className="toolbar nodrag nopan">
          <button type="button" onClick={() => startRename(id)}>
            <Icon name="rename" /> Rename
          </button>
          <button type="button" onClick={() => remove([id], [])}>
            <Icon name="remove" /> Delete
          </button>
        </div>
      </NodeToolbar>
    </>
  )
}

function Arrow({ id, data, selected }) {
  const { selectArrow, setKind, remove } = useContext(FlowActions)
  const route = data.route
  if (!route) return null

  const kind = kindOf({ data })
  const { colour, dash } = KINDS[kind]
  const { x, y } = route.end

  return (
    <>
      <BaseEdge
        id={id}
        path={route.path}
        interactionWidth={26}
        style={{
          stroke: colour,
          strokeWidth: selected ? 3 : 2,
          strokeDasharray: dash,
          strokeLinecap: 'round',
        }}
      />
      <path
        d={`M${x - 5} ${y - 4}L${x} ${y}L${x - 5} ${y + 4}`}
        fill="none"
        stroke={colour}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.label && (
        <EdgeLabelRenderer>
          <div
            className="arrow-label nopan"
            onClick={() => selectArrow(id)}
            style={{
              transform: `translate(-50%, -50%) translate(${route.label.x}px, ${route.label.y}px)`,
              color: kind === 'neutral' ? undefined : colour,
            }}
          >
            {kind !== 'neutral' && <Icon name={kind} size={14} />}
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
      <EdgeToolbar edgeId={id} x={route.label.x} y={route.label.y - 18} alignY="bottom" isVisible={selected} style={{ zIndex: 1001 }}>
        <div className="toolbar nodrag nopan">
          {Object.entries(KINDS).map(([key, { name, colour }]) => (
            <button
              key={key}
              type="button"
              className="swatch"
              style={{ color: colour }}
              title={name}
              aria-label={name}
              aria-pressed={key === kind}
              onClick={() => setKind(id, key)}
            >
              <Icon name={key} />
            </button>
          ))}
          <button type="button" className="swatch" title="Delete" aria-label="Delete arrow" onClick={() => remove([], [id])}>
            <Icon name="remove" />
          </button>
        </div>
      </EdgeToolbar>
    </>
  )
}

export const nodeTypes = { box: Box }
export const edgeTypes = { arrow: Arrow }
