import { DemoFile } from '../types'

const PLAYER_BUNDLE_URL = '/vendor/spotlane-player-standalone.js'

// Escapes </script> so an image/description containing that literal string
// can't break out of the inline JSON <script> block.
function escapeForInlineScript(json: string): string {
  return json.replace(/<\/script/gi, '<\\/script')
}

function buildHtml(demo: DemoFile, playerBundleJs: string): string {
  const title = demo.meta.title || 'Spotlane demo'
  const demoJson = escapeForInlineScript(JSON.stringify(demo))

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.replace(/</g, '&lt;')}</title>
<style>
  html, body, #spotlane-root { height: 100%; margin: 0; }
  body { background: #14141a; }
</style>
</head>
<body>
<div id="spotlane-root"></div>
<script>
${playerBundleJs}
</script>
<script>
  var __SPOTLANE_DEMO__ = ${demoJson};
  window.SpotlanePlayer.render('#spotlane-root', __SPOTLANE_DEMO__);
</script>
</body>
</html>
`
}

// Produces a single, fully offline .html file: the player (React + ReactDOM +
// DemoPlayer + CSS) and the demo data are both inlined as classic <script> blocks,
// so double-clicking the file opens a working demo in any browser on Mac or
// Windows — no install, no dev tooling, no separate .json file to distribute.
export async function exportStandaloneHtml(demo: DemoFile): Promise<void> {
  const res = await fetch(PLAYER_BUNDLE_URL)
  if (!res.ok) throw new Error(`Could not load player bundle (${res.status}) — run "npm install" and "npm run dev"/"build" again`)
  const playerBundleJs = await res.text()

  const html = buildHtml({ ...demo, meta: { ...demo.meta, updatedAt: Date.now() } }, playerBundleJs)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${demo.meta.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'demo'}.html`
  a.click()
  URL.revokeObjectURL(url)
}
