import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rateInfo, formatEta, formatRate } from '../src/lib/speed.ts'

test('rateInfo computes speed and eta from elapsed time', () => {
  const r = rateInfo(100 * 1024 * 1024, 0.25, 0, 5000)!
  assert.ok(Math.abs(r.bytesPerSec - 5 * 1024 * 1024) < 1)
  assert.equal(r.etaSec, 15)
})
test('rateInfo is null before any progress or start', () => {
  assert.equal(rateInfo(1000, 0, 1000, 5000), null)
  assert.equal(rateInfo(1000, 0.5, undefined, 5000), null)
})
test('formatters', () => {
  assert.equal(formatEta(5), '5s left')
  assert.equal(formatEta(125), '2m 5s left')
  assert.equal(formatRate(3 * 1024 * 1024), '3.0 MB/s')
  assert.equal(formatRate(512 * 1024), '512 KB/s')
})
