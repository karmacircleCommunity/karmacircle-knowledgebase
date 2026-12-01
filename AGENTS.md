# Writing for the KarmaCircle knowledge base

This repository is the public knowledge base at https://knowledgebase.karmacircle.org.
It explains how KarmaCircle works, for people (diagrams, plain language) and for AI tools (precise names, routes, tables and files).
The source of truth is always the code in https://github.com/karmacircleCommunity/KarmaCircle.
When a page and the code disagree, the code wins and the page must be fixed.

## Stack

- Astro with Starlight. Pages are Markdown or MDX in `src/content/docs/`.
- The sidebar is generated from each folder; set `sidebar.order` in frontmatter to order pages.
- Diagrams are Mermaid code blocks (```mermaid). `src/components/Head.astro` draws them in a hand-drawn style with the brand palette for light and dark, so write plain Mermaid with no styling or `%%{init}%%` lines.
  Diagrams shrink to fit the page column, so keep them narrow: prefer top-to-bottom (`flowchart TD`), at most about five boxes side by side, and split a big picture into several diagrams.
- `starlight-llms-txt` publishes `/llms.txt`, `/llms-small.txt` and `/llms-full.txt` for AI tools.
- `npm run dev` serves the site locally; `npm run build` must pass before a commit.

## Writing rules

- Plain language a non-engineer can follow, then the exact technical names for AI readers.
- Put each full sentence on its own line.
- Never use the em dash character. Use a plain hyphen.
- Describe what the code does today. Do not describe plans as if they were built. A feature that does not exist yet goes under a short "Not built yet" list.
- Link source files to GitHub as `https://github.com/karmacircleCommunity/KarmaCircle/blob/main/<path>`. Link files, not line numbers, because line numbers drift.

## What must never appear here

This site and its repository are public.

- No open security weaknesses, exploit paths, bug reports or audit findings. Describe how a feature works, not how it can be broken. Security details belong in the private audit notes until they are fixed.
- No operational status that reveals weaknesses, such as which safeguards, backups or alerts are missing.
- No secrets, keys, tokens, connection strings, environment variable values, internal hostnames or dashboard links. Environment variable names are fine.
- No real people's names, emails or phone numbers. Use made-up examples like `asha@example.org`.

## Page template

```md
---
title: Short page name
description: One sentence saying what the page covers.
sidebar:
  order: 1
---

One or two sentences: what this is, in plain words.

## What people can do

- Bullet list of user-facing capabilities.

## How it works

A Mermaid flowchart or sequence diagram, then numbered steps that match it.

## Rules and limits

Exact rules: required fields, limits, who is allowed, what happens on conflict.

## Where it lives

| Piece | Where |
| --- | --- |
| Screen | `apps/web/...` (link) |
| API route | `POST /events/create` |
| Service | `apps/api/src/modules/...` (link) |
| Tables | `events`, `event_registrations` |

## Related

- Links to related pages in this site.
```
