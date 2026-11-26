import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, addRecord, deleteSubject } from '../lib/db.mjs'

test('SQLite 播种双患儿演示档案、9 大指标分组，并支持建档/新增治疗与指标/删档', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.profiles, 2)
    const boot = readBootstrap(db)
    assert.equal(boot.profiles.length, 2)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.equal(boot.METRIC_DEFS.length, 17)
    assert.match(boot.profiles[0].name, /林小宇/)
    assert.match(boot.profiles[1].name, /陈诺/)
    assert.equal(boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').length, 3)

    const created = createSubject(db, { name: '朵朵', ageYears: 6, tag: 'SHH 髓母细胞瘤随访' })
    assert.equal(created.ok, true)
    assert.equal(created.profile.isDemo, false)

    const tr = addRecord(db, {
      kind: 'treatment',
      profileKey: created.profileKey,
      payload: { courseKind: 'proton_photon_csi', title: '质子 CSI 23.4Gy', startDate: '2026-11-26' },
    })
    assert.equal(tr.ok, true)

    const lab = addRecord(db, {
      kind: 'lab',
      profileKey: created.profileKey,
      payload: { metricKey: 'SIOP_OTOTOX_GRADE', date: '2026-11-26', value: 0, unit: '级' },
    })
    assert.equal(lab.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
