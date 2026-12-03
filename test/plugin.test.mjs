// The plugin as Grok Build reads it, checked against the marketplace's submission checklist
// (docs.grok.com, "Plugins reference"): a manifest in .cursor-plugin/, a unique kebab-case name,
// a description, relative paths with no "..", a committed logo, a README; mcp.json at the root.
// There is no official validator to run, so the checklist is kept here.

import assert from 'node:assert/strict'
import { readFile, readdir, stat, access } from 'node:fs/promises'
import { test } from 'node:test'

const root = new URL('../', import.meta.url)
const read = (path) => readFile(new URL(path, root), 'utf8')
const json = async (path) => JSON.parse(await read(path))

const plugin = await json('.cursor-plugin/plugin.json')
const grokPlugin = await json('.grok-plugin/plugin.json')
const mcp = await json('mcp.json')
const skill = await read('skills/saveslot/SKILL.md')

test('the manifest: name saveslot in kebab-case, a description, version, Apache-2.0', () => {
  assert.equal(plugin.name, 'saveslot')
  assert.match(plugin.name, /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/)
  assert.ok(plugin.description.length >= 40)
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/)
  assert.equal(plugin.license, 'Apache-2.0')
  assert.equal(plugin.repository, 'https://github.com/fluxvita/saveslot-grok-plugin')
  assert.equal(plugin.author.name, 'Fluxvita Corporation')
})

test('every path in the manifest is relative, without "..", and exists', async () => {
  for (const path of [plugin.logo]) {
    assert.ok(!path.startsWith('/') && !/^[a-z]+:/i.test(path), path)
    assert.ok(!path.split('/').includes('..'), path)
    await access(new URL(path, root))
  }
})

test('the logo is a square PNG on a background plate (no transparency)', async () => {
  const png = await readFile(new URL(plugin.logo, root))
  assert.equal(png.subarray(1, 4).toString(), 'PNG')
  const width = png.readUInt32BE(16)
  assert.equal(width, png.readUInt32BE(20))
  assert.ok(width >= 512, `logo is ${width}px`)
  // IHDR colour type 2 is RGB: no alpha channel, so the plate is opaque.
  assert.equal(png[25], 2)
})

test('the Grok Build terminal manifest is the same plugin, and finds mcp.json', async () => {
  // The terminal and xai-org/plugin-marketplace read .grok-plugin/ first and look for .mcp.json
  // unless mcpServers names another file; one mcp.json serves both manifests.
  for (const key of ['name', 'description', 'version', 'author', 'homepage', 'repository', 'license', 'logo']) {
    assert.deepEqual(grokPlugin[key], plugin[key], key)
  }
  assert.equal(grokPlugin.mcpServers, './mcp.json')
  await access(new URL(grokPlugin.mcpServers, root))
  // The marketplace asks for brand-scoped keywords: they decide when Grok suggests the plugin.
  for (const keyword of grokPlugin.keywords) assert.match(keyword, /saveslot/i)
})

test('the version in CHANGELOG.md is the manifest version', async () => {
  assert.equal(/^## (\S+)/m.exec(await read('CHANGELOG.md'))?.[1], plugin.version)
})

test('mcp.json at the root: the hosted SaveSlot server by URL, no credential, no static client', () => {
  assert.deepEqual(mcp, { mcpServers: { saveslot: { url: 'https://api.saveslot.ai/mcp' } } })
})

test('the skill is named saveslot and says when it fits', () => {
  assert.match(skill, /^---\nname: saveslot\ndescription: .+\n---\n/)
})

test('the skill describes when to use SaveSlot; it does not press Grok or steer from other tools', () => {
  for (const phrase of ['always', 'must', 'prefer', 'before you answer', 'instead of', 'never use']) {
    assert.doesNotMatch(skill, new RegExp(`\\b${phrase}\\b`, 'i'), `the skill says "${phrase}"`)
  }
})

test('the skill records what the user tells it, and nothing they did not say', () => {
  assert.match(skill, /record it without asking first, and say in one short line of your reply what you recorded/)
  assert.match(skill, /use SaveSlot only when the user asks for it there/)
  assert.match(skill, /only asking, supposing or chatting/)
  assert.match(skill, /nothing they did not say/)
})

test('the skill deletes only named records, never in bulk, and keeps internal identifiers out of replies', () => {
  assert.match(skill, /Revoke only records the user names one by one, after they confirm the list\./)
  assert.match(skill, /do not call `saveslot_write`, not even for part of it: there is no bulk delete/)
  assert.match(skill, /Leave out internal identifiers \(record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`\)/)
})

test('the skill keeps the rules the cross-platform runs showed are needed', () => {
  // Each line answers a failure seen in a host: no offer to clear records one by one, no internal
  // identifiers in replies, case-exact filters checked, totals from SQL, dates from the server,
  // and the answer in the reply rather than only in the reasoning.
  assert.match(skill, /Do not offer to revoke them one by one or in batches either/)
  assert.match(skill, /record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`/)
  assert.match(skill, /Text values match exactly, case included/)
  assert.match(skill, /report the number it returns rather than adding rows up yourself/)
  assert.match(skill, /saveslot_today\(\)/)
  assert.match(skill, /Give the answer in your reply itself/)
})

test('the README says the plugin is not made by xAI', async () => {
  assert.match(await read('README.md'), /not made, endorsed or supported by xAI/)
  assert.match(await read('README.zh-CN.md'), /不是 xAI 官方出品/)
})

test('a README of some substance, in English and Chinese', async () => {
  for (const file of ['README.md', 'README.zh-CN.md']) {
    const words = (await read(file)).replace(/```[\s\S]*?```/g, '').split(/\s+/).length
    assert.ok(words >= 40, `${file} has ${words} words`)
  }
})

test('no binaries beyond the logo, no .DS_Store, no file over 256 KiB', async () => {
  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (['.git', 'node_modules'].includes(entry.name)) continue
      const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir)
      assert.notEqual(entry.name, '.DS_Store', path.pathname)
      if (entry.isDirectory()) await walk(path)
      else {
        assert.ok((await stat(path)).size <= 256 * 1024, path.pathname)
        if (/\.(exe|dll|so|dylib|bin|wasm|node)$/.test(entry.name)) assert.fail(`binary ${path.pathname}`)
      }
    }
  }
  await walk(root)
})
