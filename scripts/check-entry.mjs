#!/usr/bin/env node
// Local stand-in for the awesome-dsh-plugin submission gate: it applies the
// checks the contributing guide says CI enforces, so a filename or URL mistake
// shows up here instead of as a red X on the pull request.
//
// Usage: node scripts/check-entry.mjs [path/to/entry.yml]
//   default: submission/entry.yml
import fs from 'node:fs'
import path from 'node:path'

/** Every accepted category, as listed in contributing.md. */
const CATEGORIES = new Set([
  'agi', 'ui', 'usage', 'theme', 'model', 'identity', 'session', 'memory', 'tools', 'wsl',
  'browser', 'vision', 'voice', 'docs', 'skill', 'workflow', 'git', 'notify', 'dev', 'security',
  'remote', 'market', 'fun',
])

const target = process.argv[2] ?? 'submission/entry.yml'
if (!fs.existsSync(target)) {
  console.error(`check-entry: ${target} does not exist`)
  process.exit(2)
}

const text = fs.readFileSync(target, 'utf8').replace(/^\uFEFF/, '')
const errors = []
const warnings = []
const fields = {}
let inDescription = false
let descriptionEntries = 0

function unquote(value) {
  const trimmed = value.trim()
  if (trimmed.length >= 2) {
    const first = trimmed[0]
    const last = trimmed[trimmed.length - 1]
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) return trimmed.slice(1, -1)
  }
  return trimmed
}

text.split(/\r?\n/).forEach((line, index) => {
  const number = index + 1
  if (line.trim() === '') return
  if (/^\s*#/.test(line)) {
    warnings.push(`line ${number}: comments are data in the file you submit — remove it`)
    return
  }
  if (inDescription) {
    const nested = /^\s{2,}(en|zh):(.*)$/.exec(line)
    if (nested !== null) {
      fields[`description.${nested[1]}`] = unquote(nested[2])
      descriptionEntries += 1
      return
    }
    inDescription = false
  }
  if (/^description:\s*$/.test(line)) {
    inDescription = true
    return
  }
  const top = /^([A-Za-z][A-Za-z0-9_-]*):(.*)$/.exec(line)
  if (top === null) {
    errors.push(`line ${number}: not a "key: value" line → ${line.trim()}`)
    return
  }
  fields[top[1]] = unquote(top[2])
})

if (descriptionEntries === 0 && fields['description.en'] === undefined) errors.push('description: has no en:/zh: entries under it')

// ── placeholders ────────────────────────────────────────────────────────────
for (const [key, value] of Object.entries(fields)) {
  if (/<[^>]+>/.test(value)) errors.push(`${key}: still contains a <placeholder> — fill it in before submitting`)
}

// ── url ─────────────────────────────────────────────────────────────────────
const url = fields.url
if (url === undefined) {
  errors.push('url: missing')
} else {
  const match = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:\/tree\/([^/]+)\/(.+?))?\/?$/.exec(url)
  if (match === null) {
    errors.push(`url: must look like https://github.com/owner/repo (or /tree/<branch>/<subdir>) → ${url}`)
  } else {
    const [, owner, repo, , subdirectory] = match
    const slug = subdirectory === undefined
      ? `${owner}__${repo}`
      : `${owner}__${repo}--${subdirectory.replace(/\//g, '-')}`
    const expected = `${slug}.yml`
    const actual = path.basename(target)
    if (actual !== expected) {
      const soft = actual === 'entry.yml' ? warnings : errors
      soft.push(`filename: this entry belongs in data/plugins/${expected} (found ${actual})`)
    }
    fields.__slug = slug
    fields.__owner = owner
    fields.__repo = repo
  }
}

// ── name ────────────────────────────────────────────────────────────────────
const name = fields.name
if (name === undefined) {
  errors.push('name: missing — use owner/repo (owner/repo#subname for a monorepo subpackage)')
} else {
  const bare = name.split('#')[0]
  if (fields.__owner !== undefined && bare !== `${fields.__owner}/${fields.__repo}`) {
    errors.push(`name: must reference the same repository as url (expected ${fields.__owner}/${fields.__repo}) → ${name}`)
  }
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(#[A-Za-z0-9_.-]+)?$/.test(name)) {
    errors.push(`name: expected owner/repo or owner/repo#subname → ${name}`)
  }
}

// ── category ────────────────────────────────────────────────────────────────
if (fields.category === undefined) {
  errors.push(`category: missing — one of ${[...CATEGORIES].join(' ')}`)
} else if (!CATEGORIES.has(fields.category)) {
  errors.push(`category: "${fields.category}" is not one of ${[...CATEGORIES].join(' ')}`)
}

// ── description.en ──────────────────────────────────────────────────────────
const en = fields['description.en']
if (en === undefined || en === '') {
  errors.push('description.en: missing (it is the only required description)')
} else {
  if (en.includes('\n')) errors.push('description.en: must be a single line')
  if (!en.endsWith('.')) errors.push('description.en: must end with a period')
  const raw = text.split(/\r?\n/).find(line => /^\s{2,}en:/.test(line)) ?? ''
  const quoted = /^\s{2,}en:\s*(['"]).*\1\s*$/.test(raw)
  if (!quoted && en.includes(': ')) errors.push("description.en: contains ': ' — wrap the value in quotes or YAML reads it as a nested key")
}

// ── icon / tarball ──────────────────────────────────────────────────────────
if (fields.icon !== undefined) {
  if (!/^https:\/\/(raw\.githubusercontent\.com|github\.com|user-images\.githubusercontent\.com|camo\.githubusercontent\.com)\/.*\.(png|jpe?g|webp)$/i.test(fields.icon)) {
    errors.push(`icon: must be a GitHub-hosted raster image URL (png/jpg/jpeg/webp) → ${fields.icon}`)
  }
}
if (fields.tarball !== undefined) {
  if (!/^https:\/\/github\.com\/.+\.tgz$/.test(fields.tarball)) {
    errors.push(`tarball: must be an https .tgz on GitHub release hosting → ${fields.tarball}`)
  }
  if (/\/releases\/latest\/download\/.*\d+\.\d+\.\d+/.test(fields.tarball)) {
    warnings.push('tarball: latest/download/ takes the filename literally — a versioned asset name 404s after your next release')
  }
}
for (const key of Object.keys(fields)) {
  if (key.startsWith('__') || key === 'description.en' || key === 'description.zh') continue
  if (!['url', 'name', 'category', 'icon', 'tarball', 'description'].includes(key)) {
    warnings.push(`${key}: not a field the guide documents — CI may reject unknown keys`)
  }
}

// ── report ──────────────────────────────────────────────────────────────────
const checked = target
if (warnings.length > 0) {
  console.log(`warnings (${warnings.length}):`)
  for (const warning of warnings) console.log(`  ~ ${warning}`)
}
if (errors.length > 0) {
  console.error(`\n${checked}: ${errors.length} problem(s)`)
  for (const error of errors) console.error(`  x ${error}`)
  process.exit(1)
}
console.log(`\n${checked}: ok`)
if (fields.__slug !== undefined) console.log(`  entry file → data/plugins/${fields.__slug}.yml`)
console.log('  remaining manual checks: dsh.bundle in package.json, repo age ≥ 1 day, dsh-plugin topic, code matches the description')