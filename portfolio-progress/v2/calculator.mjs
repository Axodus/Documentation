import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const Ajv = createRequire(import.meta.url)('ajv')
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const schema = read('schemas/matrix.schema.json')
const valid = new Ajv().compile(schema)
export const population = read('population.json')
export const weights = read('weights.json')
export const registry = read('fixtures/registry.json')
const dimensions = Object.keys(weights)
const version = '2.0.0'

function requireValid(condition, reason) {
  if (!condition) throw new Error(reason)
}

function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']'
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}'
  }
  return JSON.stringify(value)
}

export const digest = value => createHash('sha256').update(canonical(value)).digest('hex')

export function fraction(n, d) {
  requireValid(d > 0n, 'empty denominator')
  let a = n, b = d
  while (b) [a, b] = [b, a % b]
  return [n / a, d / a]
}

export function mean(values) {
  const [n, d] = values.reduce(([a, b], [c, e]) => fraction(a * e + c * b, b * e), [0n, 1n])
  return fraction(n, d * BigInt(values.length))
}

function display([n, d]) {
  const units = (n * 1000000n + d / 2n) / d
  return { exact: n + '/' + d, percent: units / 10000n + '.' + String(units % 10000n).padStart(4, '0') }
}

function date(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
}

export function calculate(matrix, config = { population, weights, registry }) {
  requireValid(digest(config) === '21dcbd1869b6c5382c5b2f619a6beb22f259af8322a6d959db2e79b6c2d03344' && digest(config) === digest({ population, weights, registry }), 'configuration changed')
  requireValid(population.length === 17 && new Set(population).size === 17, 'population')
  requireValid(dimensions.length === 8 && Object.values(weights).every(w => Number.isInteger(w) && w > 0) &&
    Object.values(weights).reduce((a, b) => a + b) === 100, 'weights')
  requireValid(valid(matrix) && date(matrix.cutoff), 'matrix schema or cutoff')
  const rows = new Map()
  for (const row of matrix.rows) {
    requireValid(!rows.has(row.criterion) && date(row.date) && row.date <= matrix.cutoff &&
      row.authority === registry.criteria.authority && row.evidence === 'fixture:' + row.criterion &&
      row.acceptance === 'review:' + row.criterion && row.scope === 'synthetic', 'invalid evidence or duplicate')
    rows.set(row.criterion, row.state)
  }
  const ids = new Set()
  const scores = new Map(population.map(name => [name, []]))
  const capabilities = []
  for (const { id, program, exclude } of registry.capabilities) {
    requireValid(!ids.has(id) && scores.has(program) && /^[\w-]+$/.test(id), 'ownership')
    ids.add(id)
    for (const [key, rule] of Object.entries(exclude)) {
      requireValid(dimensions.includes(key) && rule.reason && rule.approval, 'invalid exclusion')
    }
    let credit = 0n, weight = 0n
    const levels = {}
    for (const dimension of dimensions) {
      if (Object.hasOwn(exclude, dimension)) {
        levels[dimension] = 'NOT_APPLICABLE'
        continue
      }
      let level = 0
      for (const [i, label] of registry.criteria.levels.entries()) {
        const key = [id, dimension, label].join('/')
        requireValid(rows.has(key), 'missing criterion')
        if (level === i && rows.get(key) === 'ACCEPTED') level++
        rows.delete(key)
      }
      levels[dimension] = level
      credit += BigInt(weights[dimension] * level)
      weight += BigInt(weights[dimension])
    }
    const score = fraction(credit, weight * 4n)
    capabilities.push({ id, program, levels, ...display(score) })
    scores.get(program).push(score)
  }
  requireValid(!rows.size, 'unknown criterion')
  const averages = population.map(name => mean(scores.get(name)))
  return { capabilities, programs: population.map((name, i) => ({ name, ...display(averages[i]) })),
    portfolio: display(mean(averages)) }
}

export function snapshot(matrix) {
  const output = calculate(matrix)
  const input = { version, cutoff: matrix.cutoff, kind: 'SYNTHETIC', population: digest(population),
    weights: digest(weights), registry: digest(registry), schema: digest(schema), matrix: digest(matrix),
    calculator: createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex') }
  return { input, output, manifest: { input: digest(input), output: digest(output) } }
}

export function verify(matrix, saved) {
  requireValid(digest(snapshot(matrix)) === digest(saved), 'snapshot mismatch')
}
