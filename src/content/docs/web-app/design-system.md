---
title: Design system
description: A summary of KarmaCircle's colours, type, spacing, radii, shared components and the order of design rules.
sidebar:
  order: 5
---

KarmaCircle's web app is styled with Tailwind CSS v4 and a small set of design tokens.
The full, rendered system lives at [brand.karmacircle.org](https://brand.karmacircle.org).
The app's own `/brand` route redirects there.

## What people can do

- Get the same look and feel on every page.
- Use shared components instead of rebuilding buttons, dropdowns and skeletons.

## How it works

All tokens are declared once, in the `@theme` block of [`styles/index.css`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/styles/index.css).
There is no Tailwind config file.
Changing a token there changes the whole app.

### Rule order

When you need a value, use the first of these that fits.

```mermaid
flowchart TD
    A["Shared component"] --> B["Pattern"]
    B --> C["Token"]
    C --> D["Tailwind default"]
    D --> E["Arbitrary value"]
```

1. A shared component that already does the job.
2. A documented pattern, such as an eyebrow, section header or card.
3. A design token.
4. A Tailwind default-scale class that matches exactly.
5. An arbitrary value, last, and never twice for the same value.

### Colour

| Token | Value | Role |
| --- | --- | --- |
| `brand` | `#a8623e` | The one accent, a muted clay. Primary buttons, active states, focus. |
| `brand-hover` | `#8f5236` | Hover and pressed state of the accent. |
| `brand-secondary` | `#382c24` | Warm near-black for headings and the base of shadows. |
| `surface` | `#fffcf7` | The page background. |
| `surface-warm` | `#faf4ec` | Banded sections. |
| `surface-muted`, `surface-hover` | `#f5f7f7`, `#f5f7fd` | Inputs and panels. |
| `surface-dark` | `#0e0906` | Footer and the dark panel of split layouts. |
| `ink` | `#212529` | Body text. |
| `heading` | `#28183b` | Some headings and outline button borders. |
| `border-subtle`, `border-muted`, `input-border` | `#f0efef`, `#e0e0e0`, `#ced4da` | Borders. |
| `success`, `error`, `warning`, `info` | `#2e6b4a`, `#a8402f`, `#8a5a12`, `#3a6a8a` | Status colours, also used for toasts. |

Tints use Tailwind's opacity modifier on a token, for example `bg-brand/10` or `text-ink/70`.
Text on light surfaces stays at `text-ink/65` or stronger.

### Type

- **Outfit** for headings, navigation, buttons, labels and anything that is not a paragraph.
- **Poppins** for body copy and helper text.
- Both load from Google Fonts with `display=swap`.
- Size tokens: `text-caption` 10px, `text-body` 15px, `text-body-lg` 17px, alongside Tailwind's default sizes.

### Spacing and layout

- Spacing is Tailwind's 4px grid.
- The page shell is `mx-auto max-w-6xl px-9 sm:px-10 lg:px-12`, which caps width on very large screens.
- Mobile side padding is `px-9`, which is 36px.

### Radii

| Token or class | Size | Used for |
| --- | --- | --- |
| `rounded-5px` | 5px | Small chips, navbar button |
| `rounded-10px` | 10px | Footer field, toasts |
| `rounded-15px` | 15px | Callout boxes |
| `rounded-lg` | 8px | Form inputs and primary buttons in forms |
| `rounded-xl` | 12px | Dropdown panels, outline buttons |
| `rounded-2xl` | 16px | Cards and modals |
| `rounded-full` | pill | Badges, avatars, eyebrows |

### Responsive rules

- Build mobile-first, then check wide screens.
  Every screen must work from about 320px up.
- Prefer the default `sm:` and `lg:` breakpoints.
  Custom variants `max-430px:` and `max-500px:` exist for two legacy cases.
- Left-align body text, forms and lists on mobile.
  Centre only short hero taglines.

### Shared components

| Component | Purpose |
| --- | --- |
| `Button` | Solid and outline buttons or links. It has no shape of its own, so each use passes padding, radius and type. |
| `Dropdown`, `Combobox`, `FilterDropdown`, `FilterMenu` | Select and filter controls. |
| `DirectoryToolbar` | Search and filters for the two directories. |
| `InfiniteScroll` | Loads the next page of a list. |
| `Skeleton`, `SkeletonCard`, `SkeletonText`, `SkeletonRows`, `SkeletonRegion` | Loading placeholders. |
| `Navbar`, `Footer` | Site chrome, drawn by each page. |
| `SplitPanelLayout` | The two-panel layout used by sign-in pages. |
| Setup components | Layout and fields for the profile setup wizards. |

Motion respects the browser's reduced-motion setting.
The full per-component specs are in the repository's `docs/specs/design-system/` folder.

## Rules and limits

- Never write the brand hex or a raw status colour in a component.
  Use the token.
- Never render `Button` without a `className` for its shape.
- The brand site holds a separate copy of the tokens.
  Nothing keeps the two in sync automatically.

## Where it lives

| Piece | Where |
| --- | --- |
| Tokens | [`apps/web/src/styles/index.css`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/styles/index.css) |
| Shared components | [`apps/web/src/components/`](https://github.com/karmacircleCommunity/KarmaCircle/tree/main/apps/web/src/components) |
| Full docs | [`docs/specs/design-system/`](https://github.com/karmacircleCommunity/KarmaCircle/tree/main/docs/specs/design-system) |
| Brand site | [brand.karmacircle.org](https://brand.karmacircle.org) |

## Related

- [Errors and loading](/web-app/errors-and-loading/)
- [Home page](/web-app/home-page/)
