# 开发说明

[English](DEVELOPMENT.md) · 简体中文

插件怎么组成、怎么试改动、拉取请求要过哪些检查。安装和使用见 [README](README.zh-CN.md)。拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)：标题用 conventional commits，每个提交 `git commit -s`，不加 AI 署名，squash 合并。

## 组成

本仓库是一个插件，Grok Build 的两种形态和 Grok Bot 都能用。Grok Build 编辑器（Agents Window）和它的插件市场（也为 Grok Bot 上架）读 `.cursor-plugin/plugin.json`；Grok Build 终端（`grok`）和 xAI 的插件市场（`xai-org/plugin-marketplace`）读 `.grok-plugin/plugin.json`。两份清单共用同一组技能、logo 和 `mcp.json`；清单里都不列技能，两边都会读 `skills/` 下的每个文件夹：

| 文件 | 作用 |
| --- | --- |
| `.cursor-plugin/plugin.json` | Grok Build 编辑器用的清单：名称 `saveslot`、版本、简介、logo 路径，以及 `minClientVersions`（3.13.0，和市场上带 HTTP MCP 服务的官方插件写法一致）。技能从 `skills/` 读取。 |
| `.grok-plugin/plugin.json` | Grok Build 终端用的清单：名称、版本、简介与上一份相同，`mcpServers` 指向 `mcp.json`（不写的话终端会找 `.mcp.json`）。 |
| `mcp.json` | 按地址指向托管的 SaveSlot MCP 服务，`type: http`，并写 `placement: server`，Grok Bot 才会显示连接卡片、发起登录。登录用 OAuth，Grok 第一次用时发起；文件里没有密钥。 |
| `skills/saveslot/SKILL.md` | 什么时候适合用 SaveSlot、什么时候查、什么时候记，以及怎么接上。 |
| `skills/start-tracking/SKILL.md` | 开始记录一类新的事：先找合适的表，再起草 Slot，用户同意后才建。 |
| `skills/progress-review/SKILL.md` | 根据用户的记录做回顾或计划，合计用 SQL 算、空缺要说明；只读不写。 |
| `assets/logo.png` | 列表 logo：带底色的方形 PNG，1024 像素。 |

没有构建步骤，也不用安装依赖：这些文件就是插件本身。`package.json` 只放开发用的脚本。

### 技能

各技能说明什么时候适合用 SaveSlot，不催 Grok 去用，也不提别的工具。按 `saveslot` 技能，用户告诉它属于已有表的新数据时，Grok 记下并说明记了什么；用户没说出口的不记。`start-tracking` 只在用户同意后建 Slot，`progress-review` 只读不写。`test/plugin.test.mjs` 会检查这些措辞。

## 准备

Node 24（`.nvmrc`）和 pnpm（`package.json` 的 `packageManager`；`corepack enable` 即可）。

```sh
pnpm check
```

`pnpm check` 跑测试：清单和其中的路径、logo、`mcp.json`、各技能措辞、README，以及市场「不放二进制」的规定。没有官方校验器可用，这些测试承担市场的提交检查清单。

CI 还会检查拉取请求标题（`pnpm title "<标题>"`）、签名（`pnpm dco`），并扫描密钥。

## 试改动

在 Grok Build 终端里，在仓库目录运行 `grok plugin install --trust .`（装的是目录链接，改动即时生效；`grok plugin uninstall saveslot` 可卸载），用 `/plugins` 确认已加载（或运行 `grok plugin validate .`，它也会数出技能），用 `/mcps` 登录。在 Grok Bot 里添加自定义连接器（**Connect apps** → **Add a custom connector**，类型 **Remote HTTPS**，地址 `https://api.saveslot.ai/mcp`）并认证。用测试账号，不要用自己的真实数据。

## 发布

市场从本仓库上架插件，每次更新都人工审核。需要用户收到的改动，在同一个拉取请求里升两份清单的 `version`，并在 `CHANGELOG.md` 加上这一版；合并后由维护者请市场重新索引，并更新 `xai-org/plugin-marketplace` 里本插件条目固定的 `sha`。
