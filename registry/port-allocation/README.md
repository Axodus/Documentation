# Axodus port allocation registry · DEV 1.0.0

Dom Ramiro owns the registry. Mariana prepared this local DEV delivery under
`AXODUS-CORE-IMP-PORT-REGISTRY-01`, with technical review by Eliézer.
`AXODUS-CTO-DEC-PORT-REGISTRY-01` defines the convention and PR01–PR10.

- Population baseline is `511ee8421e40f652aaf9357790cfd6fa3357c40c`, file
  `portfolio-progress/v2/population.json`.
- Documentation baseline is `bb225311e4657c6df4b0196b4d233877ff49e47f`, files
  `docs/overview/ecosystem-overview.md` and `docs/overview/product-map.md`.
- NN 00 reserves shared infrastructure. NN 01–17 follow the authorized numbering.
  NN 18–22 await reconciliation and 23–99 remain free. These reservations have
  no effect on Portfolio V2.
- `11.NN.00` identifies the nucleus. PP 01–99 identifies a product within it.
  Reference port equals `11000 + 100 × NN + PP` and indicates the preferred
  principal endpoint. Service target and published ports are independent.

## Initial PP inventory and gaps

| Identity | Product | Owner | Evidence and disposition |
| --- | --- | --- | --- |
| 11.02.01 | WhiteRabbit | Trading | Allocated for DEV registry review, reference port 11201. The Trading decision names the official strategy product. The Documentation milestone ledger records the gated DEV runtime. |
| NN 08 | Sentinel / Compass | Sentinel | NN reserved. The reviewed sources describe the Sentinel branded surface and identify Compass as its qualification service. They do not establish a separate PP identity for Compass or a separately named product within NN 08. |
| NN 09 | Mining dashboard and offers | Mining | The user-facing products document lists candidate product types. Each concrete product still needs canonical identity and evidence. |
| All other NN | No PP allocation | Respective nucleus | The reviewed baselines establish domains and responsibilities. Additional PP assignments require an explicit product identity, owner and documented state. |

Pinned paths for WhiteRabbit are in `registry.json`. Scope decisions used
`Axodus/Sentinel@e83dcba37c7aefa685b4202cac20c7abf1938e5f:docs/CONSUMER-API.md`
and `Axodus/Documentation@bb225311e4657c6df4b0196b4d233877ff49e47f:docs/mining/user-facing-products.md`.
Trading Core is headless infrastructure. Dashboards, APIs, workers, containers,
replicas, adapters and external providers do not consume additional PP IDs.
Dedicated infrastructure belongs with the consuming product. NN 00 covers only
genuinely shared infrastructure.

## Custody and transitions

Documentation holds the public-safe catalog and schemas. The authorized
`Axodus/.github-private` custodian holds actual bindings, host and namespace
identifiers, evidence and exceptions. No restricted records were materialized
for this delivery. Empty exceptions mean no confirmed conflicts in this packet.
The availability of reference ports has not been established.

A binding references a product (or a nucleus administrative identity for its
services), a subordinate service and an instance. Environment is descriptive.
Collisions cross environments when the effective namespace is shared. Supply
the canonical host and network namespace IDs and actual IPv6 wildcard behavior
to the offline checker. It models exclusive TCP/UDP binds. Shared-socket options,
NAT and platform-specific behavior require separate evidence.

An incumbent keeps its binding. A conflicting candidate records CONFLICT
and links the restricted exception decision. The exception can record an
approved alternative port. The validator compares with a separately supplied
custodian approval and checks the alternative against the provided inventory.
ACTIVE requires verified operational evidence and separate authority.

Preserve retired IDs as tombstones with append-only histories. Validate against
the last accepted registry to catch deletion, reassignment or truncated history.
Changes to ownership policy, reservations or exceptions require a versioned
authority decision. This DEV packet grants no operational authority.

## Reproduction

From the repository root with the existing locked Ajv dependency available:

```sh
node --test registry/port-allocation/validate.test.mjs
(cd registry/port-allocation && sha256sum -c SHA256SUMS)
```

The worktree on this host used `NODE_PATH=../Documentation/node_modules` from
its root. The tests use synthetic bindings and decisions. They do not open sockets.

## PR01–PR10 receipt

| Check | DEV evidence and limit |
| --- | --- |
| PR01 | Schema and tests enforce two digits and reserve PP00. |
| PR02 | Validator checks every nucleus range and allocated reference port. |
| PR03 | Tests reject duplicate and reused retired IDs and truncated history. Longitudinal checks require the prior accepted registry. |
| PR04 | Each product has one owner matching its nucleus. WhiteRabbit ownership has pinned evidence. |
| PR05 | Distinct contracts for nucleus, product and binding. Binding includes service, environment, host, namespace and instance. |
| PR06 | Synthetic collision cases cover IPv4 and IPv6 wildcards, dual stack, mapped addresses, host, namespace and TCP/UDP. No effective inventory was inspected. |
| PR07 | Exception fixture preserves incumbent and rejects an unapproved candidate override. No actual conflicts are asserted. |
| PR08 | DEV reservations and WhiteRabbit allocation reference the CTO decision and implementation mandate. Restricted exception approval is tested with synthetic data only. |
| PR09 | Versioned schema, pinned sources, scoped Git diff and SHA-256 manifest. Recovery from Git requires repository access. |
| PR10 | Public schema forbids extra topology fields in actual catalog rows. Only synthetic bindings exist in tests. Restricted custody is a documented design. |

Review scope is documentary DEV acceptance by Dom Ramiro and Eliézer, via
Fiote. No host, port binding, firewall, DNS, credential or service was changed.
