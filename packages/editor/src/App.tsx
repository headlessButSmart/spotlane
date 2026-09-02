import React, { useCallback, useRef, useState } from 'react'
import { v4 as uuid } from 'uuid'
import { DemoFile, EditorMode, Screen } from './types'
import ScreenList from './components/ScreenList'
import CanvasEditor from './components/CanvasEditor'
import HotspotEditor from './components/HotspotEditor'
import PreviewMode from './components/PreviewMode'
import ScreenEditor from './components/ScreenEditor'
import { exportDemo, importDemo } from './utils/export'
import { exportStandaloneHtml } from './utils/exportStandalone'

const createEmptyDemo = (): DemoFile => ({
  version: '1.0',
  meta: {
    title: 'Untitled Demo',
    description: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  startScreenId: '',
  screens: [],
})

export default function App() {
  const [demo, setDemo] = useState<DemoFile>(createEmptyDemo)
  const [selectedScreenId, setSelectedScreenId] = useState<string | null>(null)
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null)
  const [mode, setMode] = useState<EditorMode>('edit')
  const [editingTitle, setEditingTitle] = useState(false)
  const [urlInputOpen, setUrlInputOpen] = useState(false)
  const [urlInputValue, setUrlInputValue] = useState('')
  const [showHelp, setShowHelp] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const importInputRef = useRef<HTMLInputElement>(null)

  const selectedScreen = demo.screens.find(s => s.id === selectedScreenId) ?? null
  const selectedHotspot = selectedScreen?.hotspots.find(h => h.id === selectedHotspotId) ?? null

  const updateDemo = useCallback((updater: (d: DemoFile) => DemoFile) => {
    setDemo(prev => {
      const updated = updater(prev)
      return { ...updated, meta: { ...updated.meta, updatedAt: Date.now() } }
    })
  }, [])

  const handleAddScreens = useCallback((files: FileList) => {
    const readers: Promise<Screen>[] = Array.from(files).map(file =>
      new Promise(resolve => {
        const reader = new FileReader()
        reader.onload = e => {
          const id = uuid()
          resolve({ id, title: file.name.replace(/\.[^.]+$/, ''), image: e.target!.result as string, hotspots: [] })
        }
        reader.readAsDataURL(file)
      })
    )
    Promise.all(readers).then(newScreens => {
      updateDemo(d => {
        const screens = [...d.screens, ...newScreens]
        const startScreenId = d.startScreenId || screens[0]?.id || ''
        return { ...d, screens, startScreenId }
      })
      setSelectedScreenId(prev => prev ?? newScreens[0]?.id ?? null)
      setSelectedHotspotId(null)
    })
  }, [updateDemo])

  const handleAddScreenFromUrl = useCallback((url: string) => {
    const trimmed = url.trim()
    if (!trimmed) return
    const id = uuid()
    const title = trimmed.split('/').pop()?.split('?')[0] ?? 'Screen'
    const screen: Screen = { id, title, image: trimmed, hotspots: [] }
    updateDemo(d => {
      const screens = [...d.screens, screen]
      return { ...d, screens, startScreenId: d.startScreenId || screens[0].id }
    })
    setSelectedScreenId(prev => prev ?? id)
    setSelectedHotspotId(null)
    setUrlInputValue('')
    setUrlInputOpen(false)
  }, [updateDemo])

  const handleDeleteScreen = useCallback((screenId: string) => {
    updateDemo(d => {
      const screens = d.screens.filter(s => s.id !== screenId)
      const startScreenId = d.startScreenId === screenId ? (screens[0]?.id ?? '') : d.startScreenId
      const cleaned = screens.map(s => ({
        ...s,
        hotspots: s.hotspots.map(h => h.targetScreenId === screenId ? { ...h, targetScreenId: null } : h),
      }))
      return { ...d, screens: cleaned, startScreenId }
    })
    setSelectedScreenId(prev => {
      if (prev !== screenId) return prev
      const remaining = demo.screens.filter(s => s.id !== screenId)
      return remaining[0]?.id ?? null
    })
    setSelectedHotspotId(null)
  }, [updateDemo, demo.screens])

  const handleReorderScreens = useCallback((newOrder: string[]) => {
    updateDemo(d => ({
      ...d,
      screens: newOrder.map(id => d.screens.find(s => s.id === id)!),
    }))
  }, [updateDemo])

  const handleUpdateHotspot = useCallback((screenId: string, hotspotId: string, updates: Partial<import('./types').Hotspot>) => {
    updateDemo(d => ({
      ...d,
      screens: d.screens.map(s =>
        s.id !== screenId ? s : {
          ...s,
          hotspots: s.hotspots.map(h => h.id !== hotspotId ? h : { ...h, ...updates }),
        }
      ),
    }))
  }, [updateDemo])

  const handleDeleteHotspot = useCallback((screenId: string, hotspotId: string) => {
    updateDemo(d => ({
      ...d,
      screens: d.screens.map(s =>
        s.id !== screenId ? s : { ...s, hotspots: s.hotspots.filter(h => h.id !== hotspotId) }
      ),
    }))
    setSelectedHotspotId(null)
  }, [updateDemo])

  const [exportingStandalone, setExportingStandalone] = useState(false)

  const handleExport = () => {
    const updated = { ...demo, meta: { ...demo.meta, updatedAt: Date.now() } }
    exportDemo(updated)
  }

  const handleExportStandalone = async () => {
    setExportingStandalone(true)
    try {
      await exportStandaloneHtml(demo)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not export standalone HTML')
    } finally {
      setExportingStandalone(false)
    }
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    importDemo(file).then(imported => {
      setDemo(imported)
      setSelectedScreenId(imported.startScreenId || imported.screens[0]?.id || null)
      setSelectedHotspotId(null)
    }).catch(() => alert('Invalid Spotlane JSON file'))
    e.target.value = ''
  }

  return (
    <div className="app">
      {/* Top bar */}
      <header className="topbar">
        <div className="topbar-left">
          <span className="logo">spotlane</span>
          {editingTitle ? (
            <input
              className="title-input"
              value={demo.meta.title}
              autoFocus
              onChange={e => updateDemo(d => ({ ...d, meta: { ...d.meta, title: e.target.value } }))}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={e => e.key === 'Enter' && setEditingTitle(false)}
            />
          ) : (
            <span className="demo-title" onClick={() => setEditingTitle(true)} title="Click to edit">{demo.meta.title}</span>
          )}
        </div>
        <div className="topbar-center">
          <div className="mode-toggle">
            <button className={mode === 'edit' ? 'active' : ''} onClick={() => setMode('edit')}>Edit</button>
            <button className={mode === 'preview' ? 'active' : ''} onClick={() => { setMode('preview'); setSelectedHotspotId(null) }}>Preview</button>
          </div>
        </div>
        <div className="topbar-right">
          <a className="btn-ghost" href="https://github.com/headlessButSmart/spotlane" target="_blank" rel="noopener noreferrer">GitHub</a>
          <button className="btn-ghost" onClick={() => setShowHelp(true)}>Help</button>
          <button className="btn-ghost" onClick={() => importInputRef.current?.click()}>Import</button>
          <input ref={importInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          <button className="btn-primary" onClick={handleExport} disabled={demo.screens.length === 0}>Export .json</button>
          <button
            className="btn-outline"
            onClick={handleExportStandalone}
            disabled={demo.screens.length === 0 || exportingStandalone}
            title="Download a single .html file that runs the demo offline — no code, no server, just double-click to open"
          >{exportingStandalone ? 'Exporting…' : 'Export standalone HTML'}</button>
        </div>
      </header>

      <div className="workspace">
        {/* Left sidebar */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <span>Screens</span>
            <div className="sidebar-header-actions">
              <button className="btn-icon-sm" onClick={() => fileInputRef.current?.click()} title="Upload image">&#8679;</button>
              <button className="btn-icon-sm" onClick={() => setUrlInputOpen(v => !v)} title="Add from URL">URL</button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }}
              onChange={e => e.target.files && handleAddScreens(e.target.files)} />
          </div>
          {urlInputOpen && (
            <form
              className="url-input-form"
              onSubmit={e => { e.preventDefault(); handleAddScreenFromUrl(urlInputValue) }}
            >
              <input
                autoFocus
                type="url"
                value={urlInputValue}
                onChange={e => setUrlInputValue(e.target.value)}
                placeholder="https://cdn.example.com/screen.png"
              />
              <div className="url-input-actions">
                <button type="submit" className="btn-primary" disabled={!urlInputValue.trim()}>Add</button>
                <button type="button" className="btn-ghost" onClick={() => { setUrlInputOpen(false); setUrlInputValue('') }}>Cancel</button>
              </div>
            </form>
          )}
          {demo.screens.length === 0 ? (
            <div className="empty-sidebar">
              <p>No screens yet</p>
              <button className="btn-outline" onClick={() => fileInputRef.current?.click()}>Upload screenshots</button>
              <button className="btn-ghost" onClick={() => setUrlInputOpen(true)}>Add from URL</button>
            </div>
          ) : (
            <ScreenList
              screens={demo.screens}
              selectedScreenId={selectedScreenId}
              startScreenId={demo.startScreenId}
              onSelect={id => { setSelectedScreenId(id); setSelectedHotspotId(null) }}
              onDelete={handleDeleteScreen}
              onReorder={handleReorderScreens}
              onSetStart={id => updateDemo(d => ({ ...d, startScreenId: id }))}
            />
          )}
        </aside>

        {/* Main canvas */}
        <main className="canvas-area">
          {!selectedScreen ? (
            <div className="empty-canvas">
              <div className="empty-canvas-inner">
                <span className="empty-icon">&#128444;</span>
                <h2>Start by adding screenshots</h2>
                <p>Upload files or add images from a CDN URL</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-primary large" onClick={() => fileInputRef.current?.click()}>Upload files</button>
                  <button className="btn-ghost large" onClick={() => setUrlInputOpen(true)}>Add URL</button>
                </div>
              </div>
            </div>
          ) : mode === 'edit' ? (
            <CanvasEditor
              screen={selectedScreen}
              allScreens={demo.screens}
              selectedHotspotId={selectedHotspotId}
              onSelectHotspot={setSelectedHotspotId}
              onAddHotspot={(x, y) => {
                const id = uuid()
                updateDemo(d => ({
                  ...d,
                  screens: d.screens.map(s => s.id !== selectedScreenId ? s : {
                    ...s,
                    hotspots: [...s.hotspots, { id, x, y, label: 'Click here', description: '', targetScreenId: null }],
                  }),
                }))
                setSelectedHotspotId(id)
              }}
              onMoveHotspot={(id, x, y) => handleUpdateHotspot(selectedScreen.id, id, { x, y })}
            />
          ) : (
            <PreviewMode
              demo={demo}
              initialScreenId={demo.startScreenId || demo.screens[0]?.id || ''}
            />
          )}
        </main>

        {/* Right panel — always visible in edit mode to prevent layout shift */}
        {mode === 'edit' && (
          <aside className="right-panel">
            {selectedHotspot && selectedScreen ? (
              <HotspotEditor
                hotspot={selectedHotspot}
                allScreens={demo.screens}
                currentScreenId={selectedScreen.id}
                onChange={updates => handleUpdateHotspot(selectedScreen.id, selectedHotspot.id, updates)}
                onDelete={() => handleDeleteHotspot(selectedScreen.id, selectedHotspot.id)}
              />
            ) : selectedScreen ? (
              <ScreenEditor
                screen={selectedScreen}
                onUpdate={updates => updateDemo(d => ({
                  ...d,
                  screens: d.screens.map(s => s.id !== selectedScreen.id ? s : { ...s, ...updates })
                }))}
              />
            ) : (
              <div className="panel-placeholder">
                <span className="panel-placeholder-icon">⊕</span>
                <p>Select a screen to configure it, or double-click the image to place a hotspot.</p>
              </div>
            )}
          </aside>
        )}
      </div>

      {showHelp && (
        <div className="help-overlay" onClick={() => setShowHelp(false)}>
          <div className="help-modal" onClick={e => e.stopPropagation()}>
            <div className="help-modal-header">
              <h2>How Spotlane works</h2>
              <button className="help-close" onClick={() => setShowHelp(false)}>&#10005;</button>
            </div>
            <div className="help-modal-body">
              <section className="help-section">
                <h3>&#9998; Editor — this tool</h3>
                <ol>
                  <li>Upload screenshots or add image URLs from a CDN / public host</li>
                  <li>Double-click anywhere on the image to place a <strong>hotspot</strong></li>
                  <li>Configure each hotspot: label, description, color, shape, and target screen</li>
                  <li>Use the <strong>Preview</strong> tab to test the full flow</li>
                  <li>Click <strong>Export .json</strong> to download your demo file for embedding, or <strong>Export standalone HTML</strong> to share a double-click-to-run file with non-developers</li>
                </ol>
              </section>
              <section className="help-section">
                <h3>&#128196; Standalone HTML — share with anyone, no code</h3>
                <p>Click <strong>Export standalone HTML</strong> to download a single self-contained <code>.html</code> file. It bundles the player and your demo data together, so it opens and runs the demo directly in a browser on Mac or Windows — no install, no hosting, no internet connection needed. Good for sending a demo to teammates, sales, or a prospect who isn't going to `npm install` anything.</p>
              </section>
              <section className="help-section">
                <h3>&#9654; Player — embed on your site</h3>
                <p>Host the exported <code>.json</code> file anywhere — your own CDN, S3, GitHub Pages, or any static host. Then import the React player component:</p>
                <pre className="help-code">{`npm install @spotlane/player`}</pre>
                <pre className="help-code">{`import { DemoPlayer } from '@spotlane/player'
import '@spotlane/player/dist/index.css'

// Fetch your hosted JSON and pass it as a prop
const [demo, setDemo] = useState(null)
useEffect(() => {
  fetch('https://your-host.com/my-demo.json')
    .then(r => r.json()).then(setDemo)
}, [])

return demo ? <DemoPlayer demo={demo} /> : null`}</pre>
              </section>
              <section className="help-section help-section--note">
                <p>&#9432; The <code>.json</code> file contains only your demo data. Images can be base64-embedded (uploaded files) or referenced by URL (CDN images) — keeping the file small.</p>
              </section>
              <div className="help-github">
                <a href="https://github.com/headlessButSmart/spotlane" target="_blank" rel="noopener noreferrer" className="btn-primary">
                  View on GitHub &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
