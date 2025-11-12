# SynthLabeler

Fast annotation tool with synthetic data augmentation and AI-powered assistance via **Dedalus Labs MCP**.

## Features

### Core Annotation
- **Canvas-based annotation** with zoom/pan controls
- **Bounding boxes** (press B) with 8-point handles
- **Polygons** (press P) with vertex editing (Z to add, X to delete, Enter to finish)
- **Multi-select** with Shift+Click
- **Class assignment** via 1-9 keyboard shortcuts
- **Undo/Redo** (Cmd/Ctrl + Z/Y)

### Synthetic Data Generation
- **100x augmentation** with rotation, brightness, flip, and background replacement
- **Automatic label propagation** to augmented images
- **Preview mode** to test augmentation parameters

### Export Formats
- **COCO JSON** (images, annotations with bbox/segmentation, categories)
- **YOLO TXT** (normalized coordinates, one file per image)
- **Complete ZIP** with images, labels, and augmented data
- **PDF Data Card** with statistics and class distribution

### MCP Integration (Dedalus Labs)

SynthLabeler uses **Dedalus Labs Model Context Protocol (MCP)** to provide AI-powered assistance through a single gateway:

#### Available MCP Tools

1. **Normalize Classes** - Standardizes and suggests canonical class names
2. **QA Review** - Checks annotation quality (size, overlap, consistency)
3. **Suggest Augmentation Recipe** - AI-recommended augmentation parameters based on your dataset

#### Security

- API key stored server-side in `DEDALUS_API_KEY` environment variable
- **Never exposed to browser/client code**
- Images downscaled to 512px before sending to API
- All MCP calls routed through secure serverless endpoint at `/api/assist`

#### Setup

1. **Get your API key** from [Dedalus Labs](https://dedaluslabs.ai)

2. **Set environment variable:**
   ```bash
   # Copy example env file
   cp .env.example .env
   
   # Edit .env and add your key
   DEDALUS_API_KEY=your_key_here
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Run locally:**
   ```bash
   # Start Vercel dev server (includes serverless API)
   npx vercel dev
   
   # Open browser
   open http://localhost:3000
   ```

5. **Deploy to Vercel:**
   ```bash
   # Deploy with environment variable
   npx vercel --prod
   
   # Set production env var
   npx vercel env add DEDALUS_API_KEY
   ```

#### MCP Call Log

The right panel includes an **MCP Log** tab showing:
- Tool name and task type
- Response time in milliseconds
- Success/error status
- Timestamp

Total call count and last call duration are visible in the header chips.

#### Fallback Behavior

If MCP is unavailable (API down, network error, missing key):
- Toast notification: "MCP unavailable: [error]"
- All local annotation tools continue working normally
- Export functions unaffected

## Quick Start (Local)

1. Open `index.html` in Chrome
2. Click "Add Images" or use embedded samples
3. Press B to draw bounding boxes, P for polygons
4. Press 1-9 to assign classes
5. Use MCP tools for AI assistance
6. Click "Augment 100x" to generate synthetic variants
7. Export with "Download ZIP"

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| V | Select/Move tool |
| B | Bounding Box tool |
| P | Polygon tool |
| Z | Add vertex (polygon mode) |
| X | Delete vertex (polygon mode) |
| Enter | Finish polygon |
| Esc | Cancel polygon |
| 1-9 | Assign class by index |
| Backspace | Delete selected |
| Shift+Click | Multi-select |
| Cmd/Ctrl+S | Export COCO |
| Cmd/Ctrl+Z | Undo |
| Cmd/Ctrl+Y | Redo |

## Tech Stack

- **Frontend:** Vanilla JavaScript, HTML5 Canvas
- **Backend:** Vercel Serverless Functions (TypeScript)
- **MCP Integration:** Dedalus Labs API
- **Dependencies:** JSZip, FileSaver.js, jsPDF (loaded via CDN)
- **Storage:** localStorage (auto-save every 5s)

## File Structure

```
SynthLabeler/
├── index.html          # Single-file web app
├── api/
│   └── assist.ts       # Serverless MCP proxy
├── .env                # API keys (gitignored)
├── .env.example        # Template for env vars
├── .gitignore          # Excludes .env, node_modules
├── package.json        # Deployment config
├── vercel.json         # Vercel routing (optional)
└── README.md           # This file
```

## License

MIT License - Feel free to use in your projects.

## Security Best Practices

- ✅ API key in environment variable
- ✅ .env file gitignored
- ✅ CORS configured for localhost dev
- ✅ Image downscaling before API calls
- ✅ No sensitive data in client code

## Demo Script (60 seconds)

1. Open SynthLabeler → sample images loaded
2. Press B, draw box; press P, add polygon (Z/X/Enter)
3. Press 2 to switch class → see color update
4. Click "Normalize Classes (MCP)" → AI standardizes names
5. Click "QA Review (MCP)" → AI checks quality
6. Click "Suggest Recipe (MCP)" → AI recommends augmentation params
7. Click "Augment 100x" → generates variants
8. Click "Download ZIP" → exports complete dataset
9. Check MCP Log tab → see call history

---

Built for the Dedalus Labs hackathon - demonstrating secure MCP integration for AI-assisted annotation workflows.