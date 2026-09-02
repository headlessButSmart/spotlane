// Copies the player's self-contained standalone bundle into public/vendor/ so
// exportStandalone.ts can fetch it at runtime and inline it into a downloaded
// .html file. Runs automatically before `dev` and `build` (see package.json).
// If the player hasn't been built yet, builds it first — so this works whether
// packages/player was built beforehand or not, regardless of the calling order.
const { existsSync, mkdirSync, copyFileSync } = require('fs')
const { execSync } = require('child_process')
const path = require('path')

const playerDir = path.resolve(__dirname, '../../player')
const playerDist = path.join(playerDir, 'dist')
const src = path.join(playerDist, 'standalone.js')
const destDir = path.resolve(__dirname, '../public/vendor')
const dest = path.join(destDir, 'spotlane-player-standalone.js')

if (!existsSync(src)) {
  console.log('[sync-player-standalone] packages/player/dist/standalone.js missing — building @spotlane/player first...')
  execSync('npm run build:standalone --workspace=packages/player', {
    cwd: path.resolve(__dirname, '../../..'),
    stdio: 'inherit',
  })
}

mkdirSync(destDir, { recursive: true })
copyFileSync(src, dest)
console.log(`[sync-player-standalone] copied ${path.relative(process.cwd(), src)} -> ${path.relative(process.cwd(), dest)}`)
