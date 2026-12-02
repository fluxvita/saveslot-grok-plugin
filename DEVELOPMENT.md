# Developing the plugin

English · [简体中文](DEVELOPMENT.zh-CN.md)

How the plugin is put together, how to try a change, and the checks a pull request must pass. To install and use it, see the [README](README.md). How pull requests are made and reviewed is in [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md): Conventional Commit titles, `git commit -s` on every commit, no AI attribution, squash merges.

## What is in it

The repository is a Grok Build plugin (the format the Grok plugin marketplace lists for Grok Bot and Grok Build):

| File | What it does |
| --- | --- |
| `.cursor-plugin/plugin.json` | The manifest: name `saveslot`, version, description, the logo's path. |
| `mcp.json` | The hosted SaveSlot MCP server by URL. Sign-in is OAuth: Grok registers itself as a public client (dynamic client registration); no key or secret is in the file. |
| `skills/saveslot/SKILL.md` | When SaveSlot fits, when to read, when to record, and how to connect. |
| `assets/logo.png` | The listing logo: a square PNG on a background plate, 1024 px. |

There is no build step and nothing to install: these files are the plugin. `package.json` only holds the development scripts.

### The skill

The skill describes when SaveSlot fits; it does not press Grok to use it, and it says nothing about other tools. Grok records a new fact the user tells it when it fits one of their tables, and says what it recorded; nothing the user did not say is recorded. `test/plugin.test.mjs` checks these words.

## Setup

Node 24 (`.nvmrc`) and pnpm (`packageManager` in `package.json`; `corepack enable` provides it).

```sh
pnpm check
```

`pnpm check` runs the tests: the manifest and its paths, the logo, `mcp.json`, the skill's wording, the README, and the marketplace's rule of no binaries. They hold the marketplace's submission checklist, as there is no validator to run.

CI also checks the pull request title (`pnpm title "<title>"`), the sign-offs (`pnpm dco`) and scans for secrets.

## Trying a change

In Grok Bot, add a custom connector (**Connect apps** → **Add a custom connector**, type **Remote HTTPS**, server URL `https://api.saveslot.ai/mcp`) and authenticate. Use a test account, never your own data.

## Releasing

The marketplace lists the plugin from this repository and reviews every update by hand. A change users should receive bumps `version` in `.cursor-plugin/plugin.json` and adds its entry to `CHANGELOG.md`, in the same pull request; after it is merged, the maintainers ask the marketplace to re-index it.
