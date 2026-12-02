# KarmaCircle Knowledge Base

How [KarmaCircle](https://github.com/karmacircleCommunity/KarmaCircle) works, in plain words with interactive diagrams.
Each page also has a "For developers" box with exact routes, tables and file names, and AI tools can read everything as plain text.

Live at https://knowledgebase.karmacircle.org.

## Run it locally

You need Node.js 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

The site opens at http://localhost:3000.

## Build

```bash
npm run build
```

The build also serves `llms.txt`, `llms-full.txt` and a Markdown copy of each page (add `.md` to its address) for AI tools.

## Stack

- [Next.js](https://nextjs.org) with [Fumadocs](https://fumadocs.dev) for the docs layout, search and sidebar.
- [React Flow](https://reactflow.dev) with [dagre](https://github.com/dagrejs/dagre) for the interactive diagrams (`components/flow.tsx`) and the home page map (`components/topic-map.tsx`).
- Brand colours and fonts in `app/global.css`, light by default with a dark toggle.
- Deployed on Vercel from the `main` branch.

## Contributing

Read [AGENTS.md](./AGENTS.md) before writing a page.
It holds the writing rules, the page template and what must never be published here.
