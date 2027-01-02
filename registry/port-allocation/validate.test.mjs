import assert from 'node:assert/strict'
import test from 'node:test'
import { conflicts, validateException, validateRegistry } from './validate.mjs'
import registry from './registry.json' with { type: 'json' }

test('presidential NN list, ownership, PP reservation and formula', () => {
  validateRegistry(registry)
  assert.deepEqual(registry.nuclei.map(n => n.name), [
    'Shared infrastructure', 'Governance', 'Trading', 'Core', 'Documentation',
    'AxodusAPP', 'ACS', 'Business', 'Sentinel', 'Mining', 'DEX', 'DeFi', 'Marketplace',
    'Academy', 'BBA-Agency', 'Lottery', 'Institutional', 'Labs', 'Runtime',
    'Treasury', 'Tokenomics', 'Accountability', 'Security'
  ])
  for (const alter of [
    row => { row.pp = '1' }, row => { row.pp = '00' }, row => { row.reference_port++ },
    row => { row.owner = 'Core' }, row => { row.host_id = 'fixture' },
    row => { row.authority = row.history[0].authority = 'unrecognized' }
  ]) {
    const candidate = structuredClone(registry)
    alter(candidate.products[0])
    assert.throws(() => validateRegistry(candidate))
  }
})

test('retirement retains the ID and cannot be reversed or truncated', () => {
  const candidate = structuredClone(registry)
  const retired = candidate.products.pop()
  retired.state = 'RETIRED'
  retired.version++
  retired.history.push({ ...retired.history[0], version: 2, state: 'RETIRED' })
  candidate.retired.push(retired)
  validateRegistry(candidate, registry)
  assert.throws(() => validateRegistry(registry, candidate))
  candidate.products.push(registry.products[0])
  assert.throws(() => validateRegistry(candidate), /duplicate/)
  assert.throws(() => validateRegistry({ ...registry, products: [] }, registry), /historical ID/)
})

function binding(overrides = {}) {
  const state = 'ACTIVE', authority = 'fixture-only', effective = '2027-01-02'
  return {
    binding_id: 'incumbent', product_id: '11.02.01', service_id: 'api',
    environment: 'DEV', host_id: 'fixture-host', network_namespace: 'fixture-net',
    instance_id: 'one', address: '0.0.0.0', dual_stack: false, protocol: 'TCP',
    target_port: 8800, published_port: 11201, evidence: 'fixture',
    exception_id: null, owner: 'Trading', state, authority, effective, version: 1,
    history: [{ state, authority, effective, version: 1 }], ...overrides
  }
}

test('namespace, protocol, wildcard and address overlap', () => {
  const cases = [
    ['0.0.0.0', false, '127.0.0.1', {}, true],
    ['::', true, '127.0.0.1', {}, true],
    ['::', false, '127.0.0.1', {}, false],
    ['::', false, '::1', {}, true],
    ['::1', false, '0:0:0:0:0:0:0:1', {}, true],
    ['127.0.0.1', false, '::ffff:127.0.0.1', {}, true],
    ['127.0.0.1', false, '127.0.0.2', {}, false],
    ['0.0.0.0', false, '127.0.0.1', { protocol: 'UDP' }, false],
    ['0.0.0.0', false, '127.0.0.1', { network_namespace: 'isolated' }, false],
    ['0.0.0.0', false, '127.0.0.1', { host_id: 'other' }, false],
    ['0.0.0.0', false, '127.0.0.1', { environment: 'PROD' }, true]
  ]
  for (const [address, dual_stack, remote, overrides, collision] of cases) {
    const rows = [binding({ address, dual_stack }), binding({
      binding_id: 'candidate', instance_id: 'two', address: remote, ...overrides
    })]
    const stable = structuredClone(rows)
    assert.deepEqual(conflicts(rows, registry), collision ? [['incumbent', 'candidate']] : [])
    assert.deepEqual(rows, stable)
  }
})

test('exception requires a scoped decision and leaves the incumbent intact', () => {
  const incumbent = binding()
  const candidate = binding({ binding_id: 'candidate', instance_id: 'two',
    state: 'CONFLICT', exception_id: 'fixture-exception',
    history: [{ ...incumbent.history[0], state: 'CONFLICT' }] })
  const exception = { id: 'fixture-exception', incumbent: 'incumbent', candidate: 'candidate',
    decision: 'fixture-decision', authority: 'fixture-owner', effective: '2027-01-02',
    evidence: 'fixture', alternative_port: 11202 }
  const approval = { ...exception, exception_id: exception.id }
  const rows = [incumbent, candidate]
  const stable = structuredClone(rows)
  assert.throws(() => validateException(exception, rows, registry, []), /approval missing/)
  assert.throws(() => validateException({ ...exception, alternative_port: 11203 }, rows, registry, [approval]),
    /approval missing/)
  validateException(exception, rows, registry, [approval])
  assert.deepEqual(rows, stable)
})
