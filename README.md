# Spotlane

**Open-source interactive demo creator.** Build clickable product demos from screenshots — no code required. Embed them anywhere with a lightweight React component.

> Live editor: [spotlane.dev](https://spotlane.dev) &nbsp;|&nbsp; GitHub: [headlessButSmart/spotlane](https://github.com/headlessButSmart/spotlane)

---

## What is Spotlane?

Spotlane is an open-source alternative to Supademo and Arcade. It lets you:

- **Create** interactive demos from screenshots using a web-based editor
- **Export** the demo as a plain `.json` file you can host anywhere
- **Embed** the demo on your own website using a tiny React component

No vendor lock-in. Your demo data lives in a standard JSON file that you own and host.

---

## Getting started

### 1. Create your demo (Editor)

Open the editor at [spotlane.dev](https://spotlane.dev) or run it locally (see [Running locally](#running-locally)).

1. **Add screens** — upload screenshots from your computer, or paste CDN/image URLs directly. Prefer URLs to keep your `.json` file small.
2. **Place hotspots** — double-click anywhere on the image to drop a hotspot. Drag it to reposition.
3. **Configure each hotspot** — set a label, optional description, target screen (or "End of demo"), color, shape, and size.
4. **Add screen descriptions** — optionally write markdown descriptions for each screen, positioned top / bottom / left / right.
5. **Preview** — switch to Preview mode to test the full click-through flow.
6. **Export** — click **Export .json** to download your demo file, or **Export standalone HTML** (see below) to get a file that runs the demo with no hosting and no code.

### 1.5. Sharing a demo with non-developers

`Export .json` is meant for embedding (step 3) — it needs the `@spotlane/player` component to render, so it's not something a teammate can just open.

For sharing a finished demo with people who don't write code — sales, support, a prospect — click **Export standalone HTML** instead. It downloads a single `.html` file with the player and your demo data both inlined. Anyone on Mac or Windows can double-click it and it opens straight in their browser: no install, no server, no internet connection required. Send it over email, Slack, or a shared drive like any other file.

### 2. Host your demo file

The exported `.json` file is self-contained. You can host it anywhere:

- Your own CDN or S3 bucket
- GitHub Pages / GitHub raw URL
- Vercel, Netlify, or any static host
- Your app's `/public` folder

If you used **image URLs** (rather than file uploads), the JSON is tiny — just hotspot coordinates and metadata.

### 3. Embed the player

Install the player package:

```bash
npm install @spotlane/player
```

Import and use in your React app:

```tsx
import { DemoPlayer } from '@spotlane/player'
import '@spotlane/player/dist/index.css'
import { useEffect, useState } from 'react'

export default function MyDemo() {
  const [demo, setDemo] = useState(null)

  useEffect(() => {
    fetch('https://your-host.com/my-demo.json')
      .then(r => r.json())
      .then(setDemo)
  }, [])

  if (!demo) return null
  return <DemoPlayer demo={demo} />
}
```

#### DemoPlayer props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `demo` | `DemoFile` | required | Parsed demo JSON object |
| `width` | `string \| number` | `'100%'` | Container width |
| `height` | `string \| number` | `'auto'` | Container height |
| `onComplete` | `() => void` | — | Called when user reaches the end |
| `className` | `string` | — | Extra CSS class on the root element |
| `style` | `CSSProperties` | — | Inline styles on the root element |

---

## Demo file format

The exported `.json` follows this structure:

```jsonc
{
  "version": "1.0",
  "meta": {
    "title": "My Product Demo",
    "description": "",
    "createdAt": 1700000000000,
    "updatedAt": 1700000000000
  },
  "startScreenId": "screen-uuid-1",
  "screens": [
    {
      "id": "screen-uuid-1",
      "title": "Dashboard",
      "image": "https://cdn.example.com/screen1.png",  // URL or base64 data URL
      "description": "## Welcome\nThis is the main dashboard.",  // Markdown
      "descriptionPosition": "bottom",  // "top" | "bottom" | "left" | "right"
      "descriptionClassName": "",       // optional CSS class for custom styling
      "hotspots": [
        {
          "id": "hotspot-uuid-1",
          "x": 0.42,                // fraction of image width (0–1)
          "y": 0.31,                // fraction of image height (0–1)
          "width": 0.022,           // fraction of image width (0–1)
          "height": 0.022,          // fraction of image height (0–1)
          "shape": "circle",        // "circle" | "rect"
          "label": "Click here",
          "description": "This opens the settings panel.",
          "targetScreenId": "screen-uuid-2",  // null = end of demo
          "color": "#7c6af7",
          "rippleScale": 2.6        // max scale of the ripple animation
        }
      ]
    }
  ]
}
```

**Key points:**
- `x`, `y`, `width`, `height` are all **fractions (0–1)** of the image dimensions — the demo looks correct at any display size.
- `image` can be a `https://` URL (recommended for small file size) or a `data:image/...` base64 string (embedded, self-contained).
- The file is plain JSON — you can generate or transform it programmatically.

---

## Running locally

This is an npm monorepo with two packages:

```
packages/
  editor/    — Next.js 14 web editor (spotlane.dev)
  player/    — React component library (@spotlane/player)
```

### Prerequisites

- Node.js 18+
- npm 9+

### Install dependencies

```bash
npm install
```

### Start the editor (dev server)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build the player library

```bash
npm run build:player
```

Output: `packages/player/dist/` — ESM, CJS, and TypeScript types.

### Build everything

```bash
npm run build
```

---

## Project structure

```
spotlane/
├── package.json                   # Workspace root
├── README.md
└── packages/
    ├── editor/                    # Next.js editor app
    │   ├── pages/
    │   │   ├── index.tsx          # Entry point
    │   │   └── _app.tsx
    │   ├── src/
    │   │   ├── App.tsx            # Main editor component
    │   │   ├── types.ts           # Shared TypeScript types
    │   │   ├── components/
    │   │   │   ├── CanvasEditor.tsx    # Image canvas + hotspot placement
    │   │   │   ├── HotspotEditor.tsx   # Hotspot config panel
    │   │   │   ├── ScreenEditor.tsx    # Screen config panel
    │   │   │   ├── ScreenList.tsx      # Left sidebar screen list
    │   │   │   └── PreviewMode.tsx     # Click-through preview
    │   │   └── utils/
    │   │       └── export.ts      # Export/import JSON helpers
    │   └── styles/
    │       └── globals.css
    └── player/                    # Embeddable React player
        ├── src/
        │   ├── DemoPlayer.tsx     # Main player component
        │   ├── DemoPlayer.css
        │   ├── types.ts
        │   └── index.ts           # Package exports
        └── webpack.config.js
```

---

## Contributing

Pull requests are welcome. For major changes, open an issue first to discuss what you'd like to change.

**GitHub:** [https://github.com/headlessButSmart/spotlane](https://github.com/headlessButSmart/spotlane)

---

## License

MIT
