# Submitting this plugin to awesome-dsh-plugin

The repository is live: **https://github.com/1363641973-creator/dsh-mcp-console**

## What is already done

| Requirement | State |
|---|---|
| Public repository | ✅ `1363641973-creator/dsh-mcp-console`, pushed to `main` |
| `dsh.bundle` in `package.json` | ✅ `dsh.bundle.patch` → `cordis.patch.yml` |
| `cordis.patch.yml` next to it | ✅ inserts the `mcp-console` row |
| Real, working code | ✅ installed and running in a Desktop profile |
| No build step | ✅ plain ES modules, so `dsh plugin add` needs no build approval |
| `@deepseek-ai/*` as peer dependencies | ✅ none: the bundle has no dependencies |
| Raster icon on GitHub hosting | ✅ `assets/icon-180.png` (180×180 PNG, transparent) |
| `dsh-plugin` topic | ✅ set on the repository |
| Entry file | ✅ [`1363641973-creator__dsh-mcp-console.yml`](1363641973-creator__dsh-mcp-console.yml) |
| Local pre-check | ✅ `node scripts/check-entry.mjs submission/1363641973-creator__dsh-mcp-console.yml` |

## What is left

1. **Wait until the repository is one day old.** It was created on 2026-11-28, and CI enforces
   the bar. Nothing is held against a resubmission, so filing a day later costs nothing.
2. **Open one PR** against `awesome-dsh-plugin` that adds exactly one file:

   ```
   data/plugins/1363641973-creator__dsh-mcp-console.yml
   ```

   The content is the entry file in this directory, verbatim. Do not edit either README there —
   they are generated from `data/plugins/*.yml`.

## Optional, before filing

- **Screenshots** (1–8 PNG/JPEG/WebP): drop them in `assets/`, then add a `screenshots.json`
  next to `package.json` listing their paths:

  ```json
  ["assets/screenshot-1.png", "assets/screenshot-2.png"]
  ```

  Without it the storefront extracts images from the repository README.
- **npm**: nothing in the listing depends on it. If you publish, the published package's
  `repository` field must point back at this repository, and drop `"private": true` first.

## What the gate checks, in order

1. At most 3 entries per PR.
2. `dsh.bundle` fetched from the repo's `package.json` — declaring only `dsh.client` fails.
3. Repository age ≥ 1 day.
4. `awesome-lint` and the site build: locale parity, separators, dates, screenshots.

A red X on `READMEs match data/plugins` is usually a stale snapshot from a later merge; the
maintainer regenerates it. `awesome-lint` and the stale-fork guard are ours to fix.

## What a human reads

The description is treated as a claim and checked against the code. Ours says: sidebar page and
Plugins tab, live status, add, enable, disable, restart, probe, remove — each of those exists in
[`client.js`](../client.js). Keep it that way if the line is edited; do not add numbers or
features that are not there.

`category: tools` is the closest fit. Maintainers re-file categories freely, so a near miss is
not a rejection.