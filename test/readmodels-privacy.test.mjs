import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit } from '../lib/db.mjs'

test('三出口私密隔离：bootstrapForExit 强制剥离 is_private=1 并保留 privateCount', () => {
  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    const pub = bootstrapForExit(db, 'ai')
    assert.equal(pub.profiles.length, 2)
    for (const p of pub.profiles) {
      assert.ok(p.privateCount >= 1)
      assert.equal(p.feelings.length, 0)
    }
  } finally {
    closeStore(db)
  }
})
