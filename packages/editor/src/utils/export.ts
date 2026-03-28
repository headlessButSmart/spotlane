import { DemoFile } from '../types'

export function exportDemo(demo: DemoFile): void {
  const json = JSON.stringify(demo, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${demo.meta.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'demo'}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importDemo(file: File): Promise<DemoFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      try {
        const parsed = JSON.parse(e.target!.result as string) as DemoFile
        if (parsed.version !== '1.0' || !Array.isArray(parsed.screens)) throw new Error('Invalid format')
        resolve(parsed)
      } catch {
        reject(new Error('Invalid Spotlane JSON file'))
      }
    }
    reader.onerror = reject
    reader.readAsText(file)
  })
}
