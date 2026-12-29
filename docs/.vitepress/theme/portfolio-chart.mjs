import historical from './portfolio-v1.json' with { type: 'json' }
import published from '../../../portfolio-progress/v2/accepted.json' with { type: 'json' }

import { canonical } from '../../../portfolio-progress/v2/canonical.mjs'

export function historicalChart() {
  return { ...historical, version: 'v1' }
}

async function digest(value) {
  const bytes = new TextEncoder().encode(canonical(value))
  const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function chart(record = published) {
  try {
    // Verify and render the same copy across the asynchronous digest calls.
    const { acceptance, snapshot } = structuredClone(record)
    if (acceptance?.status !== 'ACCEPTED' || !snapshot ||
        acceptance.kind !== snapshot.input.kind ||
        !['SYNTHETIC', 'PUBLIC'].includes(acceptance.kind) ||
        snapshot.input.version !== '2.0.0') return historicalChart()

    const [input, output] = await Promise.all([digest(snapshot.input), digest(snapshot.output)])
    if (input !== acceptance.input || input !== snapshot.manifest.input ||
        output !== acceptance.output || output !== snapshot.manifest.output) return historicalChart()

    const { programs, portfolio } = snapshot.output
    return {
      version: snapshot.input.kind === 'SYNTHETIC' ? 'Synthetic v2' : 'v2',
      date: snapshot.input.cutoff,
      average: portfolio.percent,
      nuclei: programs.map(({ name, percent }) => ({
        name, score: Number(percent), internalScore: percent + '%', readiness: '', boundary: ''
      }))
    }
  } catch {
    // Missing Web Crypto or malformed data must never expose a candidate.
    return historicalChart()
  }
}
