# SaveSlot for Grok

[中文](README.zh-CN.md)

Connects Grok to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history. What you record from Grok, ChatGPT, Claude or any other connected agent, the next one can answer from.

Use it to ask about your own numbers and progress, get reviews and plans built on your own data, record what you did, and start tracking something new, all in plain language. You need a SaveSlot account; the Free plan is enough, and you can create one when you first sign in.

The plugin adds:

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`), signed in with OAuth: no API key to copy;
- a `saveslot` skill that tells Grok when SaveSlot fits, when to read and when to record;
- a `start-tracking` skill that sets up a new kind of record with your agreement, and a `progress-review` skill that builds a review or plan on your records, only reading.

## Install

Install **SaveSlot** from the plugin marketplace in Grok Bot or Grok Build (formerly Cursor), then sign in:

- **Grok Bot**: open **Connect apps**, find SaveSlot under **Installed**, and choose **Authenticate**.
- **Grok Build editor** (the Agents Window): sign in when the SaveSlot server asks for it.
- **Grok Build terminal** (`grok`): run `/mcps`, select the SaveSlot server and press `i`.

A browser page opens: sign in to SaveSlot (or create a free account) and choose what Grok may do. Then ask, for example, "what did I spend on food this month?".

To try it before it is in the marketplace, add a custom connector in Grok Bot (**Connect apps** → **Add a custom connector**, type **Remote HTTPS**, server URL `https://api.saveslot.ai/mcp`), or add the server to your MCP configuration in Grok Build. In the Grok Build terminal you can also install the plugin straight from this repository:

```sh
grok plugin install fluxvita/saveslot-grok-plugin
```

or add the server alone with `grok mcp add --transport http saveslot https://api.saveslot.ai/mcp`.

## Example prompts

- "How much did I spend on eating out this month, and how does that compare with last month?"
- "Did 5×5 squats at 80 kg today."
- "Give me a weekly review of my training."
- "I want to start tracking my blood pressure."
- "The 38 for lunch yesterday was wrong, it was 42."

## What Grok does with it

- **Reads** your records when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct, and a new fact you tell it that fits one of your tables, and says in its reply what it recorded. When your words leave out something the record needs, it asks. A fact that fits none of your tables is not recorded.
- **Creates new tables** only after you agree to the draft it shows you.
- **In group chats** and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.

## What you share

When you sign in, you choose what Grok may do; reading and recording are checked already:

| Permission | What it allows |
| --- | --- |
| `saveslot.read` | Read your records, their history and sources. |
| `saveslot.write` | Record, correct and undo entries. |
| `saveslot.schema` | Create new slots and tables, after you agree to the draft. |
| `saveslot.delete` | Delete records you name, once SaveSlot offers deletion; until then, entries are undone with `saveslot.write` and kept in history. |

The only address the plugin uses is `https://api.saveslot.ai/mcp`. You can export, correct or delete your data, and see or revoke this connection, at https://app.saveslot.ai.

## Tools

| Tool | What it does |
| --- | --- |
| `saveslot_catalog` | Lists your slots, tables and fields. |
| `saveslot_query` | Reads records by table, conditions and dates. |
| `saveslot_sql` | Totals, averages and comparisons, read-only. |
| `saveslot_history` | A record's earlier values. |
| `saveslot_sources` | Where a value came from. |
| `saveslot_write` | Records, corrects or undoes entries. |
| `saveslot_pending` | Changes waiting for your confirmation. |
| `saveslot_resolve` | Confirms or rejects a pending change. |
| `saveslot_schema_draft` | Creates a new slot once you agree to it. |

## Safety

- There is no bulk delete. Grok undoes only entries you name, after you confirm the list. To clear a table or your whole account, use https://app.saveslot.ai.
- A change keeps the earlier value in the record's history.
- The plugin holds no data and runs nothing on your machine: no hooks, commands, scripts or local servers.
- You can see and revoke the connection on the Agents page at https://app.saveslot.ai.

## Known limitations

- Only a connection that can see every slot can create a new slot.
- Reviews cover only what was recorded: a day with no entries is a gap, not a zero.

## Troubleshooting

- **No SaveSlot tools.** In Grok Bot, check **Connect apps** → **Installed**: if SaveSlot shows **Needs auth** or **Disconnected**, choose **Authenticate**.
- **Calls fail with an authorization error.** The connection was revoked or expired. Authenticate again.
- **Sign-in did not finish.** Choose **Reconnect**, and finish signing in within about ten minutes.

## Privacy

The plugin sends nothing by itself. Grok calls the SaveSlot server only when it uses a SaveSlot tool, with the token from your sign-in. SaveSlot does not use what Grok writes into SaveSlot, or the records of what it reads, to develop, improve or train any AI or machine-learning model, ours or anyone else's, whatever your training setting (Privacy Policy, section 4).

- Privacy policy: https://saveslot.ai/privacy
- Consumer Health Data Privacy Policy: https://saveslot.ai/health-privacy/
- Terms: https://saveslot.ai/terms

## Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for working on the plugin and running its checks, and [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md) for how pull requests are made and reviewed.

## Support

https://saveslot.ai/support or support@saveslot.ai

The official SaveSlot plugin, made by Fluxvita Corporation, the maker of SaveSlot. It is not made, endorsed or supported by xAI.

## License

Apache-2.0
