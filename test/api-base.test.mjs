import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('apiBase 规范化、校验与双形态 URL 拼接', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/'), '')
  assert.equal(normalizeApiBase('api/pediatric-cns/'), '/api/pediatric-cns')
  assert.equal(validateApiBase('/api/pediatric-cns').ok, true)
  assert.equal(validateApiBase('/api').ok, false)
  assert.equal(validateApiBase('https://evil.example/api').ok, false)
  assert.equal(buildApiUrl('', '/api/bootstrap'), '/api/bootstrap')
  assert.equal(buildApiUrl('/api/pediatric-cns', '/api/bootstrap'), '/api/pediatric-cns/api/bootstrap')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/pediatric-cns'), 'hosted')
  assert.equal(guardStartupApiBase('/api').ok, false)
})
