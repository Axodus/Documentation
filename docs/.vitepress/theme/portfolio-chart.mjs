import historical from './portfolio-v1.json' with { type: 'json' }
import published from '../../../portfolio-progress/v2/accepted.json' with { type: 'json' }

// The publication record is separate from the candidate. CI verifies its hashes.
export function chart({ acceptance, snapshot } = published) {
  if (acceptance?.status !== 'ACCEPTED' || !snapshot ||
      acceptance.input !== snapshot.manifest.input || acceptance.output !== snapshot.manifest.output ||
      acceptance.kind !== snapshot.input.kind) {
    return { ...historical, version: 'v1' }
  }
  const { programs, portfolio } = snapshot.output
  return {
    version: snapshot.input.kind === 'SYNTHETIC' ? 'Synthetic v2' : 'v2',
    date: snapshot.input.cutoff,
    average: portfolio.percent,
    nuclei: programs.map(({ name, percent }) => ({
      name, score: Number(percent), internalScore: percent + '%', readiness: '', boundary: ''
    }))
  }
}
