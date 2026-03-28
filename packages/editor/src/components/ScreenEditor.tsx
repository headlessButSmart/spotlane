import React from 'react'
import { Screen } from '../types'

interface Props {
  screen: Screen
  onUpdate: (updates: Partial<Screen>) => void
}

const POSITIONS = ['top', 'right', 'bottom', 'left'] as const

export default function ScreenEditor({ screen, onUpdate }: Props) {
  return (
    <div className="hotspot-editor">
      <div className="panel-header"><span>Screen</span></div>
      <div className="field">
        <label>Title</label>
        <input
          value={screen.title}
          onChange={e => onUpdate({ title: e.target.value })}
          placeholder="Screen title"
        />
      </div>
      <div className="field">
        <label>Description (Markdown)</label>
        <textarea
          rows={6}
          value={screen.description || ''}
          onChange={e => onUpdate({ description: e.target.value })}
          placeholder={'## Step title\n\nExplain what to do here...'}
        />
      </div>
      {(screen.description || '').trim() && (
        <>
          <div className="field">
            <label>Description Position</label>
            <div className="position-row">
              {POSITIONS.map(pos => (
                <button
                  key={pos}
                  className={['pos-btn', (screen.descriptionPosition || 'bottom') === pos ? 'active' : ''].join(' ')}
                  onClick={() => onUpdate({ descriptionPosition: pos })}
                >{pos}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>CSS Class</label>
            <input
              value={screen.descriptionClassName || ''}
              onChange={e => onUpdate({ descriptionClassName: e.target.value })}
              placeholder="Optional custom class"
            />
          </div>
        </>
      )}
    </div>
  )
}
