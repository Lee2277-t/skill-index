import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { createSkillEngine } from '../lib/engine.js'

test('turning off followLinks invalidates cached linked skills', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-cache-policy-'))
  try {
    const root = path.join(dir, 'skills'), external = path.join(dir, 'external')
    fs.mkdirSync(root); fs.mkdirSync(external)
    fs.writeFileSync(path.join(external, 'SKILL.md'), '---\nname: synthetic-linked\ndescription: fixture\n---\n# Synthetic\n')
    fs.symlinkSync(external, path.join(root, 'linked'), process.platform === 'win32' ? 'junction' : 'dir')
    const config = { roots: [root], usagePath: path.join(dir, 'usage.json'), refreshSeconds: 300 }
    const engine = createSkillEngine(config)
    assert.deepEqual(engine.buildIndex({ ...config, followLinks: true }).map(s => s.name), ['synthetic-linked'])
    assert.deepEqual(engine.buildIndex({ ...config, followLinks: false }), [])
    assert.deepEqual(engine.buildIndex({ ...config, followLinks: true }).map(s => s.name), ['synthetic-linked'])
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
