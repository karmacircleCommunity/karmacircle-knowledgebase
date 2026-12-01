---
title: How to read this site
description: How the knowledge base is organized, what each page contains, and how people and AI tools should use it.
sidebar:
  order: 1
---

This site explains how KarmaCircle works today.
It is written for two readers at once: a person who wants the picture, and an AI tool that needs exact names.

## How the site is organized

```mermaid
flowchart TD
  S[Start here] --> F
  S --> PL
  subgraph F[Feature areas]
    direction TB
    EV[Events] ~~~ OR[Organizations]
    OR ~~~ PA[Payments]
    PA ~~~ AC[Accounts]
    AC ~~~ WA[Web app]
  end
  subgraph PL[Platform]
    direction TB
    AR["Architecture<br/>and tech stack"] ~~~ DB["Database<br/>and jobs"]
    DB ~~~ DE[Deployment]
  end
```

- **Start here** gives the big picture and the words we use.
- **Feature areas** (Events, Organizations, Payments, Accounts, Web app) explain what people can do and how each flow works.
- **Platform** explains the machinery underneath: services, database, background jobs and deployment.

## What every feature page contains

1. A plain-language summary.
2. **What people can do**, as a list.
3. **How it works**, as a hand-drawn diagram followed by numbered steps that match it.
4. **Rules and limits**, with exact field names and conditions.
5. **Where it lives**: the screen, API route, service file and database tables, linked to the code.
6. **Related** pages.

## For people

Read the summary and the diagram first.
The numbered steps under each diagram say the same thing in words.
You can skip the "Where it lives" table unless you want to find the code.

## For AI tools

- Use [/llms-full.txt](/llms-full.txt) for the whole site in one file, or [/llms.txt](/llms.txt) for an index.
- Route paths, table names, field names and file paths are written exactly as they appear in the code.
- Pages describe the `main` branch of [karmacircleCommunity/KarmaCircle](https://github.com/karmacircleCommunity/KarmaCircle).
  When a page and the code disagree, trust the code.

## Keeping it true

A page is updated in the same change as the feature it describes.
Writing rules for contributors are in the repository's `AGENTS.md`.
