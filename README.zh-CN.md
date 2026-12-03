# SaveSlot for Grok

[English](README.md)

把 Grok 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份，每个值都带来源和历史。你在 Grok、ChatGPT、Claude 或其他已接入的 Agent 里记下的，下一个 Agent 都能接着用。

插件加两样东西：

- SaveSlot 的 MCP 服务（`https://api.saveslot.ai/mcp`），用 OAuth 登录，不用复制 API 密钥；
- 一个 `saveslot` 技能，告诉 Grok 什么时候适合用 SaveSlot、什么时候查、什么时候记。

## 安装

在 Grok Bot 或 Grok Build 的插件市场里安装 **SaveSlot**，然后登录：

- **Grok Bot**：打开 **Connect apps**，在 **Installed** 里找到 SaveSlot，选 **Authenticate**。
- **Grok Build 编辑器**（Agents Window）：SaveSlot 服务要求登录时按提示登录。
- **Grok Build 终端**（`grok`）：输入 `/mcps`，选中 SaveSlot 服务后按 `i`。

浏览器会打开一个页面：登录 SaveSlot（没有账号可以免费注册），选择允许 Grok 做哪些事。之后问一句「这个月吃饭花了多少？」试试。

上架之前想先试，可以在 Grok Bot 里添加自定义连接器（**Connect apps** → **Add a custom connector**，类型选 **Remote HTTPS**，地址填 `https://api.saveslot.ai/mcp`），或在 Grok Build 的 MCP 配置里加上这个服务。在 Grok Build 终端里，也可以从本仓库的克隆直接加载插件：

```sh
git clone https://github.com/fluxvita/saveslot-grok-plugin.git
grok --plugin-dir ./saveslot-grok-plugin
```

或者只加服务：`grok mcp add --transport http saveslot https://api.saveslot.ai/mcp`。

## Grok 会怎么用

- **查**：你问到自己的数字、进度或过去的事，或者要根据这些数据做计划、总结时，它去读你的记录。
- **记**：你让它记下或更正的，以及你告诉它的、属于已有表的新数据，它会记下，并在回复里说明记了什么。
- **群聊**：在群聊等别人也能看到回复的地方，只有你在那里要求时它才用 SaveSlot。
- **不记**：你只是在问、在假设、在闲聊，或者是它推断出来、你没说出口的，都不记。

在 https://app.saveslot.ai 的 Agent 页面可以查看和撤销这个连接。

## 排错

- **看不到 SaveSlot 的工具**：在 Grok Bot 的 **Connect apps** → **Installed** 里看，SaveSlot 显示 **Needs auth** 或 **Disconnected** 时，选 **Authenticate**。
- **调用报授权错误**：连接已被撤销或过期，重新认证。
- **登录没完成**：选 **Reconnect**，在大约十分钟内完成登录。

## 隐私

插件本身不保存数据，也不主动往外发任何东西。只有 Grok 调用 SaveSlot 工具时，才带着你登录得到的令牌请求 SaveSlot 服务器。经 Grok 读写的数据，SaveSlot 不用于训练任何模型。详见 https://saveslot.ai/privacy 和 https://saveslot.ai/terms 。

## 参与贡献

改插件、跑检查见 [DEVELOPMENT.md](DEVELOPMENT.md)；拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)。

## 支持

support@saveslot.ai

这是 SaveSlot 的开发方 Fluxvita Corporation 制作的社区插件，不是 xAI 官方出品，也不由 xAI 背书或提供支持。

## 许可证

Apache-2.0
