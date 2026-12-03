# Changelog

## 0.4.1

- The README says what the sign-in page says of the `saveslot.delete` permission: it takes effect once SaveSlot offers deletion; until then entries are undone and kept in history.

## 0.4.0

- Two skills for whole tasks, read by both manifests from `skills/`: `start-tracking` sets up a new kind of record with the user's agreement (and is where an empty SaveSlot starts; once the slot exists it records the entries the user already gave, and says so), and `progress-review` builds a review or plan on the user's records, only reading. The `saveslot` skill points to them.
- The manifests' description and the README say what Grok does with the records for the marketplace listing, with example prompts, the account needed, safety rules, limits, and the privacy policy, terms and support links. The README's sentence on training follows the privacy policy's wording.
- The README says it is the official SaveSlot plugin, and lists the permissions asked at sign-in, the tools and the one address the plugin uses. `mcp.json` sets `type: http` and `placement: server`, so Grok Bot shows the connection card and starts the sign-in; the editor manifest sets `displayName` and `minClientVersions`.
- The README and DEVELOPMENT install the plugin in the terminal with `grok plugin install`, as current Grok Build no longer has `--plugin-dir`.
- The `saveslot` skill asks before recording a mentioned fact only when something that decides the record is missing or contradictory, and does not record a fact that fits none of the user's tables, as on every other platform.

## 0.3.0

- A fact the user mentions that fits one of their tables is recorded without asking first, and the reply says in one line what was recorded, so they can have it changed or undone. In a group chat, a channel, a meeting or anywhere else people other than the user can read the replies, the skill uses SaveSlot only when the user asks for it there, and replies with only what they asked for.

## 0.2.1

- The skill reads more carefully and never offers to clear records: text filters match the values the table holds, totals and counts come from `saveslot_sql`, "today" and "this month" come from the server (`saveslot_today()`), the answer is in the reply itself, replies leave out record IDs and write numbers, and a request to delete everything gets no offer to revoke records one by one or in batches.

## 0.2.0

- The Grok Build terminal (`grok`) loads the plugin too: a `.grok-plugin/plugin.json` manifest that points at the same `mcp.json`, and the skill says how to sign in there (`/mcps`, then `i`).

## 0.1.0

- First release: the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, OAuth sign-in) and a `saveslot` skill that says when SaveSlot fits, when to read and when to record.
