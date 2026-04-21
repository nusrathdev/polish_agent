# Polish Agent Chrome Extension

Local, privacy-first grammar correction and rewrite helper for editable text fields in Chrome.

## What It Does

- Adds a Chrome context-menu action: **Rewrite with Ollama**
- Rewrites selected text in inputs, textareas, and contenteditable fields
- Includes a popup UI for quick grammar correction
- Uses a local LLM endpoint (no cloud dependency required)

## Project Files

- `manifest.json`: Chrome Extension (Manifest V3) config
- `background.js`: Context menu + rewrite flow orchestration
- `content.js`: Reads/replaces selected text in active page fields
- `popup.html` + `popup.js`: Popup-based grammar correction UI
- `proxy.js`: Local Node proxy from `http://localhost:3000/api/generate` to Ollama at `http://localhost:11434/api/generate`
- `start_ollama.sh` / `start_ollama.bat`: Helper scripts to run Ollama with extension-friendly CORS
- `SETUP.md`: Additional setup notes for teammates

## Current Runtime Flow

Current extension code in `background.js` and `popup.js` sends requests to:

- `http://localhost:3000/api/generate`

That means `proxy.js` must be running, unless you modify extension code to call Ollama directly.

## Requirements

- Google Chrome
- Node.js (for `proxy.js`)
- Ollama installed and running
- Model expected by current code:
  - `ifioravanti/mistral-grammar-checker:latest`

## Quick Start (Windows)

1. Load extension in Chrome:
   - Open `chrome://extensions/`
   - Enable **Developer mode**
   - Click **Load unpacked** and select this folder
2. Start Ollama using `start_ollama.bat`
3. Install proxy dependencies (once):
   - `npm init -y`
   - `npm install express cors`
4. Start proxy:
   - `node proxy.js`
5. Test:
   - Open any page with an editable field
   - Select text, right-click, choose **Rewrite with Ollama**

## Quick Start (macOS/Linux)

1. Load extension in Chrome (`chrome://extensions/`, Developer mode, Load unpacked)
2. Start Ollama:
   - `chmod +x start_ollama.sh`
   - `./start_ollama.sh`
3. Install proxy dependencies (once):
   - `npm init -y`
   - `npm install express cors`
4. Start proxy:
   - `node proxy.js`

## Important Notes

- `start_ollama.*` scripts use port `1337` for Ollama.
- `proxy.js` forwards to Ollama on port `11434`.
- Extension code currently calls proxy on port `3000`.

If you run into connection errors, verify all three layers are aligned:

1. Extension target URL (`background.js` / `popup.js`)
2. Proxy target (`proxy.js`)
3. Ollama host/port (`start_ollama.*` env settings)

## Troubleshooting

- No rewrite result:
  - Check Chrome extension background logs in `chrome://extensions/` (Inspect views)
- `fetch` errors from popup/context menu:
  - Ensure `node proxy.js` is running on port `3000`
- Ollama API errors:
  - Confirm Ollama process is running
  - Confirm the model exists: `ollama list`
  - Pull model if needed: `ollama pull ifioravanti/mistral-grammar-checker:latest`
- CORS issues:
  - Start Ollama via provided scripts so `OLLAMA_ORIGINS` is set

## Development Notes

- Main browser API permissions are in `manifest.json`.
- Content script is injected on `http`, `https`, and `file` URLs.
- The rewrite response parser expects line-delimited JSON stream chunks with a `response` field.

## License

No license file is currently included in this repository.
