# MCP console

An MCP server console for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).

English | [中文](README.zh.md)

![The MCP console page: a search field above a list of MCP server cards](docs/preview.svg)

It opens in two places over one surface: a **hub icon in the left sidebar** that shows the console as a full page, and an **MCP tab on the Plugins page** that shows the same content inside the page's own scroll container. Both read and write through the same Host Remotes, so the two views never disagree.

## Install

```sh
# from the repository
dsh plugin add https://github.com/1363641973-creator/dsh-mcp-console

# or from a local checkout
dsh plugin add /absolute/path/to/mcp-console
```

Then reload the page. The package name is `@local/dsh-mcp-console` (a local convention — it does not need to be published to install from source), and it appears as **MCP console** under the Plugins page.

There is no build step and no dependency: the bundle is plain ES modules, so installation needs no build approval.

## Use

Select **MCP console** in the sidebar, or **Plugins → MCP**.

- **Live status** — each server shows connected (with the tool count), connecting, reconnecting (attempt and budget), waiting for credentials, disabled, gave up, or cleanup incomplete, next to its command or address. The Host pushes changes, so the list follows the manager without a refresh.
- **Add** — a local `stdio` command or a `streamable-http` address, or one of the directory presets that fills the form for you (filesystem, knowledge-graph memory, web fetch, sequential thinking, GitHub). Every field stays editable before you save.
- **Edit** — command, arguments, working directory, environment, headers, address. Fields the form does not expose (timeouts, reconnect policy) are carried over unchanged. Renaming moves the entry and drops the old key.
- **Enable / disable** — disabling unmounts the instance and keeps the entry in the list.
- **Restart / test** — restart rebuilds the instance with a fresh reconnect budget; test connects once without touching the running instance and reports the tool count and duration.
- **Remove** — two-step confirmation, then the entry is unset.

The search field filters both lists by name, title, description, and command.

## Where the changes go

Entries are written to the `config.servers` map of the `mcp-manager` row, so they behave exactly like hand-written configuration in the profile's `cordis.patch.yml`. The console never invents a second implementation: it calls the shipped `settings` and `mcpManager` Remotes.

Values accept `${credential:NAME}` templates. Keep secrets in the credentials store instead of writing them into an entry.

## Requirements

- A DSH Web or Desktop profile that mounts the `mcp-manager` row and the settings controller — both ship in `dsh-web-app`.
- `npx` (Node.js) for the directory presets that use it, `uv` for the one that runs `uvx`. Any preset can be edited to use another command.

## Limits

- **Global plane only** — instances mounted by an agent preset or a static `cordis.yml` row are not managed, so they do not appear here and cannot be edited here. A name collision with such an instance is refused at the write.
- **Plugin-registered servers are read-only** — they can be restarted and probed, not edited or removed.
- **Removal of an inherited entry restores the lower layer** rather than deleting it.
- **The directory commands are templates** — confirm the command exists on your machine before adding.
- **No OAuth flow** — a server that demands authorization surfaces as an ordinary connection failure.
- **The row must be mounted** — without `mcp-manager` the console reports itself unavailable instead of pretending to manage anything.

## Files

| File | Role |
|---|---|
| `client.js` | The whole browser half: dictionaries, directory presets, the page frame, the sidebar glyph, the Plugins tab, and the Remote calls. |
| `index.js` | Empty Host half; the contribution is browser-side. |
| `cordis.patch.yml` | Inserts the `mcp-console` row. |
| `locale/*.json` | Display title, description, and detail document for the plugin list. |
| `docs/` | The feature image shown on the plugin's page, and its localized detail documents. |
| `assets/icon-180.png` | Storefront tile for plugin markets. |
| `submission/` | The awesome-dsh-plugin entry template and the steps to file it. |
| `scripts/check-entry.mjs` | Local copy of the submission checks for that entry. |

## Development

Plain JavaScript, no bundler, no dependencies. Edit `client.js`, then reload the page.

```sh
node --check client.js                     # syntax
node --check index.js
node scripts/check-entry.mjs submission/entry.yml   # the market entry, once filled in
```

A local install is a link, so edits under this directory are what the Host serves — no reinstall. If the browser keeps the old module, switch the plugin off and on again in the Plugins page.

## License

MIT — see [LICENSE](LICENSE).