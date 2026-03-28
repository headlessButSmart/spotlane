import React, { useState } from 'react'
import { Screen } from '../types'

interface Props {
  screens: Screen[]
  selectedScreenId: string | null
  startScreenId: string
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onReorder: (newOrder: string[]) => void
  onSetStart: (id: string) => void
}

export default function ScreenList({ screens, selectedScreenId, startScreenId, onSelect, onDelete, onReorder, onSetStart }: Props) {
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggingId(id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault()
    setDragOverId(id)
  }

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    if (!draggingId || draggingId === targetId) return
    const ids = screens.map(s => s.id)
    const fromIdx = ids.indexOf(draggingId)
    const toIdx = ids.indexOf(targetId)
    const reordered = [...ids]
    reordered.splice(fromIdx, 1)
    reordered.splice(toIdx, 0, draggingId)
    onReorder(reordered)
    setDraggingId(null)
    setDragOverId(null)
  }

  return (
    <div className="screen-list">
      {screens.map((screen, idx) => (
        <div
          key={screen.id}
          className={[
            'screen-item',
            screen.id === selectedScreenId ? 'selected' : '',
            screen.id === dragOverId ? 'drag-over' : '',
            screen.id === draggingId ? 'dragging' : '',
          ].filter(Boolean).join(' ')}
          draggable
          onDragStart={e => handleDragStart(e, screen.id)}
          onDragOver={e => handleDragOver(e, screen.id)}
          onDrop={e => handleDrop(e, screen.id)}
          onDragEnd={() => { setDraggingId(null); setDragOverId(null) }}
          onClick={() => onSelect(screen.id)}
        >
          <div className="screen-thumb-wrap">
            <img src={screen.image} alt={screen.title} className="screen-thumb" />
            {screen.hotspots.length > 0 && (
              <span className="hotspot-count">{screen.hotspots.length}</span>
            )}
          </div>
          <div className="screen-info">
            <span className="screen-name">{screen.title || `Screen ${idx + 1}`}</span>
            {screen.id === startScreenId && <span className="start-badge">START</span>}
          </div>
          <div className="screen-actions" onClick={e => e.stopPropagation()}>
            {screen.id !== startScreenId && (
              <button className="btn-icon-sm" title="Set as start" onClick={() => onSetStart(screen.id)}>&#9654;</button>
            )}
            <button className="btn-icon-sm danger" title="Delete" onClick={() => onDelete(screen.id)}>&#215;</button>
          </div>
        </div>
      ))}
    </div>
  )
}
