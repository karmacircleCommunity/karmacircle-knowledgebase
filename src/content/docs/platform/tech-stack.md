---
title: Tech stack
description: The libraries and tools each part of KarmaCircle uses, with versions and what each one is for.
sidebar:
  order: 2
---

This page lists what the live code actually imports, one table per part.
Versions are the ranges in each `package.json` or `go.mod`, so the installed version can be a little newer.
Libraries that sit in a manifest but are not imported by the code are left out.

## Web app (`apps/web`)

| Library | Version | Used for |
| --- | --- | --- |
| React and React DOM | ^19.2.8 | The user interface |
| Vite | ^8.2.6 | Dev server and production build |
| TypeScript | ^6.0.3 | Types for all web code |
| react-router-dom | ^7.18.2 | Pages and routes |
| Tailwind CSS (`@tailwindcss/vite`) | ^4.3.3 | Styling |
| Redux Toolkit, react-redux | ^2.1.0, ^9.1.0 | Signed-in user state |
| redux-persist | ^6.0.0 | Keeping that state across reloads |
| zustand | ^5.0.15 | A small loading flag for sign-in |
| swr | ^2.5.1 | Fetching and caching API data |
| axios | ^1.7.7 | Calls to the API |
| react-toastify | ^11.1.0 | Toast messages |
| react-helmet-async | ^3.0.0 | Page titles and meta tags |
| react-icons | ^5.7.0 | Icons |
| react-spinners | ^0.17.0 | Loading spinners |
| gsap, @gsap/react | ^3.15.0, ^2.1.2 | Animation |
| lenis | ^1.3.26 | Smooth scrolling |
| dayjs | ^1.11.10 | Dates and times |
| clsx | ^2.1.1 | Joining class names |
| js-cookie | ^3.0.5 | Reading cookies |
| vite-plugin-svgr | ^5.2.0 | Importing SVG files as components |
| @vercel/blob | ^2.9.0 | Uploading event cover images |
| @vercel/analytics | ^2.0.1 | Page view analytics |
| @vercel/speed-insights | ^2.0.0 | Page speed measurements |
| Vitest | ^5.1.0 | Unit tests |
| Playwright | ^1.63.0 | Browser tests |
| ESLint, typescript-eslint | ^9.39.5, ^8.67.0 | Linting |

## API (`apps/api`)

| Library | Version | Used for |
| --- | --- | --- |
| Node.js | 22 in CI | Runtime (`engines` asks for 18 or newer) |
| Express | ^4.22.3 | HTTP server and routing |
| TypeScript | ^5.3.3 | Types for all API code |
| drizzle-orm | ^0.45.4 | Typed queries |
| drizzle-kit | ^0.31.11 | Generating and running migrations |
| pg | ^8.23.1 | PostgreSQL driver and connection pool |
| zod | ^4.6.6 | Validating requests and environment variables |
| passport, passport-google-oauth20 | ^0.6.0, ^2.0.0 | Google sign-in |
| jsonwebtoken | ^9.0.0 | The signed `Token` cookie |
| bcryptjs | ^2.4.3 | Hashing passwords |
| helmet | ^7.1.0 | Security headers |
| cors | ^2.8.5 | Allowed browser origins |
| compression | ^1.8.2 | Compressing responses |
| cookie-parser | ^1.4.6 | Reading cookies |
| express-rate-limit | ^7.1.5 | Rate limits |
| pino, pino-http | ^8.17.2, ^9.0.0 | Logging |
| resend | ^4.8.0 | Password reset email |
| razorpay | ^2.8.3 | Creating and verifying payment orders |
| @vercel/blob | ^2.9.0 | Handing out upload tokens for images |
| swagger-jsdoc, swagger-ui-express, swagger-ui-dist | ^6.2.8, ^5.0.0, ^5.32.14 | The interactive docs at `/docs` |
| Jest, ts-jest, supertest | ^29.7.0, ^29.1.1, ^7.1.3 | API tests |
| tsx | ^4.7.0 | Running TypeScript for dev and scripts |
| ESLint | ^8.50.0 | Linting |

## Worker (`apps/worker`)

| Piece | Version | Used for |
| --- | --- | --- |
| Go | 1.26.11 (`go.mod`) | Language |
| pgx v5 (`pgxpool`) | v5.13.0 | PostgreSQL driver and pool |
| `net/http` | standard library | The `/wake` and `/healthz` endpoints, and calls to Resend |
| `log/slog` | standard library | Logging |
| Docker, distroless static image | n/a | Packaging the worker |

## Database

| Piece | Version | Used for |
| --- | --- | --- |
| PostgreSQL | 17 | The only data store |
| Neon | hosted | Runs PostgreSQL for dev and production |
| `postgres:17` image | 17 | Local and CI databases |

## Tooling and CI

| Tool | Version | Used for |
| --- | --- | --- |
| pnpm | 11.22.0 | Package manager for the whole repository |
| Turborepo | ^2.10.11 | Running lint, type-check, build and test across apps with caching |
| GitHub Actions | n/a | CI and deploys |
| Vercel CLI | 65.9.0 | Prebuilt deploys from CI |
| husky | ^9.1.7 | Git hooks |
| lint-staged | ^17.3.0 | Lint and format staged files |
| commitlint | ^21.2.1 | Conventional Commit messages |
| Prettier | ^3 | Formatting |

## Where it lives

| Piece | Where |
| --- | --- |
| Web manifest | [`apps/web/package.json`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/package.json) |
| API manifest | [`apps/api/package.json`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/package.json) |
| Worker module | [`apps/worker/go.mod`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/go.mod) |
| Root manifest | [`package.json`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/package.json) |
| Turborepo tasks | [`turbo.json`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/turbo.json) |

## Related

- [Architecture](/platform/architecture/)
- [Monorepo layout](/platform/monorepo-layout/)
- [Deployment](/platform/deployment/)
