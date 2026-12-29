import { readFileSync } from 'node:fs'
import { fixture } from './fixtures/fixture.mjs'
import { snapshot, verify } from './calculator.mjs'
import published from './accepted.json' with { type: 'json' }

const candidate = snapshot(fixture())
if (process.argv.includes('--print')) {
  console.log(JSON.stringify(candidate, null, 2))
} else {
  if (Object.keys(published).length) throw new Error('DEV publication must remain empty')
  const saved = JSON.parse(readFileSync(new URL('./fixtures/snapshot.json', import.meta.url)))
  verify(fixture(), saved)
  console.log(saved.manifest)
}
