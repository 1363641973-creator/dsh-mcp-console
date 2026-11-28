# Submitting this plugin to awesome-dsh-plugin

Everything the [contributing guide](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md) asks for, minus the parts that need your GitHub account.

## What is already done

| Requirement | State |
|---|---|
| `dsh.bundle` in `package.json` | ✅ `dsh.bundle.patch` → `cordis.patch.yml` |
| `cordis.patch.yml` next to it | ✅ inserts the `mcp-console` row |
| Real, working code | ✅ installed and running in a Desktop profile |
| No build step | ✅ plain ES modules, so `dsh plugin add` needs no build approval |
| `@deepseek-ai/*` as peer dependencies | ✅ none: the bundle has no dependencies |
| Raster icon on GitHub hosting | ✅ `assets/icon-180.png` (180×180 PNG, transparent) |
| Entry file | ✅ [`entry.yml`](entry.yml) — fill in the placeholders |
| Local pre-check | ✅ `node scripts/check-entry.mjs <entry file>` |

## What you still have to do

1. **Create the repository** and push this directory as its root (public).
   ```sh
   cd mcp-console
   git init -b main
   git add -A
   git commit -m "MCP console: manage MCP servers from a sidebar page and a Plugins tab"
   git remote add origin https://github.com/<owner>/<repo>.git
   git push -u origin main
   ```
2. **Add the `dsh-plugin` topic** to the repository (About → Topics).
3. **Wait one day** — the repo must be at least a day old; CI checks it.
4. **Fill in the entry**: replace `<owner>` and `<repo>` in [`entry.yml`](entry.yml), also in the `icon:` URL (and use your default branch if it is not `main`).
5. **Rename it to the slug the guide requires** — `data/plugins/<owner>__<repo>.yml` — and run the checker:
   ```sh
   node scripts/check-entry.mjs data/plugins/<owner>__<repo>.yml
   ```
6. **Open one PR** against `awesome-dsh-plugin` that adds that single file. Nothing else: the READMEs are generated, and editing them by hand is what the guide asks you not to do.

## Before you open it

- If you capture screenshots (1–8 PNG/JPEG/WebP), put them in `assets/` and declare them next to `package.json`:
  ```json
  ["assets/screenshot-1.png", "assets/screenshot-2.png"]
  ```
  in a file called `screenshots.json`. Without it the storefront extracts images from this README.
- Publishing to npm is optional and does not change listing. If you do, the published package's `repository` field must point back at this repository.
- A prebuilt tarball on a GitHub Release is optional too; without one, users install from source, which works here because there is nothing to build.

## What the gate checks, in order

1. At most 3 entries per PR.
2. `dsh.bundle` fetched from the repo's `package.json` — declaring only `dsh.client` fails.
3. Repository age ≥ 1 day.
4. `awesome-lint` and the site build: locale parity, separators, dates, screenshots.

A red X on `READMEs match data/plugins` is usually a stale snapshot from a later merge; the maintainer regenerates it. `awesome-lint` and the stale-fork guard are yours to fix.

## What a human reads

The description is treated as a claim and checked against the code. Ours says: sidebar page and Plugins tab, live status, add, enable, disable, restart, probe, remove — each of those exists in [`client.js`](../client.js). Keep it that way if you edit the line; do not add numbers or features that are not there.

`category: tools` is the closest fit. Maintainers re-file categories freely, so a near miss is not a rejection.