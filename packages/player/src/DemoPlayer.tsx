import React, { useState } from 'react'
import './DemoPlayer.css'
import { marked } from 'marked'
import { DemoFile } from './types'

interface Props {
  demo: DemoFile
  width?: string | number
  height?: string | number
  onComplete?: () => void
  className?: string
  style?: React.CSSProperties
}

export default function DemoPlayer({ demo, width = '100%', height = 'auto', onComplete, className, style }: Props) {
  const [currentId, setCurrentId] = useState(demo.startScreenId || demo.screens[0]?.id || '')
  const [done, setDone] = useState(false)
  const [imageAspect, setImageAspect] = useState<number | null>(null)

  const screen = demo.screens.find(s => s.id === currentId)
  const currentIdx = demo.screens.findIndex(s => s.id === currentId)

  const handleHotspot = (targetScreenId: string | null) => {
    if (!targetScreenId) {
      setDone(true)
      onComplete?.()
      return
    }
    setCurrentId(targetScreenId)
  }

  const reset = () => {
    setCurrentId(demo.startScreenId || demo.screens[0]?.id || '')
    setDone(false)
  }

  if (done) {
    return (
      <div
        className={['cdp-root cdp-done', className].filter(Boolean).join(' ')}
        style={{ width, ...style }}
      >
        <div className="cdp-done-inner">
          <div className="cdp-done-icon">&#10003;</div>
          <h3 className="cdp-done-title">Demo Complete</h3>
          <button className="cdp-restart-btn" onClick={reset}>Restart</button>
        </div>
      </div>
    )
  }

  if (!screen) return null

  const descHtml = screen.description ? marked.parse(screen.description) as string : ''
  const pos = screen.descriptionPosition || 'bottom'

  return (
    <div
      className={['cdp-root', className].filter(Boolean).join(' ')}
      style={{ width, height, ...style }}
    >
      <div className={`cdp-content cdp-content--${pos}`}>
        {(pos === 'top' || pos === 'left') && descHtml && (
          <div
            className={['cdp-description', screen.descriptionClassName || ''].filter(Boolean).join(' ')}
            dangerouslySetInnerHTML={{ __html: descHtml }}
          />
        )}
        <div className="cdp-stage">
          <div className="cdp-image-wrap">
            <img src={screen.image} alt={screen.title} className="cdp-image" draggable={false}
              onLoad={e => { const img = e.currentTarget; setImageAspect(img.naturalWidth / img.naturalHeight) }} />
            {screen.hotspots.map(h => {
              const w = (h.width ?? 0.022) * 100
              const ht = (h.height ?? 0.022) * 100
              const radius = h.shape === 'rect' ? '6px' : '50%'
              const circleHt = imageAspect ? w * imageAspect : w
              return (
                <div
                  key={h.id}
                  className="cdp-hotspot"
                  style={{
                    left: `${h.x * 100}%`,
                    top: `${h.y * 100}%`,
                    width: `${w}%`,
                    height: h.shape !== 'rect' ? `${circleHt}%` : `${ht}%`,
                    '--hotspot-color': h.color || '#7c6af7',
                    '--hotspot-radius': radius,
                    '--hotspot-ripple-scale': h.rippleScale ?? 2.6,
                  } as React.CSSProperties}
                  onClick={() => handleHotspot(h.targetScreenId)}
                >
                  <div className="cdp-dot" />
                  <div className="cdp-tooltip">
                    <span className="cdp-tooltip-label">{h.label}</span>
                    {h.description && <p className="cdp-tooltip-desc">{h.description}</p>}
                    <div className="cdp-tooltip-nav">
                      <span>&#8594;</span>
                      <span>{h.targetScreenId
                        ? (demo.screens.find(s => s.id === h.targetScreenId)?.title ?? 'Next screen')
                        : 'End of demo'}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        {(pos === 'bottom' || pos === 'right') && descHtml && (
          <div
            className={['cdp-description', screen.descriptionClassName || ''].filter(Boolean).join(' ')}
            dangerouslySetInnerHTML={{ __html: descHtml }}
          />
        )}
      </div>
    </div>
  )
}
