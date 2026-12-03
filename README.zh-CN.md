# SaveSlot for Grok

[English](README.md)

把 Grok 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份，每个值都带来源和历史。你在 Grok、ChatGPT、Claude 或其他已接入的 Agent 里记下的，下一个 Agent 都能接着用。

用它可以问自己的数字和进度，让 Grok 根据你自己的数据做回顾和计划，记下做了什么，或者开始记录一类新的事，都用平常说话的方式。需要一个 SaveSlot 账号，免费版就够用，第一次登录时可以现场注册。

插件包含：

- SaveSlot 的 MCP 服务（`https://api.saveslot.ai/mcp`），用 OAuth 登录，不用复制 API 密钥；
- `saveslot` 技能，告诉 Grok 什么时候适合用 SaveSlot、什么时候查、什么时候记；
- `start-tracking` 技能，经你同意后为一类新记录建好表；`progress-review` 技能，根据你的记录做回顾或计划，只读不写。

## 安装

在 Grok Bot 或 Grok Build（原 Cursor）的插件市场里安装 **SaveSlot**，然后登录：

- **Grok Bot**：打开 **Connect apps**，在 **Installed** 里找到 SaveSlot，选 **Authenticate**。
- **Grok Build 编辑器**（Agents Window）：SaveSlot 服务要求登录时按提示登录。
- **Grok Build 终端**（`grok`）：输入 `/mcps`，选中 SaveSlot 服务后按 `i`。

浏览器会打开一个页面：登录 SaveSlot（没有账号可以免费注册），选择允许 Grok 做哪些事。之后问一句「这个月吃饭花了多少？」试试。

上架之前想先试，可以在 Grok Bot 里添加自定义连接器（**Connect apps** → **Add a custom connector**，类型选 **Remote HTTPS**，地址填 `https://api.saveslot.ai/mcp`），或在 Grok Build 的 MCP 配置里加上这个服务。在 Grok Build 终端里，也可以直接从本仓库安装插件：

```sh
grok plugin install fluxvita/saveslot-grok-plugin
```

或者只加服务：`grok mcp add --transport http saveslot https://api.saveslot.ai/mcp`。

## 示例提问

- 「这个月在外面吃饭花了多少？和上个月比呢？」
- 「今天深蹲 80 公斤 5 组 5 次。」
- 「帮我做一份这周的训练回顾。」
- 「我想开始记录血压。」
- 「昨天午饭记的 38 不对，是 42。」

## Grok 会怎么用

- **查**：你问到自己的数字、进度或过去的事，或者要根据这些数据做计划、总结时，它去读你的记录。
- **记**：你让它记下或更正的，以及你告诉它的、属于已有表的新数据，它会记下，并在回复里说明记了什么。缺了决定这条记录的信息时，它会先问；哪张表都对不上的，不记。
- **建表**：只有你同意它给出的草稿后，才会新建表。
- **群聊**：在群聊等别人也能看到回复的地方，只有你在那里要求时它才用 SaveSlot。
- **不记**：你只是在问、在假设、在闲聊，或者是它推断出来、你没说出口的，都不记。

## 你授权了什么

登录时由你决定 Grok 能做什么；读取和记录默认勾选：

| 权限 | 允许做什么 |
| --- | --- |
| `saveslot.read` | 读取你的记录、历史和来源。 |
| `saveslot.write` | 记下、更正和撤销条目。 |
| `saveslot.schema` | 在你同意草稿后，新建 Slot 和表。 |
| `saveslot.delete` | 删除你点名的记录，SaveSlot 开放删除后才生效；在那之前，撤销条目靠 `saveslot.write`，撤销的内容留在历史里。 |

插件只访问 `https://api.saveslot.ai/mcp` 这一个地址。导出、更正、删除数据，以及查看或撤销这个连接，都在 https://app.saveslot.ai 。

## 工具

| 工具 | 作用 |
| --- | --- |
| `saveslot_catalog` | 列出你的 Slot、表和字段。 |
| `saveslot_query` | 按表、条件和日期读取记录。 |
| `saveslot_sql` | 合计、平均和对比，只读。 |
| `saveslot_history` | 一条记录以前的值。 |
| `saveslot_sources` | 一个值从哪里来。 |
| `saveslot_write` | 记下、更正或撤销条目。 |
| `saveslot_pending` | 等你确认的改动。 |
| `saveslot_resolve` | 确认或拒绝一项待确认的改动。 |
| `saveslot_schema_draft` | 你同意后新建 Slot。 |

## 安全

- 没有批量删除。Grok 只撤销你逐条点名、确认过清单的记录；要清空一张表或整个账号，请到 https://app.saveslot.ai 。
- 每次修改都会在记录的历史里保留原来的值。
- 插件本身不保存数据，也不在你的电脑上运行任何东西：没有钩子、命令、脚本或本地服务。
- 在 https://app.saveslot.ai 的 Agent 页面可以查看和撤销这个连接。

## 已知限制

- 只有能看到全部 Slot 的连接才能新建 Slot。
- 回顾只覆盖记下来的内容：某天没有记录是空缺，不等于零。

## 排错

- **看不到 SaveSlot 的工具**：在 Grok Bot 的 **Connect apps** → **Installed** 里看，SaveSlot 显示 **Needs auth** 或 **Disconnected** 时，选 **Authenticate**。
- **调用报授权错误**：连接已被撤销或过期，重新认证。
- **登录没完成**：选 **Reconnect**，在大约十分钟内完成登录。

## 隐私

插件本身不主动往外发任何东西。只有 Grok 调用 SaveSlot 工具时，才带着你登录得到的令牌请求 SaveSlot 服务器。无论你的训练设置如何，Grok 写入 SaveSlot 的内容和它读取的记录，SaveSlot 都不会用来开发、改进或训练任何 AI 或机器学习模型，无论是我们的还是别人的（隐私政策第 4 节）。

- 隐私政策：https://saveslot.ai/privacy
- 消费者健康数据隐私政策：https://saveslot.ai/health-privacy/
- 服务条款：https://saveslot.ai/terms

## 参与贡献

改插件、跑检查见 [DEVELOPMENT.md](DEVELOPMENT.md)；拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)。

## 支持

https://saveslot.ai/support 或 support@saveslot.ai

这是 SaveSlot 官方插件，由 SaveSlot 的开发方 Fluxvita Corporation 制作；不是 xAI 官方出品，也不由 xAI 背书或提供支持。

## 许可证

Apache-2.0
