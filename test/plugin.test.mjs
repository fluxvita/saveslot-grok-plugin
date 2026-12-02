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
const mcp = await json('mcp.json')
const skill = await read('skills/saveslot/SKILL.md')

test('the manifest: name saveslot in kebab-case, a description, version, Apache-2.0', () => {
  assert.equal(plugin.name, 'saveslot')
  assert.match(plugin.name, /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/)
  assert.ok(plugin.description.length >= 40)
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/)
  assert.equal(plugin.license, 'Apache-2.0')
  assert.equal(plugin.repository, 'https://github.com/fluxvita/saveslot-grok-plugin')
  assert.equal(plugin.author.name, 'FluxVita')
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
  assert.match(skill, /record it, and say in your reply what you recorded/)
  assert.match(skill, /only asking, supposing or chatting/)
  assert.match(skill, /nothing they did not say/)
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
