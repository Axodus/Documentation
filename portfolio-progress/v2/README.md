# Portfolio progress V2 DEV

Use Node 24 and the repository lockfile. In a clean checkout with dependencies available, run:

```sh
pnpm install --frozen-lockfile
node portfolio-progress/v2/verify.mjs
node --test portfolio-progress/v2/verify.test.mjs
```

The verification and tests are offline. Use `node portfolio-progress/v2/verify.mjs --print` to inspect the reproducible fixture without overwriting it. The fixture generator expands the frozen synthetic registry into one criterion per applicable level. The criterion key encodes capability, dimension and level. Evidence references, reviewer and dates are synthetic. Input and output hashes use UTF-8 JSON with recursively sorted object keys and preserved array order. The calculator hash covers source bytes.

The viewer reads only accepted.json. DEV requires this file to stay empty. The tests inject a synthetic acceptance in memory. The saved fixture is outside the viewer import graph. Before any real assessment, freeze the definitive registry, criteria, evidence rules and authorities. Add reviewed publication records and verify the corresponding snapshots in CI before enabling real consumption. The current validator accepts synthetic evidence only. No operational authority follows from a score.
