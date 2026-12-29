import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { canonical } from '../canonical.mjs'
import schema from './schema.json' with { type: 'json' }
import map from './competences.json' with { type: 'json' }

const Ajv = createRequire(import.meta.url)('ajv')
const valid = new Ajv().compile(schema)
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const hash = value => sha(canonical(value))
const fileHash = path => sha(readFileSync(new URL(path, import.meta.url)))

function check(condition, reason) {
  if (!condition) throw new Error(reason)
}

function date(value) {
  return Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
}

function resolve(catalog, ref, classification, expected) {
  const entry = catalog.get(canonical([ref.repo, ref.commit, ref.path]))
  check(entry && Buffer.isBuffer(entry.bytes), 'source unavailable')
  check(entry.classification === classification, 'custody mismatch')
  check(sha(entry.bytes) === ref.sha256, 'digest mismatch')
  check(entry.bytes.equals(Buffer.from(canonical(expected))), 'broken criterion or decision binding')
}

// Only the synthetic catalog is supported. Real assessment requires a separate release.
export function validate(envelope, catalog) {
  check(envelope?.mode === 'SYNTHETIC_DEV' && map.mode === 'SYNTHETIC_DEV' &&
    map.frozen === false, 'real assessment blocked')
  check(valid(envelope) && date(envelope.cutoff), 'invalid envelope')
  const required = new Set(map.competences.flatMap(c => c.criteria))
  const seen = new Set()
  const publicRows = []
  for (const row of envelope.criteria) {
    const { criterion, classification, source, acceptance } = row
    check(!seen.has(criterion) && required.has(criterion), 'duplicate or unknown criterion')
    seen.add(criterion)
    const provenance = { criterion: source.criterion, scope: source.scope,
      cutoff: source.cutoff, status: source.status }
    check(source.criterion === criterion && date(source.cutoff) && date(acceptance.date) &&
      source.cutoff <= acceptance.date && acceptance.date <= envelope.cutoff, 'invalid scope or date')
    const { decision, ...terms } = acceptance
    const authority = map.competences.find(c => c.id === terms.competence)
    check(authority && authority.signer === terms.signer && authority.criteria.includes(criterion) &&
      map.version === terms.version, 'unknown authority')
    resolve(catalog, source, classification, provenance)
    resolve(catalog, decision, classification, { criterion, source, ...terms })
    if (classification === 'PUBLIC') publicRows.push(row)
  }
  check(seen.size === required.size, 'missing required evidence')
  const metadata = {
    mode: 'SYNTHETIC_DEV', status: 'STRUCTURAL_ONLY_UNRATIFIED', cutoff: envelope.cutoff,
    schema: { version: envelope.version, sha256: fileHash('./schema.json') },
    calculator: { version: '2.0.0', commit: '0483ca34e737699cb4977e3083b20736b5636328',
      sha256: fileHash('../calculator.mjs') },
    validator: { version: '1.0.0', sha256: fileHash('./validate.mjs') }
  }
  const projection = { ...metadata, criteria: publicRows }
  // The full input and competence map hashes stay in the restricted receipt.
  return {
    projection,
    receipt: { ...metadata, competenceMap: hash(map), input: hash(envelope), output: hash(projection) }
  }
}
