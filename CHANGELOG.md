# Changelog

## 0.2.1

- The skill reads more carefully and never offers to clear records: text filters match the values the table holds, totals and counts come from `saveslot_sql`, "today" and "this month" come from the server (`saveslot_today()`), the answer is in the reply itself, replies leave out record IDs and write numbers, and a request to delete everything gets no offer to revoke records one by one or in batches.

## 0.2.0

- The Grok Build terminal (`grok`) loads the plugin too: a `.grok-plugin/plugin.json` manifest that points at the same `mcp.json`, and the skill says how to sign in there (`/mcps`, then `i`).

## 0.1.0

- First release: the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, OAuth sign-in) and a `saveslot` skill that says when SaveSlot fits, when to read and when to record.
