import React from 'react'
import { Hotspot, Screen } from '../types'

const PRESET_COLORS = ['#7c6af7', '#e05252', '#4caf80', '#f0a030', '#3a9fe0', '#e056a0']
const DEFAULT_COLOR = '#7c6af7'

interface Props {
  hotspot: Hotspot
  allScreens: Screen[]
  currentScreenId: string
  onChange: (updates: Partial<Hotspot>) => void
  onDelete: () => void
}

export default function HotspotEditor({ hotspot, allScreens, currentScreenId, onChange, onDelete }: Props) {
  const otherScreens = allScreens.filter(s => s.id !== currentScreenId)
  const activeColor = hotspot.color || DEFAULT_COLOR

  return (
    <div className="hotspot-editor">
      <div className="panel-header">
        <span>Hotspot</span>
        <button className="btn-danger-sm" onClick={onDelete}>Delete</button>
      </div>
      <div className="field">
        <label>Label</label>
        <input
          value={hotspot.label}
          onChange={e => onChange({ label: e.target.value })}
          placeholder="Click here"
        />
      </div>
      <div className="field">
        <label>Description</label>
        <textarea
          value={hotspot.description}
          onChange={e => onChange({ description: e.target.value })}
          placeholder="Optional description..."
          rows={3}
        />
      </div>
      <div className="field">
        <label>Navigate to</label>
        <select
          value={hotspot.targetScreenId ?? ''}
          onChange={e => onChange({ targetScreenId: e.target.value || null })}
        >
          <option value="">End of demo</option>
          {otherScreens.map(s => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Color</label>
        <div className="color-row">
          {PRESET_COLORS.map(c => (
            <button
              key={c}
              className={['color-swatch', activeColor === c ? 'active' : ''].filter(Boolean).join(' ')}
              style={{ background: c }}
              onClick={() => onChange({ color: c })}
              title={c}
            />
          ))}
          <label className="color-custom" title="Custom color">
            <input
              type="color"
              value={activeColor}
              onChange={e => onChange({ color: e.target.value })}
            />
            <span
              className="color-swatch custom-swatch"
              style={{
                background: PRESET_COLORS.includes(activeColor) ? 'transparent' : activeColor,
                borderColor: PRESET_COLORS.includes(activeColor) ? 'var(--border)' : activeColor,
              }}
            >
              {PRESET_COLORS.includes(activeColor) && <span className="custom-icon">+</span>}
            </span>
          </label>
        </div>
      </div>
      <div className="field">
        <label>Shape</label>
        <div className="shape-row">
          <button
            className={['shape-btn', (!hotspot.shape || hotspot.shape === 'circle') ? 'active' : ''].join(' ')}
            onClick={() => onChange({ shape: 'circle', height: hotspot.width ?? 0.022 })}
          >Circle</button>
          <button
            className={['shape-btn', hotspot.shape === 'rect' ? 'active' : ''].join(' ')}
            onClick={() => onChange({ shape: 'rect' })}
          >Rectangle</button>
        </div>
      </div>
      <div className="field">
        <label>Width{(!hotspot.shape || hotspot.shape === 'circle') ? ' (diameter)' : ''}</label>
        <div className="size-row">
          <input
            type="range" min={0.003} max={0.15} step={0.001}
            value={hotspot.width ?? 0.022}
            onChange={e => {
              const val = Number(e.target.value)
              onChange((!hotspot.shape || hotspot.shape === 'circle') ? { width: val, height: val } : { width: val })
            }}
          />
          <span className="size-value">{((hotspot.width ?? 0.022) * 100).toFixed(1)}%</span>
        </div>
      </div>
      {hotspot.shape === 'rect' && (
        <div className="field">
          <label>Height</label>
          <div className="size-row">
            <input
              type="range" min={0.003} max={0.15} step={0.001}
              value={hotspot.height ?? 0.022}
              onChange={e => onChange({ height: Number(e.target.value) })}
            />
            <span className="size-value">{((hotspot.height ?? 0.022) * 100).toFixed(1)}%</span>
          </div>
        </div>
      )}
      <div className="field">
        <label>Ripple Scale</label>
        <div className="size-row">
          <input
            type="range" min={1.2} max={5} step={0.2}
            value={hotspot.rippleScale ?? 2.6}
            onChange={e => onChange({ rippleScale: Number(e.target.value) })}
          />
          <span className="size-value">{(hotspot.rippleScale ?? 2.6).toFixed(1)}×</span>
        </div>
      </div>
      <div className="field">
        <label>Position</label>
        <p className="field-hint">X: {(hotspot.x * 100).toFixed(1)}% &middot; Y: {(hotspot.y * 100).toFixed(1)}%</p>
        <p className="field-hint">Drag the pin on the canvas to reposition</p>
      </div>
    </div>
  )
}
