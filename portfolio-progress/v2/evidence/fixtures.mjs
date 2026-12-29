import { createHash } from 'node:crypto'
import { canonical } from '../canonical.mjs'

// In-memory synthetic custody. No paths are opened from the submitted envelope.
export function fixture() {
  const cutoff = '2026-11-20'
  const catalog = new Map()
  const criteria = ['PUBLIC', 'RESTRICTED'].map(classification => {
    const criterion = 'demo.' + classification.toLowerCase()
    const repo = 'fixture/' + classification.toLowerCase()
    const commit = (classification === 'PUBLIC' ? 'a' : 'b').repeat(40)
    function register(path, record) {
      const bytes = Buffer.from(canonical(record))
      const sha256 = createHash('sha256').update(bytes).digest('hex')
      catalog.set(canonical([repo, commit, path]), { classification, bytes })
      return { repo, commit, path, sha256 }
    }
    const provenance = { criterion, scope: 'synthetic DEV', cutoff, status: 'AVAILABLE' }
    const source = { ...provenance, ...register('evidence/' + criterion, provenance) }
    const terms = { state: 'ACCEPTED', competence: 'fixture-review', version: '1.0.0',
      signer: 'fixture-reviewer', date: cutoff }
    const decision = register('decisions/' + criterion, { criterion, source, ...terms })
    return { criterion, classification, source, acceptance: { ...terms, decision } }
  })
  return { envelope: { version: '1.0.0', mode: 'SYNTHETIC_DEV', cutoff, criteria }, catalog }
}
