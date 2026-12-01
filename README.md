# KarmaCircle Knowledge Base

How [KarmaCircle](https://github.com/karmacircleCommunity/KarmaCircle) works, from the screens people use down to the database.
It is written for people, with hand-drawn diagrams, and for AI tools, with exact routes, tables and file names.

Live at https://knowledgebase.karmacircle.org.

## Run it locally

You need Node.js 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

The site opens at http://localhost:4321.

## Build

```bash
npm run build
```

The static site is written to `dist/`.
The build also writes `llms.txt`, `llms-small.txt` and `llms-full.txt` for AI tools.

## Stack

- [Astro](https://astro.build) with [Starlight](https://starlight.astro.build).
- [Mermaid](https://mermaid.js.org) diagrams drawn in the browser in a hand-drawn style with the brand palette (`src/components/Head.astro`).
- [starlight-llms-txt](https://github.com/delucis/starlight-llms-txt) for the AI-readable copies.
- Deployed on Vercel.

## Contributing

Read [AGENTS.md](./AGENTS.md) before writing a page.
It holds the writing rules, the page template and what must never be published here.
