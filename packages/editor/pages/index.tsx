import dynamic from 'next/dynamic'

// Disable SSR — the editor is a fully client-side app (FileReader, drag-and-drop, canvas)
const App = dynamic(() => import('../src/App'), { ssr: false })

export default function IndexPage() {
  return <App />
}
