import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { importFiles, extractObservationCandidates, saveMineruToken, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 本地儿童 CNS 指标抽取与密钥文件优先级', () => {
  const batch = importFiles([{ name: 'mri.pdf', size: 1024 }, { name: 'bad.exe', size: 100 }])
  assert.equal(batch.accepted.length, 1)
  assert.equal(batch.rejected.length, 1)

  const text = '2026-11-26\nANC: 2.40 ×10⁹/L\nPLT: 175 ×10⁹/L\nFT4: 15.4 pmol/L\nSIOP听力分级: 1 级'
  const cands = extractObservationCandidates(text)
  assert.equal(cands.length, 4)
  assert.equal(cands[0].payload.metricCode, 'ANC')
  assert.equal(cands[3].payload.metricCode, 'SIOP_OTOTOX_GRADE')

  const dir = mkdtempSync(join(tmpdir(), 'pedcns-token-'))
  const tf = join(dir, 'mineru-token')
  try {
    const saved = saveMineruToken('demo-secret-token-9999', { tokenFile: tf })
    assert.equal(saved.saved, true)
    const resolved = resolveMineruToken({ tokenFile: tf, env: { MINERU_TOKEN: 'env-fallback' } })
    assert.equal(resolved.source, 'file')
    assert.equal(resolved.token, 'demo-secret-token-9999')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
