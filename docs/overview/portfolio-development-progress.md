---
schema_version: "1.0.0"
document_id: "CORE-GDE-021"
aliases: []
document_type: "GUIDE"
title: "Portfolio Development Progress"
summary: "Explains how Axodus tracks development milestones and measures accepted portfolio capabilities."
version: "1.0.0"
publication_status: "DRAFT"
document_state: "CURRENT"
maturity_level: "D2"
authority_scope: "AXODUS"
authority_level: "PORTFOLIO"
author: "Axodus Core"
owner: "Axodus Core"
maintainer: "Documentation Maintainer"
technical_reviewers: ["Portfolio Methodology Reviewer"]
business_reviewers: ["Portfolio Documentation Reviewer"]
security_reviewers: ["Security Reviewer"]
approver: null
created_date: "2026-09-26"
last_updated: "2026-12-02"
last_reviewed: null
review_cycle: "QUARTERLY"
next_review: "2026-12-26"
supersedes: []
relationships: [{type: "RELATES_TO", target: "CORE-GDE-003"}]
related_epics: ["AXODUS-PORTFOLIO-REQ-01"]
related_requirements: []
related_adrs: []
related_cores: ["AXODUS"]
implementation_refs: [{repository: "Axodus/Documentation", path: "docs/overview/portfolio-development-progress.md", ref: "main", kind: "SOURCE", environment: "LOCAL"}]
production_gate_impact: "PRESERVES_CLOSED"
---

# Portfolio Development Progress

## How development milestones are tracked

The [development milestones on the home page](/#portfolio-milestones-title)
show what changed in each program, the scope of the evidence, and what comes
next. A milestone is a discrete result such as an agreed specification, a
working component, a recorded validation, or a decision on a review. A single
workstream can produce several milestones as it advances.

| Stage | Evidence required |
| --- | --- |
| Defined | A versioned requirement, decision, or specification with a concrete scope. |
| Implemented | Versioned working code, documentation, or another deliverable at the stated scope. |
| Validated | A recorded result that identifies what was checked and in which environment. |
| Under review | A submitted deliverable and a record of the applicable review still in progress. |
| Accepted | A recorded acceptance decision from the responsible owner for the stated scope. |

The daily review checks each program's plans, issues, pull requests, commits,
handoffs, and validation records. For each qualifying result, the reviewer
records a stable identifier, program, result or report date, stage, outcome, next step, and
public evidence link. Use a permanent link to a commit or a dated decision for
the change being described. Keep an outcome in the ledger once for each
distinct transition, even if several changes or reports describe it. If later
evidence corrects or supersedes a result, record the correction and link its
source. Use commit volume and routine maintenance to find evidence during the
review. Publish them as milestones only when they deliver a specific result.

Public entries cite public evidence and use the scope stated in that evidence.
Record gaps in source access and unpublished findings in internal reporting.
The date on the home page is the cutoff for the latest published evidence
review. An empty program view means the public ledger has no qualifying entry
for that program. The ledger begins with selected November and December 2026
results and expands with each published update.

Milestones show direction and intermediate results alongside the v1 capability
baseline. A milestone may inform a future v1 assessment when its evidence
satisfies the criteria for an accepted capability in that method. The
milestone ledger assigns no numeric points or completion estimates.

## Canonical baseline

The deterministic development-progress methodology is adopted as canonical under
`axodus-portfolio-development-progress/v1` following formal CTO acceptance.
The historical 56.8% figure is retired as the current measurement and preserved
solely for migration history. This score is a development evidence metric, not a
production-readiness, financial-authority, or runtime execution claim.

## Last verified v1 capability score

- **Portfolio**: **71.6%** (canonical internal: 71.5633%)
- **ACS**: **61.8%** (canonical internal: 61.8000%)
- **Trading**: **70.9%** (canonical internal: 70.9000%)
- Repository evidence inventory: 18 repositories.
- Canonical scoring population: 15 nuclei at equal exact weight `1/15`.
- Institutional remains included in the population.

The complete generated matrix, ACS and Trading traces, migration comparison,
validation record, and hashes are maintained in the local Axodus coordination
workspace under `.instructions/portfolio_progress_*`. The Documentation
Overview is a downstream reader and never a scoring input.

The 20 November 2026 review generated repository-fingerprint manifest
(`207ea8746b31512127520877fceb311aad511b730de5b58e098ada275ad310c0`) while preserving every capability state. The deterministic
result remains 71.5633% internally / 71.6% displayed; ACS remains 61.8% and
Trading 70.9%, with `changedPrograms: []`.

The review separately audited activity from 6 through 20 November and the weekly
period from 13 through 20 November. It observed BBA-Agency specification and RAG
work, Defi and Governance local experiments, nested Neurons verifier hardening,
six Institutional manuscript-revision commits, and three Trading DEV Futures P0
commits. AxodusAPP dependency updates were present on refs outside checked-out
`static`. Trading also retains two local untracked WLD Absorption specification
files. These are activity findings, not score transitions; CRO and CTO reviews
remain pending where applicable.

## What the score measures

The score aggregates capability states across Research, Requirements and Scope,
Architecture and Contracts, Implementation, Validation, Integration, Operational
Readiness, and Production Readiness. Each dimension has a frozen v1 weight.
Capability and program weights are explicit. Calculations use exact rational
arithmetic internally; rounding occurs only when displaying the result.

Missing evidence is distinct from `NOT_STARTED`. Ambiguous or conflicting
required evidence fails the calculation instead of being assigned a guessed
percentage. Blockers affect only their declared capabilities and dimensions.
Research, POCs, and provider evaluations do not automatically increase
implementation or integration progress.

## Evidence and limitations

The manifest records repository revisions, worktree fingerprints, capability
states, evidence paths and hashes, blockers, methodology hash, and input-manifest
hash. Reproduction does not require an LLM or network access.

All 18 repositories were inspected. AgentsAI, `.github`, and `.github-private`
provide coordination or supporting evidence and have no standalone program
weight. Institutional is scored from its repository evidence and remains in the
15-program denominator.

The current root coordination guide validator reports 65 marker/link defects,
down from 69 after Governance submodule cleanup. They are classified
as non-scoring coordination-quality defects under v1 because they are not
frozen product capability acceptance criteria. Generated Documentation reports
are outputs, not scoring inputs.

No production deployment, live trading, financial execution, wallet signing,
treasury movement, settlement, payout, minting, provider adoption, or on-chain
write is authorized by this score or its calculation.
