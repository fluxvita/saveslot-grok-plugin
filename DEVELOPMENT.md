# Developing the plugin

English · [简体中文](DEVELOPMENT.zh-CN.md)

How the plugin is put together, how to try a change, and the checks a pull request must pass. To install and use it, see the [README](README.md). How pull requests are made and reviewed is in [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md): Conventional Commit titles, `git commit -s` on every commit, no AI attribution, squash merges.

## What is in it

The repository is one plugin that loads in both places Grok Build runs, and in Grok Bot. The Grok Build editor (the Agents Window) and its marketplace, which also lists plugins for Grok Bot, read `.cursor-plugin/plugin.json`; the Grok Build terminal (`grok`) and xAI's plugin marketplace (`xai-org/plugin-marketplace`) read `.grok-plugin/plugin.json`. Both manifests use the same skills, logo and `mcp.json`; neither lists the skills, as both read every folder under `skills/`:

| File | What it does |
| --- | --- |
| `.cursor-plugin/plugin.json` | The manifest for the Grok Build editor: name `saveslot`, version, description, the logo's path, and `minClientVersions` (3.13.0, as the marketplace's own plugins with an HTTP MCP server set it). Skills are read from `skills/`. |
| `.grok-plugin/plugin.json` | The manifest for the Grok Build terminal: the same name, version and description, and `mcpServers` pointing at `mcp.json` (the terminal looks for `.mcp.json` otherwise). |
| `mcp.json` | The hosted SaveSlot MCP server by URL, `type: http`, with `placement: server` so Grok Bot shows its connection card and starts the sign-in. Sign-in is OAuth, started by Grok on first use; no key or secret is in the file. |
| `skills/saveslot/SKILL.md` | When SaveSlot fits, when to read, when to record, and how to connect. |
| `skills/start-tracking/SKILL.md` | Setting up a new kind of record: look for a table that fits, draft a slot, create it only after the user agrees. |
| `skills/progress-review/SKILL.md` | A review or plan built on the user's records, with totals from SQL and gaps named; it only reads. |
| `assets/logo.png` | The listing logo: a square PNG on a background plate, 1024 px. |

There is no build step and nothing to install: these files are the plugin. `package.json` only holds the development scripts.

### The skills

The skills describe when SaveSlot fits; they do not press Grok to use it, and they say nothing about other tools. With the `saveslot` skill, Grok records a new fact the user tells it when it fits one of their tables, and says what it recorded; nothing the user did not say is recorded. `start-tracking` creates a slot only after the user agrees, and `progress-review` only reads. `test/plugin.test.mjs` checks these words.

## Setup

Node 24 (`.nvmrc`) and pnpm (`packageManager` in `package.json`; `corepack enable` provides it).

```sh
pnpm check
```

`pnpm check` runs the tests: the manifest and its paths, the logo, `mcp.json`, the skills' wording, the README, and the marketplace's rule of no binaries. They hold the marketplace's submission checklist, as there is no validator to run.

CI also checks the pull request title (`pnpm title "<title>"`), the sign-offs (`pnpm dco`) and scans for secrets.

## Trying a change

In the Grok Build terminal, run `grok plugin install --trust .` from the repository (it links the folder, so your edits are live; `grok plugin uninstall saveslot` removes it), then `/plugins` to see it loaded (or `grok plugin validate .`, which also counts the skills) and `/mcps` to sign in. In Grok Bot, add a custom connector (**Connect apps** → **Add a custom connector**, type **Remote HTTPS**, server URL `https://api.saveslot.ai/mcp`) and authenticate. Use a test account, never your own data.

## Releasing

The marketplace lists the plugin from this repository and reviews every update by hand. A change users should receive bumps `version` in both manifests and adds its entry to `CHANGELOG.md`, in the same pull request; after it is merged, the maintainers ask the marketplace to re-index it, and bump the pinned `sha` in the entry in `xai-org/plugin-marketplace`.
