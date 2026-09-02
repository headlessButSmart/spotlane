import React from 'react'
import { createRoot } from 'react-dom/client'
import DemoPlayer from './DemoPlayer'
import { DemoFile } from './types'

// Bundled (not externalized) build of the player, meant to be inlined into a
// single offline-capable HTML file — see packages/editor/src/utils/exportStandalone.ts.
// Exposes a plain global instead of ES module exports so it can run as a classic
// <script> opened straight from disk (file://), where module scripts are blocked by CORS.
function render(container: Element | string, demo: DemoFile) {
  const el = typeof container === 'string' ? document.querySelector(container) : container
  if (!el) throw new Error('Spotlane: mount element not found')
  createRoot(el).render(React.createElement(DemoPlayer, { demo, height: '100vh' }))
}

;(window as unknown as { SpotlanePlayer: { render: typeof render } }).SpotlanePlayer = { render }
