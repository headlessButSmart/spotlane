import React, { useState } from 'react'
import { marked } from 'marked'
import { DemoFile } from '../types'

interface Props {
  demo: DemoFile
  initialScreenId: string
}

export default function PreviewMode({ demo, initialScreenId }: Props) {
  const [currentId, setCurrentId] = useState(initialScreenId)
  const [done, setDone] = useState(false)
  const [imageAspect, setImageAspect] = useState<number | null>(null)

  const screen = demo.screens.find(s => s.id === currentId)

  const handleHotspotClick = (targetScreenId: string | null) => {
    if (!targetScreenId) {
      setDone(true)
      return
    }
    setCurrentId(targetScreenId)
  }

  const handleRestart = () => {
    setCurrentId(initialScreenId)
    setDone(false)
  }

  if (done) {
    return (
      <div className="preview-done">
        <div className="preview-done-card">
          <span className="done-icon">&#10003;</span>
          <h2>Demo Complete</h2>
          <p>The user has reached the end of this demo.</p>
          <button className="btn-primary" onClick={handleRestart}>Restart</button>
        </div>
      </div>
    )
  }

  if (!screen) return <div className="preview-done"><p>No screen selected</p></div>

  const currentIdx = demo.screens.findIndex(s => s.id === currentId)
  const descHtml = screen.description ? marked.parse(screen.description) as string : ''
  const pos = screen.descriptionPosition || 'bottom'

  return (
    <div className="preview-mode">
      <div className="preview-bar">
        <span className="preview-label">Preview</span>
        <span className="preview-progress">{currentIdx + 1} / {demo.screens.length}</span>
        <button className="btn-ghost-sm" onClick={handleRestart}>&#8635; Restart</button>
      </div>
      <div className="preview-canvas">
        <div className={`canvas-content canvas-content--${pos}`}>
          {(pos === 'top' || pos === 'left') && descHtml && (
            <div
              className={['screen-description', screen.descriptionClassName || ''].filter(Boolean).join(' ')}
              dangerouslySetInnerHTML={{ __html: descHtml }}
            />
          )}
          <div className="canvas-image-wrap">
            <img src={screen.image} alt={screen.title} className="canvas-image" draggable={false}
              onLoad={e => { const img = e.currentTarget; setImageAspect(img.naturalWidth / img.naturalHeight) }} />
            {screen.hotspots.map(h => {
              const w = (h.width ?? 0.022) * 100
              const ht = (h.height ?? 0.022) * 100
              const radius = h.shape === 'rect' ? '6px' : '50%'
              const circleHt = imageAspect ? w * imageAspect : w
              return (
                <div
                  key={h.id}
                  className="hotspot-pin player-pin"
                  style={{
                    left: `${h.x * 100}%`,
                    top: `${h.y * 100}%`,
                    width: `${w}%`,
                    height: h.shape !== 'rect' ? `${circleHt}%` : `${ht}%`,
                    '--hotspot-color': h.color || '#7c6af7',
                    '--hotspot-radius': radius,
                    '--hotspot-ripple-scale': h.rippleScale ?? 2.6,
                  } as React.CSSProperties}
                  onClick={() => handleHotspotClick(h.targetScreenId)}
                >
                  <div className="hotspot-dot" />
                  <div className="hotspot-tooltip">
                    <div className="tooltip-label">{h.label}</div>
                    {h.description && <div className="tooltip-desc">{h.description}</div>}
                    <div className="tooltip-nav">
                      <span className="tooltip-nav-arrow">&#8594;</span>
                      <span className="tooltip-nav-screen">
                        {h.targetScreenId
                          ? (demo.screens.find(s => s.id === h.targetScreenId)?.title ?? 'Next screen')
                          : 'End of demo'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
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
