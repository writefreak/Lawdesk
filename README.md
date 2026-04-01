# LexDesk — Counsel's Private Toolkit

A clean, professional private tool dashboard for legal practice. All processing is done locally in the browser. No files are uploaded to any external server (except Clause Lookup which uses the Claude AI API).

## Tools Included

- **Background Remover** — Remove backgrounds from passport photos and ID images (local canvas method + optional remove.bg API)
- **PDF Editor** — Overlay official seal and signature onto PDF documents using `pdf-lib`
- **Clause Lookup** — AI-powered contract clause search with Nigerian legal context (requires Anthropic API key)
- **File Converter** — Convert Word (.docx) and text files to PDF via print dialog

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API Keys (Optional)

### Clause Lookup
Requires an Anthropic API key. Get one at [console.anthropic.com](https://console.anthropic.com).
Enter it in the Clause Lookup tool — it's stored in memory only and never persisted.

### Background Remover (remove.bg)
Optional. For more precise background removal, get a free API key at [remove.bg](https://www.remove.bg/api).
The local canvas method works without any key for solid-color backgrounds.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- pdf-lib (PDF stamping)
- mammoth (Word document parsing)
- Cormorant Garamond + DM Sans (typography)

## Privacy

All document processing happens in your browser. Nothing is uploaded anywhere.
The Clause Lookup tool sends your query text to the Anthropic API — no documents are sent.
