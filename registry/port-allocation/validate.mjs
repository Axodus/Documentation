import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { createRequire } from 'node:module'

const Ajv = createRequire(import.meta.url)('ajv')
const schema = JSON.parse(readFileSync(new URL('./schema.json', import.meta.url)))
const ajv = new Ajv({ allErrors: true })
ajv.addFormat('date', value => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value)
ajv.addSchema(schema, 'registry')
const cto = 'AXODUS-CTO-DEC-PORT-REGISTRY-01'
const mandate = 'AXODUS-CORE-IMP-PORT-REGISTRY-01'

function shape(ref, value) {
  const validate = ajv.getSchema(ref)
  assert.ok(validate(value), ajv.errorsText(validate.errors))
}

function history(row) {
  for (const [index, event] of row.history.entries()) {
    assert.equal(event.version, index + 1)
    if (index) {
      assert.ok(event.effective >= row.history[index - 1].effective)
      assert.notEqual(row.history[index - 1].state, 'RETIRED')
    }
  }
  for (const key of ['version', 'effective', 'state', 'authority']) {
    assert.equal(row[key], row.history.at(-1)[key])
  }
}

export function validateRegistry(registry, previous) {
  shape('registry', registry)
  assert.equal(registry.nuclei.length, 23)
  const ids = new Set()
  for (const [index, nucleus] of registry.nuclei.entries()) {
    assert.equal(nucleus.nn, String(index).padStart(2, '0'))
    assert.equal(nucleus.id, `11.${nucleus.nn}.00`)
    assert.equal(nucleus.first, 11000 + 100 * index)
    assert.equal(nucleus.last, nucleus.first + 99)
    assert.equal(nucleus.state, index >= 18 ? 'RESERVED_PENDING_RECONCILIATION' : 'RESERVED')
    assert.equal(nucleus.authority, cto)
    assert.ok(nucleus.history.every(event => event.authority === cto))
    history(nucleus)
    ids.add(nucleus.id)
  }
  const products = [...registry.products, ...registry.retired]
  const byId = new Map(products.map(row => [row.id, row]))
  for (const row of products) {
    const nucleus = registry.nuclei[Number(row.nn)]
    assert.ok(nucleus && Number(row.nn) >= 1 && Number(row.nn) <= 17)
    assert.equal(row.owner, nucleus.owner)
    assert.notEqual(row.pp, '00')
    assert.equal(row.id, `11.${row.nn}.${row.pp}`)
    assert.equal(row.reference_port, nucleus.first + Number(row.pp))
    assert.equal(row.state, registry.retired.includes(row) ? 'RETIRED' : 'ALLOCATED')
    assert.ok(!ids.has(row.id), 'duplicate or retired ID')
    assert.ok(row.history.every(event => event.authority === mandate || event.authority === cto))
    history(row)
    ids.add(row.id)
  }
  if (previous) {
    validateRegistry(previous)
    assert.deepEqual(registry.nuclei, previous.nuclei)
    for (const old of [...previous.products, ...previous.retired]) {
      const current = byId.get(old.id)
      assert.ok(current, 'historical ID removed')
      for (const field of ['name', 'owner', 'repository', 'reference_port']) {
        assert.equal(current[field], old[field], 'historical identity changed')
      }
      assert.deepEqual(current.history.slice(0, old.history.length), old.history)
    }
  }
  for (const row of registry.exceptions) {
    assert.equal(row.reference_port, byId.get(row.product_id)?.reference_port)
    assert.equal(row.decision, cto)
  }
}

// Linux-style address coverage model. The caller supplies canonical namespace
// IDs and the IPv6 wildcard's v6-only/dual-stack behavior.
function addressCoverage({ address, dual_stack }) {
  const family = isIP(address)
  assert.ok(family, 'literal bind address required')
  const normalized = family === 6 ? new URL(`http://[${address}]/`).hostname.slice(1, -1) : address
  assert.ok(!dual_stack || normalized === '::', 'dual stack applies to IPv6 wildcard only')
  const mapped = normalized.match(/^::ffff:([0-9a-f]+):([0-9a-f]+)$/)
  if (mapped) {
    const words = mapped.slice(1).map(value => Number.parseInt(value, 16))
    return { family: 4, address: words.flatMap(word => [word >> 8, word & 255]).join('.') }
  }
  return { family, address: normalized, dual_stack }
}

export function conflicts(bindings, registry) {
  const allowed = new Set([...registry.nuclei, ...registry.products].map(row => row.id))
  const taken = new Set()
  const active = []
  for (const binding of bindings) {
    shape('registry#/definitions/binding', binding)
    assert.ok(allowed.has(binding.product_id) && !taken.has(binding.binding_id))
    taken.add(binding.binding_id)
    history(binding)
    const coverage = addressCoverage(binding)
    if (binding.state === 'ACTIVE' || binding.state === 'ALLOCATED') active.push({ binding, coverage })
  }
  const collisions = []
  for (const [index, left] of active.entries()) {
    for (const right of active.slice(index + 1)) {
      const a = left.binding, b = right.binding
      if (a.host_id !== b.host_id || a.network_namespace !== b.network_namespace ||
          a.protocol !== b.protocol || a.published_port !== b.published_port) continue
      const x = left.coverage, y = right.coverage
      const wildcard = x.family === 4 ? '0.0.0.0' : '::'
      if (x.dual_stack || y.dual_stack || (x.family === y.family &&
          [x.address, y.address].includes(wildcard)) ||
          (x.family === y.family && x.address === y.address)) {
        collisions.push([a.binding_id, b.binding_id])
      }
    }
  }
  return collisions
}

// Approval data comes from the custodian, separately from the proposed exception.
export function validateException(exception, bindings, registry, approvedDecisions) {
  shape('registry#/definitions/restricted_exception', exception)
  assert.ok(approvedDecisions.some(approval =>
    approval.decision === exception.decision && approval.authority === exception.authority &&
    approval.exception_id === exception.id && approval.incumbent === exception.incumbent &&
    approval.candidate === exception.candidate && approval.alternative_port === exception.alternative_port &&
    approval.effective === exception.effective), 'exception approval missing')
  const incumbent = bindings.find(binding => binding.binding_id === exception.incumbent)
  const candidate = bindings.find(binding => binding.binding_id === exception.candidate)
  assert.equal(incumbent?.state, 'ACTIVE')
  assert.equal(candidate?.state, 'CONFLICT')
  assert.equal(candidate.exception_id, exception.id)
  assert.notEqual(incumbent.binding_id, candidate.binding_id)
  assert.notEqual(candidate.published_port, exception.alternative_port)
  const attempted = { ...candidate, state: 'ALLOCATED',
    history: candidate.history.map((event, i) =>
      i === candidate.history.length - 1 ? { ...event, state: 'ALLOCATED' } : event) }
  const baseline = bindings.filter(binding => binding !== candidate)
  assert.ok(conflicts([...baseline, attempted], registry).some(pair =>
    pair.includes(incumbent.binding_id) && pair.includes(candidate.binding_id)), 'no incumbent collision')
  const alternative = { ...attempted, published_port: exception.alternative_port }
  assert.ok(!conflicts([...baseline, alternative], registry).some(pair =>
    pair.includes(candidate.binding_id)), 'alternative collides')
}
