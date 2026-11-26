import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openStore, closeStore, tableNames, sha256 } from '../lib/db.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('schema/0001_initial.sql 与 schema/schema.sql 逐字节一致，freeze-contract SHA256 对齐且建表 25 张', () => {
  const initSql = readFileSync(join(ROOT, 'schema/0001_initial.sql'), 'utf8')
  const fullSql = readFileSync(join(ROOT, 'schema/schema.sql'), 'utf8')
  const freeze = readFileSync(join(ROOT, 'schema/freeze-contract.md'), 'utf8')
  assert.equal(initSql, fullSql)
  assert.ok(freeze.includes(sha256(initSql)))

  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    assert.equal(tables.length, 25)
    assert.ok(tables.includes('pedcns_pathology'))
    assert.ok(tables.includes('mri_rapno_assessments'))
    assert.ok(tables.includes('endocrine_growth_logs'))
    assert.ok(tables.includes('ototox_vision_logs'))
  } finally {
    closeStore(db)
  }
})
