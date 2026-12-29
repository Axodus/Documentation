import { registry, weights } from '../calculator.mjs'

export function fixture() {
  const cutoff = '2026-11-20'
  const rows = []
  for (const { id, exclude } of registry.capabilities) {
    for (const dimension of Object.keys(weights)) {
      if (Object.hasOwn(exclude, dimension)) continue
      for (const level of registry.criteria.levels) {
        const criterion = [id, dimension, level].join('/')
        rows.push({
          criterion, state: id === 'Core-a' && dimension === 'Production Readiness' ? 'NOT_STARTED' : 'ACCEPTED',
          evidence: 'fixture:' + criterion, classification: 'SYNTHETIC', authority: 'fixture-reviewer',
          acceptance: 'review:' + criterion, date: cutoff, environment: 'DEV', scope: 'synthetic', blockers: []
        })
      }
    }
  }
  return { version: '2.0.0', cutoff, rows }
}
