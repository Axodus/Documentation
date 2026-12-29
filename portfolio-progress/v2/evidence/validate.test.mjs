import assert from 'node:assert/strict'
import test from 'node:test'
import { canonical } from '../canonical.mjs'
import { fixture } from './fixtures.mjs'
import { validate } from './validate.mjs'

test('known authority and intact sources produce a reproducible, unratified receipt', () => {
  const { envelope, catalog } = fixture()
  const result = validate(envelope, catalog)
  const replay = fixture()
  assert.deepEqual(result, validate(replay.envelope, replay.catalog))
  assert.equal(result.receipt.status, 'STRUCTURAL_ONLY_UNRATIFIED')
  assert.equal(result.receipt.cutoff, envelope.cutoff)
  assert.deepEqual(result.projection.criteria, [envelope.criteria[0]])
  const serialized = canonical(result.projection)
  const restricted = envelope.criteria[1]
  for (const ref of [restricted.source, restricted.acceptance.decision]) {
    for (const key of ['repo', 'commit', 'path', 'sha256']) assert.ok(!serialized.includes(ref[key]))
  }
  assert.ok(!serialized.includes(restricted.criterion))
  assert.ok(!serialized.includes(result.receipt.input))
  assert.ok(!serialized.includes(result.receipt.competenceMap))
})

test('missing, inaccessible, adulterated and misclassified material fails closed', () => {
  for (const index of [0, 1, 2, 3]) {
    for (const mutate of [
      (catalog, key) => catalog.delete(key),
      (catalog, key) => { catalog.get(key).bytes = null },
      (catalog, key) => { catalog.get(key).bytes[0] ^= 1 },
      (catalog, key) => { catalog.get(key).classification = 'OTHER' }
    ]) {
      const { envelope, catalog } = fixture()
      mutate(catalog, [...catalog.keys()][index])
      assert.throws(() => validate(envelope, catalog))
    }
  }
})

test('reject broken bindings, duplicate criteria, unknown authority and out-of-cutoff dates', () => {
  for (const mutate of [
    e => e.criteria.pop(),
    e => e.criteria.push(e.criteria[0]),
    e => { e.criteria[0].source.criterion = 'demo.restricted' },
    e => { e.criteria[0].source.sha256 = '0'.repeat(64) },
    e => { e.criteria[0].source.path = '../other' },
    e => { e.criteria[0].source.commit = 'f'.repeat(40) },
    e => { e.criteria[0].acceptance.decision = e.criteria[1].acceptance.decision },
    e => { e.criteria[0].acceptance.competence = 'unknown' },
    e => { e.criteria[0].acceptance.version = '2.0.0' },
    e => { e.criteria[0].acceptance.signer = 'unknown' },
    e => { e.criteria[0].acceptance.state = 'REJECTED' },
    e => { e.criteria[0].acceptance.date = '2026-11-21' },
    e => { e.criteria[0].source.cutoff = '2026-02-30' },
    e => { e.cutoff = '2026-11-19' },
    e => { e.criteria[1].classification = 'PUBLIC' },
    e => { e.criteria[0].extra = 'unexpected' },
    e => { e.mode = 'REAL' }
  ]) {
    const { envelope, catalog } = fixture()
    mutate(envelope)
    assert.throws(() => validate(envelope, catalog))
  }
})

test('unresolved mandatory evidence always blocks output', () => {
  for (const status of ['UNKNOWN', 'CONFLICTING']) {
    const { envelope, catalog } = fixture()
    envelope.criteria[1].source.status = status
    assert.throws(() => validate(envelope, catalog), /invalid envelope/)
  }
})
