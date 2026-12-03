# SaveSlot for Grok

[中文](README.zh-CN.md)

Connects Grok to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history. What you record from Grok, ChatGPT, Claude or any other connected agent, the next one can answer from.

The plugin adds two things:

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`), signed in with OAuth: no API key to copy;
- a `saveslot` skill that tells Grok when SaveSlot fits, when to read and when to record.

## Install

Install **SaveSlot** from the plugin marketplace in Grok Bot or Grok Build, then sign in:

- **Grok Bot**: open **Connect apps**, find SaveSlot under **Installed**, and choose **Authenticate**.
- **Grok Build editor** (the Agents Window): sign in when the SaveSlot server asks for it.
- **Grok Build terminal** (`grok`): run `/mcps`, select the SaveSlot server and press `i`.

A browser page opens: sign in to SaveSlot (or create a free account) and choose what Grok may do. Then ask, for example, "what did I spend on food this month?".

To try it before it is in the marketplace, add a custom connector in Grok Bot (**Connect apps** → **Add a custom connector**, type **Remote HTTPS**, server URL `https://api.saveslot.ai/mcp`), or add the server to your MCP configuration in Grok Build. In the Grok Build terminal you can also load the plugin from a clone of this repository:

```sh
git clone https://github.com/fluxvita/saveslot-grok-plugin.git
grok --plugin-dir ./saveslot-grok-plugin
```

or add the server alone with `grok mcp add --transport http saveslot https://api.saveslot.ai/mcp`.

## What Grok does with it

- **Reads** your records when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct, and a new fact you tell it that fits one of your tables, and says in its reply what it recorded.
- **In group chats** and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.

You can see and revoke the connection on the Agents page at https://app.saveslot.ai.

## Troubleshooting

- **No SaveSlot tools.** In Grok Bot, check **Connect apps** → **Installed**: if SaveSlot shows **Needs auth** or **Disconnected**, choose **Authenticate**.
- **Calls fail with an authorization error.** The connection was revoked or expired. Authenticate again.
- **Sign-in did not finish.** Choose **Reconnect**, and finish signing in within about ten minutes.

## Privacy

The plugin holds no data and sends nothing by itself. Grok calls the SaveSlot server only when it uses a SaveSlot tool, with the token from your sign-in. SaveSlot does not use data read or written through Grok to train any model. See https://saveslot.ai/privacy and https://saveslot.ai/terms.

## Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for working on the plugin and running its checks, and [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md) for how pull requests are made and reviewed.

## Support

support@saveslot.ai

This is a community plugin made by Fluxvita Corporation, the maker of SaveSlot. It is not made, endorsed or supported by xAI.

## License

Apache-2.0
