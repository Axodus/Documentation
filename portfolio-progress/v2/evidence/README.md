# Evidence contract DEV 1.0.0

Run `node --test portfolio-progress/v2/evidence/validate.test.mjs` with the locked dependencies available. The validator consumes the synthetic envelope and an independent, trusted in-memory catalog indexed by repository, commit and path. Both source and decision bytes must match their SHA-256 and the expected canonical JSON. The decision binds the entire source and acceptance terms to the criterion. The catalog supplies classification. Supplied paths never reach the filesystem.

Only the projection is suitable for public use. The receipt includes a fingerprint of the complete input and stays with its custodian. The calculator commit identifies the unchanged V2 implementation. The receipt identifies the validator by its source digest. Hashes use UTF-8 canonical JSON for records and raw bytes for files.

The synthetic map tests competence and signer matching. It provides no identity authentication or ratification. Real inputs are blocked until the registry, competence map, authorized source resolution and identity checks are separately approved. This module produces no score or accepted snapshot.
