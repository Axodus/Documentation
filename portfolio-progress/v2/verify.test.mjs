import test from 'node:test'
import assert from 'node:assert/strict'
import { mean, fraction, calculate, population, weights, registry, snapshot, verify } from './calculator.mjs'
import { fixture } from './fixtures/fixture.mjs'
import { chart } from '../../docs/.vitepress/theme/portfolio-chart.mjs'
import ledger from '../../docs/.vitepress/theme/portfolio-milestones.json' with { type: 'json' }

test('V2-03 normalizes each capability before averaging', () => {
  const result = calculate(fixture())
  assert.deepEqual(result.capabilities.slice(0, 2).map(c => c.exact), ['19/20', '1/1'])
  assert.deepEqual(result.programs[0], { name: 'Core', exact: '39/40', percent: '97.5000' })
  assert.equal(result.portfolio.exact, '679/680')
})

test('isolated higher levels never promote a missing prerequisite', () => {
  for (let gap = 0; gap < 4; gap++) {
    const matrix = fixture()
    matrix.rows[gap].state = 'PENDING_ACCEPTANCE'
    assert.equal(calculate(matrix).capabilities[0].levels.Research, gap)
  }
})

test('reject invalid evidence and incomplete or duplicate criteria', () => {
  for (const change of [
    ...['UNKNOWN', 'CONFLICT', 'EVIDENCE_UNAVAILABLE', 'EVIDENCE_CONFLICT', 'NOT_APPLICABLE']
      .map(state => row => { row.state = state }),
    row => { row.date = '2026-02-30' },
    row => { row.date = '2026-11-21' },
    row => { row.criterion = 'unknown' },
    row => { row.evidence = '' },
    row => { row.authority = 'unknown' },
    row => { row.classification = 'PRIVATE' }
  ]) {
    const matrix = fixture()
    change(matrix.rows[0])
    assert.throws(() => calculate(matrix))
  }
  const matrix = fixture()
  matrix.rows.push(matrix.rows[0])
  assert.throws(() => calculate(matrix))
  matrix.rows.splice(0, 2)
  assert.throws(() => calculate(matrix))
})

test('empty capability and program denominators fail independently of the config pin', () => {
  assert.throws(() => fraction(0n, 0n), /empty denominator/)
  assert.throws(() => mean([]), /empty denominator/)
})

test('reject changes to frozen population, weights, IDs and denominators', () => {
  for (const mutate of [
    c => { c.weights.Research = 0 },
    c => { c.weights.Research++; c.weights.Integration-- },
    c => { c.population.pop() },
    c => { c.registry.capabilities[1].id = c.registry.capabilities[0].id },
    c => { c.registry.capabilities.pop() },
    c => { c.registry.capabilities[0].exclude = Object.fromEntries(Object.keys(weights).map(k => [k, true])) }
  ]) {
    const config = structuredClone({ population, weights, registry })
    mutate(config)
    assert.throws(() => calculate(fixture(), config))
  }
})

test('reproduction detects input, manifest and output tampering', () => {
  const matrix = fixture()
  const saved = snapshot(matrix)
  verify(matrix, saved)
  for (const section of ['input', 'output', 'manifest']) {
    const changed = structuredClone(saved)
    changed[section].extra = true
    assert.throws(() => verify(matrix, changed))
  }
  matrix.rows[0].state = 'REJECTED'
  assert.throws(() => verify(matrix, saved))
})

test('only separately accepted snapshots move the chart in isolation', async () => {
  const original = await chart()
  assert.equal(original.average, '71.6')
  assert.equal(original.date, '2026-11-20')
  assert.equal(original.nuclei.length, 15)
  assert.equal(ledger.milestones.length, 30)
  const candidate = snapshot(fixture())
  const acceptance = { status: 'ACCEPTED', kind: 'SYNTHETIC', ...candidate.manifest }
  const view = await chart({ snapshot: candidate, acceptance })
  assert.equal(view.version, 'Synthetic v2')
  assert.equal(view.nuclei[0].score, 97.5)
  assert.equal(view.nuclei.length, 17)
  const changed = fixture()
  changed.rows[0].state = 'REJECTED'
  const next = snapshot(changed)
  assert.deepEqual(await chart({ snapshot: next, acceptance }), original)
  assert.deepEqual(await chart({ snapshot: next }), original)
  assert.notEqual(await chart({ snapshot: next, acceptance: { ...acceptance, ...next.manifest } }).average, view.average)
  assert.deepEqual(await chart({ snapshot: candidate, acceptance, milestones: [...ledger.milestones, { id: 'new' }] }), view)
  assert.deepEqual(await chart(), original)
})

test('stale acceptance and manifest cannot authorize altered input or output', async () => {
  const candidate = snapshot(fixture())
  const acceptance = { status: 'ACCEPTED', kind: 'SYNTHETIC', ...candidate.manifest }
  const fallback = await chart()
  for (const mutate of [
    copy => { copy.output.portfolio.percent = '12.0000' },
    copy => { copy.output.programs[0].percent = '12.0000' },
    copy => { copy.input.cutoff = '2026-12-01' },
    copy => { copy.input.matrix = 'changed' },
    copy => { delete copy.manifest }
  ]) {
    const copy = structuredClone(candidate)
    mutate(copy)
    assert.deepEqual(await chart({ snapshot: copy, acceptance }), fallback)
  }
  const pending = chart({ snapshot: candidate, acceptance })
  candidate.output.portfolio.percent = '12.0000'
  assert.equal((await pending).average, '99.8529')
  assert.deepEqual(await chart(null), fallback)
  assert.deepEqual(await chart({ snapshot: candidate, acceptance: { ...acceptance, status: 'PENDING' } }), fallback)
})
