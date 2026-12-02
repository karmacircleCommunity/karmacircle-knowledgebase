# Writing for the KarmaCircle knowledge base

This repository is the public knowledge base at https://knowledgebase.karmacircle.org.
It explains how KarmaCircle works, for people (diagrams, plain language) and for AI tools (precise names, routes, tables and files).
The source of truth is always the code in https://github.com/karmacircleCommunity/KarmaCircle.
When a page and the code disagree, the code wins and the page must be fixed.
The developer docs in the app repo (`docs/specs/` and `apps/api/docs/specs/`) link back here, and their `AGENTS.md` asks every change to update the matching page here.

## Stack

- Next.js with Fumadocs. Pages are MDX in `content/docs/<area>/`, and each folder's `meta.json` sets its title, icon and page order.
- Superseded, 2026-12-02: the first version used Astro with Starlight and Mermaid diagrams. Tamal found it too technical and too dark, so it was rebuilt on Fumadocs with short plain-language pages and React Flow diagrams.
- Diagrams use the `<Flow>` component (`components/flow.tsx`): give it `steps` (`id`, `label`, optional `note`, `kind`, `href`) and `links` (`from`, `to`, optional `label`). It lays out the boxes, lines and line labels itself, giving each label its own space, top to bottom by default, which fits phones best. Keep labels to two or three words. Keep a diagram to about eight boxes.
- `kind` picks the icon and tint: `person`, `org`, `event`, `money`, `email`, `system`, `data`, `time`, `done`, `web`.
- Fumadocs components available in every page: `Steps`/`Step`, `Accordions`/`Accordion`, `Cards`/`Card`, `Callout`, `Tabs`.
- AI copies: `/llms.txt`, `/llms-full.txt`, and `<page>.md` for any page (`app/llms*`).
- `npm run dev` serves the site locally; `npm run build` and `npm run lint` must pass before a commit.

## Writing rules

- Write for someone who has never seen the code. Short sentences, everyday words, no jargon on the main part of the page.
- Keep pages short: what it is in one or two sentences, one diagram, a few steps, and a "Good to know" list.
- Exact technical names (routes, tables, files, limits) go only in the "For developers" accordion at the end of the page.
- Put each full sentence on its own line.
- Never use the em dash character. Use a plain hyphen.
- Describe what the code does today. Do not describe plans as if they were built.
- Link source files to GitHub as `https://github.com/karmacircleCommunity/KarmaCircle/blob/main/<path>`. Link files, not line numbers, because line numbers drift.

## Every module states its data

Tamal's rule, 2026-12-02: the index page of every area (Accounts, Organizations, Events, Payments, Web app, Platform) has a "Your data" section with four parts, in this order:

1. **What we collect**: a table of every piece of data the code stores, in plain words, with when it is collected and whether it is required.
2. **Why**: what each piece is for.
   If a piece has no purpose, it should be removed from the code, not documented.
3. **What we do with it**: who can see it, which outside service receives it, and how long it is kept.
4. **How it moves**: one `<Flow>` from the person to the database to whoever sees it.

`platform/your-data.mdx` collects every outside service and every retention rule in one place.
When a change adds, removes or starts sharing a piece of data, update the area's "Your data" section and that page in the same change.
Check the tables against the `*.model.ts` files, not against older pages.

## What must never appear here

This site and its repository are public.

- No open security weaknesses, exploit paths, bug reports or audit findings. Describe how a feature works, not how it can be broken. Security details belong in the private audit notes until they are fixed.
- No operational status that reveals weaknesses, such as which safeguards, backups or alerts are missing.
- No secrets, keys, tokens, connection strings, environment variable values, internal hostnames or dashboard links. Environment variable names are fine.
- No real people's names, emails or phone numbers. Use made-up examples like `asha@example.org`.

## Page template

```mdx
---
title: Short page name
description: One sentence saying what the page covers.
---

One or two sentences: what this is, in plain words.

## How it works

<Flow
  caption="One line saying what the picture shows."
  steps={[
    { id: 'a', label: 'Something happens', kind: 'person' },
    { id: 'b', label: 'What follows', note: 'A short detail', kind: 'system' },
  ]}
  links={[{ from: 'a', to: 'b' }]}
/>

<Steps>
<Step>
**First step** in plain words.
</Step>
</Steps>

## Good to know

- The rules and limits a reader needs, in plain words.

## Your data

(Area index pages only.)

### What we collect

| Data | When | Required |
| --- | --- | --- |
| Something | At sign-up | Yes |

### Why

- **Something**: what it is used for.

### What we do with it

- Who can see it, which outside service gets it, how long it is kept.

### How it moves

<Flow caption="..." steps={[...]} links={[...]} />

<Accordions>
<Accordion title="For developers">

- Routes, tables, limits and other exact names.

| Piece | Where |
| --- | --- |
| Screen | link to the file on GitHub |

</Accordion>
</Accordions>
```
