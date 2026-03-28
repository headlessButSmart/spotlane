import React, { useCallback, useEffect, useRef, useState } from 'react'
import { marked } from 'marked'
import { Hotspot, Screen } from '../types'

interface Props {
  screen: Screen
  allScreens: Screen[]
  selectedHotspotId: string | null
  onSelectHotspot: (id: string | null) => void
  onAddHotspot: (x: number, y: number) => void
  onMoveHotspot: (id: string, x: number, y: number) => void
}

export default function CanvasEditor({ screen, allScreens, selectedHotspotId, onSelectHotspot, onAddHotspot, onMoveHotspot }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null)
  const [zoom, setZoom] = useState(1)
  // Base pixel size of the image-wrap at zoom=1, used to size the scroll spacer
  const [baseSize, setBaseSize] = useState<{ w: number; h: number } | null>(null)

  // Reset base size whenever a different screen is shown
  useEffect(() => { setBaseSize(null) }, [screen.id])

  const captureBaseSize = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    // offsetWidth/Height are layout dimensions, unaffected by CSS transform
    setBaseSize({ w: el.offsetWidth, h: el.offsetHeight })
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      setZoom(z => Math.max(0.25, Math.min(4, z + (e.deltaY < 0 ? 0.25 : -0.25))))
    }
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const getRelativePos = (e: React.MouseEvent): { x: number; y: number } | null => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return null
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    }
  }

  const handleDoubleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.hotspot-pin')) return
    const pos = getRelativePos(e)
    if (!pos) return
    onAddHotspot(pos.x, pos.y)
  }

  const handleHotspotMouseDown = (e: React.MouseEvent, hotspot: Hotspot) => {
    e.stopPropagation()
    onSelectHotspot(hotspot.id)
    const pos = getRelativePos(e)
    if (!pos) return
    setDragging({ id: hotspot.id, offsetX: pos.x - hotspot.x, offsetY: pos.y - hotspot.y })
  }

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width - dragging.offsetX))
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height - dragging.offsetY))
    onMoveHotspot(dragging.id, x, y)
  }, [dragging, onMoveHotspot])

  const handleMouseUp = () => setDragging(null)

  const getTarget = (targetId: string | null) =>
    targetId ? (allScreens.find(s => s.id === targetId)?.title ?? 'Unknown screen') : 'End of demo'

  const descHtml = screen.description ? marked.parse(screen.description) as string : ''
  const pos = screen.descriptionPosition || 'bottom'

  return (
    <div className="canvas-editor">
      <div className="canvas-hint">
        <span>Double-click to add hotspot &middot; Drag to reposition</span>
        <div className="zoom-controls">
          <button onClick={() => setZoom(z => Math.max(0.25, z - 0.25))}>&#8722;</button>
          <button className="zoom-value" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
          <button onClick={() => setZoom(z => Math.min(4, z + 0.25))}>+</button>
        </div>
      </div>
      <div ref={scrollRef} className="canvas-scroll" onClick={() => onSelectHotspot(null)}>
        <div className={`canvas-content canvas-content--${pos}`}>
          {(pos === 'top' || pos === 'left') && descHtml && (
            <div
              className={['screen-description', screen.descriptionClassName || ''].filter(Boolean).join(' ')}
              dangerouslySetInnerHTML={{ __html: descHtml }}
            />
          )}
          {/* Sizer div reserves the correct scroll space for the scaled image */}
          <div style={baseSize ? {
            width: baseSize.w * zoom,
            height: baseSize.h * zoom,
            position: 'relative',
            flexShrink: 0,
          } : { position: 'relative' }}>
            <div
              ref={containerRef}
              className="canvas-image-wrap"
              onDoubleClick={handleDoubleClick}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{
                ...(baseSize && zoom !== 1 ? {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: baseSize.w,
                  height: baseSize.h,
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                } : {}),
                cursor: dragging ? 'grabbing' : 'crosshair',
              } as React.CSSProperties}
            >
            <img src={screen.image} alt={screen.title} className="canvas-image" draggable={false} onLoad={captureBaseSize} />
            {screen.hotspots.map(h => {
              // width/height stored as fraction of image dimensions (like x/y) — renders proportionally
              const w = (h.width ?? 0.022) * 100
              const ht = (h.height ?? 0.022) * 100
              const radius = h.shape === 'rect' ? '6px' : '50%'
              // For circles: derive height so it equals width in pixels (corrects for non-square container)
              const ar = baseSize ? baseSize.w / baseSize.h : null
              const circleHt = ar ? w * ar : w
              return (
                <div
                  key={h.id}
                  className={['hotspot-pin', h.id === selectedHotspotId ? 'selected' : ''].filter(Boolean).join(' ')}
                  style={{
                    left: `${h.x * 100}%`,
                    top: `${h.y * 100}%`,
                    width: `${w}%`,
                    height: h.shape !== 'rect' ? `${circleHt}%` : `${ht}%`,
                    '--hotspot-color': h.color || '#7c6af7',
                    '--hotspot-radius': radius,
                    '--hotspot-ripple-scale': h.rippleScale ?? 2.6,
                  } as React.CSSProperties}
                  onMouseDown={e => handleHotspotMouseDown(e, h)}
                  onClick={e => { e.stopPropagation(); onSelectHotspot(h.id) }}
                >
                  <div className="hotspot-dot" />
                  <div className="hotspot-tooltip">
                    <div className="tooltip-label">{h.label}</div>
                    {h.description && <div className="tooltip-desc">{h.description}</div>}
                    <div className="tooltip-nav">
                      <span className="tooltip-nav-arrow">&#8594;</span>
                      <span className="tooltip-nav-screen">{getTarget(h.targetScreenId)}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          </div>{/* end sizer */}
          {(pos === 'bottom' || pos === 'right') && descHtml && (
            <div
              className={['screen-description', screen.descriptionClassName || ''].filter(Boolean).join(' ')}
              dangerouslySetInnerHTML={{ __html: descHtml }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
