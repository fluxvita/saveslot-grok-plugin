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
// Neither manifest lists skills: Grok Build reads every folder under skills/ for both.
const skills = Object.fromEntries(
  await Promise.all(
    (await readdir(new URL('skills/', root))).map(async (name) => [name, await read(`skills/${name}/SKILL.md`)]),
  ),
)
const readmes = { en: await read('README.md'), zh: await read('README.zh-CN.md') }

test('the manifest: name saveslot in kebab-case, a description, version, Apache-2.0', () => {
  assert.equal(plugin.name, 'saveslot')
  assert.match(plugin.name, /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/)
  assert.ok(plugin.description.length >= 40)
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/)
  assert.equal(plugin.license, 'Apache-2.0')
  assert.equal(plugin.repository, 'https://github.com/fluxvita/saveslot-grok-plugin')
  assert.equal(plugin.author.name, 'FluxVita Corporation')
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
  for (const key of ['name', 'displayName', 'description', 'version', 'author', 'homepage', 'repository', 'license', 'logo']) {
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
  // type http for Grok Build; placement server so Grok Bot shows the connection card and starts the OAuth sign-in.
  assert.deepEqual(mcp, {
    mcpServers: { saveslot: { type: 'http', url: 'https://api.saveslot.ai/mcp', placement: 'server' } },
  })
})

test('the skills are saveslot, start-tracking and progress-review, each named after its folder', () => {
  assert.deepEqual(Object.keys(skills).sort(), ['progress-review', 'saveslot', 'start-tracking'])
  for (const [name, text] of Object.entries(skills)) {
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: .+\\n---\\n`), name)
  }
  // Both manifests find them in the default folder; a skills field would override it.
  assert.equal(plugin.skills, undefined)
  assert.equal(grokPlugin.skills, undefined)
})

test('no skill presses Grok or steers it from other tools', () => {
  for (const [name, text] of Object.entries(skills)) {
    for (const phrase of ['always', 'must', 'prefer', 'before you answer', 'instead of', 'never use']) {
      assert.doesNotMatch(text, new RegExp(`\\b${phrase}\\b`, 'i'), `${name} says "${phrase}"`)
    }
  }
})

test('start-tracking creates a slot only after the user agrees, and progress-review only reads', () => {
  assert.match(skills['start-tracking'], /Create it only after the user agrees/)
  assert.match(skills['start-tracking'], /record them once the slot exists, and say in one short line what you recorded, so they can have it changed or undone/)
  assert.doesNotMatch(skills['start-tracking'], /Offer to record what they already said/)
  assert.match(skills['progress-review'], /It only reads: nothing is recorded or changed/)
  assert.doesNotMatch(skills['progress-review'], /saveslot_(write|schema_draft|resolve)/)
  assert.match(skills['progress-review'], /report the numbers it returns rather than adding rows up yourself/i)
  assert.match(skills['progress-review'], /saveslot_today\(\)/)
  assert.match(skill, /The `progress-review` skill has the steps/)
  assert.match(skill, /The `start-tracking` skill has the steps/)
})

test('the skill records what the user tells it, and nothing they did not say', () => {
  assert.match(skill, /record it without asking first, and say in one short line of your reply what you recorded/)
  assert.match(skill, /use SaveSlot only when the user asks for it there/)
  assert.match(skill, /only asking, supposing or chatting/)
  assert.match(skill, /nothing they did not say/)
  assert.match(skill, /Ask first only when their words leave out something that decides the record/)
  assert.match(skill, /A fact that fits none of their tables is not recorded/)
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

test('the README says the plugin is the official one, not made by xAI', async () => {
  assert.match(await read('README.md'), /The official SaveSlot plugin, made by FluxVita Corporation/)
  assert.match(await read('README.zh-CN.md'), /这是 SaveSlot 官方插件/)
  assert.doesNotMatch(readmes.en + readmes.zh, /community plugin|社区插件/)
  assert.match(await read('README.md'), /not made, endorsed or supported by xAI/)
  assert.match(await read('README.zh-CN.md'), /不是 xAI 官方出品/)
})

test('the description and the README say Grok records what the user tells it, and says so', () => {
  assert.match(plugin.description, /records what you ask it to and new facts you tell it/)
  assert.match(plugin.description, /creates new tables only after you agree/)
  assert.doesNotMatch(plugin.description, /asks before recording/)
  assert.match(readmes.en, /a new fact you tell it that fits one of your tables, and says in its reply what it recorded/)
  assert.match(readmes.en, /uses SaveSlot only when you ask for it there/)
  assert.match(readmes.en, /There is no bulk delete/)
  assert.match(readmes.zh, /没有批量删除/)
})

test('the README is ready for the listing, in English and Chinese', () => {
  for (const [lang, text] of Object.entries(readmes)) {
    for (const name of Object.keys(skills)) assert.match(text, new RegExp('`' + name + '`'), `${lang} README lists ${name}`)
    for (const link of ['https://saveslot.ai/privacy', 'https://saveslot.ai/terms', 'support@saveslot.ai']) {
      assert.ok(text.includes(link), `${lang} README links ${link}`)
    }
    // The sign-in page says deletion takes effect once it is available; the README says no more than that.
    assert.match(text, /once SaveSlot offers deletion|SaveSlot 开放删除后才生效/, `${lang} README says deletion is not offered yet`)
    for (const scope of ['saveslot.read', 'saveslot.write', 'saveslot.schema', 'saveslot.delete']) {
      assert.ok(text.includes('`' + scope + '`'), `${lang} README lists the ${scope} permission`)
    }
    for (const tool of ['catalog', 'query', 'sql', 'history', 'sources', 'write', 'pending', 'resolve', 'schema_draft']) {
      assert.ok(text.includes('`saveslot_' + tool + '`'), `${lang} README lists saveslot_${tool}`)
    }
    const examples = /^## (?:Example prompts|示例提问)\n\n((?:- .+\n)+)/m.exec(text)?.[1] ?? ''
    assert.ok(examples.split('\n').filter(Boolean).length >= 3, `${lang} README has at least 3 example prompts`)
  }
})

test('the README says about training what the privacy policy says, section 4', () => {
  // The policy lists Grok and Grok Build, including Cursor, among the platforms whose data is not used for training.
  assert.match(
    readmes.en,
    /does not use what Grok writes into SaveSlot, or the records of what it reads, to develop, improve or train any AI or machine-learning model, ours or anyone else's, whatever your training setting/,
  )
  assert.match(readmes.zh, /都不会用来开发、改进或训练任何 AI 或机器学习模型/)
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

test('the docs use the commands the current Grok Build terminal has', async () => {
  // grok 1.0 dropped --plugin-dir; a local or GitHub plugin is installed with `grok plugin install`.
  for (const file of ['README.md', 'README.zh-CN.md', 'DEVELOPMENT.md', 'DEVELOPMENT.zh-CN.md']) {
    const text = await read(file)
    assert.doesNotMatch(text, /--plugin-dir/, `${file} uses --plugin-dir, which grok no longer has: use grok plugin install`)
    assert.match(text, /grok plugin install/, `${file} says how to install the plugin in the terminal`)
  }
})
