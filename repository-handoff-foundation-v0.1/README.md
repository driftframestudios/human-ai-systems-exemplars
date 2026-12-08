# Repository Handoff Foundation v0.1

This working bundle gives a clean repository a source-neutral landing frame:
a future owner and authorized AI collaborator can orient, keep one current
Issue visible, receive actual site source, and reconcile the next foundation
move from repository-held context.

The bundle stays intentionally small. It carries modules for orientation,
Concept Nursery, threadkeeping, and references, plus a source-awaiting profile
and an Issue route. A plan-confirmed, create-only installer can
place absent foundation files while receiving-owner content remains current.
A separate plan-confirmed materializer can create the route's missing GitHub
labels, milestones, and Issues, resolve their repository-local links, and
record the resulting coordinates while preserving owner work observed before
finalization.
Received source supplies the runtime, package manager, lockfile, routes,
visual direction, and application behavior.

Status: `working`. Evidence from the first live receiving exercise can guide a
revision before a later version claims broader fit.

<a id="start-with-the-three-authorities"></a>
## Start with the authorities

| Authority | Path | Job |
| --- | --- | --- |
| Foundation manifest | [`foundation.manifest.json`](foundation.manifest.json) | Declares each schema authority, installable source, and Issue seed; binds their source bytes with SHA-256; and names every selected profile, destination, activation condition, owner, collision policy, and verification policy |
| Source-awaiting profile | [`profiles/source-awaiting.profile.json`](profiles/source-awaiting.profile.json) | Selects the modules and records the human-held decisions plus one next owner action |
| Issue-route seed | [`issue-route/source-awaiting.seed.example.json`](issue-route/source-awaiting.seed.example.json) | Supplies semantic labels, milestones, current front, Issues, typed relation closure, acceptance, authority, next receivers, and body-source digests |

The JSON documents above are the sole executable authorities. Their `.yaml`
companions are deterministic readability projections whose bytes are exactly
the JSON bytes. JSON is a valid YAML 1.2 representation, so this arrangement
keeps one parseable content identity and avoids a second normalization rule.

The artifact-local schemas live in [`schema/`](schema/). Their URN identifiers
name each exact contract version while repository-relative paths provide local
retrieval. The v0.2 foundation-profile contract binds a received-source
profile to its exact manifest and technology observation record. The local
materialization receipt records the installer boundary. These schemas remain
artifact-local until a separate receiving use establishes a wider publication
route.

## Inspect, apply, and verify

From this source repository, the dependency-free command supports read-only
inspection plus one explicitly confirmed local write mode:

```sh
npm run check:repository-handoff-foundation
npm run plan:repository-handoff-foundation -- --target /path/to/receiving-repository
npm run apply:repository-handoff-foundation -- --target /path/to/receiving-repository --confirm-plan sha256:<digest-from-plan>
npm run verify:repository-handoff-foundation -- --target /path/to/receiving-repository
npm run plan:repository-handoff-issue-route -- --repo OWNER/REPOSITORY
npm run apply:repository-handoff-issue-route -- --repo OWNER/REPOSITORY --confirm-repository OWNER/REPOSITORY --confirm-plan sha256:<digest-from-plan> --receipt-out /existing/local/directory/issue-route-receipt.json
npm run verify:repository-handoff-issue-route -- --repo OWNER/REPOSITORY --receipt /path/to/accepted-issue-route-receipt.json
```

<a id="receive-the-executable-with-its-runtime-owner"></a>
<a id="classify-adoption-fit-before-apply"></a>
The [handoff reference](HANDOFF-REFERENCE.md#receive-the-executable-with-its-runtime-owner)
explains the portable runtime, adoption decisions, apply boundary, and recovery.

## Bundle map

```text
repository-handoff-foundation-v0.1/
├── README.md
├── foundation.manifest.json
├── schema/
│   ├── foundation-manifest.schema.v0.1.json
│   ├── foundation-manifest.schema.v0.2.json
│   ├── foundation-profile.schema.v0.1.json
│   ├── foundation-profile.schema.v0.2.json
│   ├── issue-route-bindings.schema.v0.1.json
│   ├── issue-route-materialization-receipt.schema.v0.1.json
│   ├── issue-route-seed.schema.v0.1.json
│   ├── local-materialization-receipt.schema.v0.1.json
│   └── technology-profile.schema.v0.1.json
├── examples/
│   ├── illustrative-source-received.profile.example.json
│   ├── illustrative-source-received.profile.example.yaml
│   ├── illustrative-source-received.technology-profile.example.json
│   └── illustrative-source-received.technology-profile.example.yaml
├── profiles/
│   ├── source-awaiting.profile.json
│   └── source-awaiting.profile.yaml
├── issue-route/
│   ├── source-awaiting.seed.example.json
│   ├── source-awaiting.seed.example.yaml
│   └── bodies/
│       ├── source-intake.md
│       └── foundation-reconciliation.md
└── modules/
    ├── orientation/
    │   ├── README.md
    │   └── AGENTS.md
    ├── concept-nursery/README.md
    ├── threadkeeping/README.md
    └── references/
        ├── README.md
        ├── public/README.md
        └── local/.gitignore
```

## Manifest semantics

The [manifest reference](HANDOFF-REFERENCE.md#manifest-semantics) explains
ownership, collision handling, and verification policies.

<a id="ownership"></a>
<a id="collision-policy"></a>
<a id="verification-policy"></a>

## Source-awaiting profile

The [source-awaiting profile](HANDOFF-REFERENCE.md#source-awaiting-profile)
selects foundation modules while source and human-held decisions remain open.

## Source-received contract family

The [source-received contract](HANDOFF-REFERENCE.md#source-received-contract-family)
binds a receiving profile to observed source, technology evidence, and the
foundation manifest.

## Issue route

The [Issue-route reference](HANDOFF-REFERENCE.md#issue-route) explains seeded
relationships, owner bindings, finalization, and recovery.

## Delivery forms

- **Repository transfer:** the platform carries the live repository and Issue
  history. Compare the seed with that live graph, preserve the live graph as
  authority, and reconcile settings before and after the human-held transfer.
- **Template creation:** reproduce selected files, then materialize the Issue
  route because the new repository receives files while its live Issue graph
  forms separately.
- **Fresh repository or clone:** install the selected entries into absent
  destinations, review every collision, then materialize the Issue route.

In every route, the current task grant governs repository and external writes.
Identity, rights, credentials, visibility, transfer acceptance, publication,
domains, and destructive recovery begin through their named human owners.

## Projection rule

Update an authoritative `.json` document first. Regenerate its `.yaml`
companion as an exact byte copy, including indentation and final newline. A
byte difference means the projection is stale even when both files parse to
equivalent data. The `projection` object inside each authority records the
source, target, mode, and derivation note.

## Evidence and recovery

A successful structural check establishes the digest-bound schema bytes and
identities, keys, references, bounded source reads, cooperative local-tree
observations, exact projections, and digests it exercised. It leaves
application behavior open for the received source and its fitting checks.
Focused temporary-repository tests establish create-only installation,
collision preservation, stale-plan refusal, deterministic receipts, and
identity-guarded rollback for the exercised local states. In-memory GitHub
adapter tests establish the two-pass request sequence, identity reconciliation,
owner-edit preservation after live Issues become current authority, bounded
pagination, pull-request filtering, archived-label and dropped-metadata holds,
rendered-request preflight, stale-plan refusal, failed-verification signaling,
and create-only receipt paths for the exercised cases. A live, explicitly
authorized GitHub exercise can establish current platform behavior and
preservation at that time.

When a target already exists, preserve it and return the collision to its
receiving owner. When source or profile facts change, retain the last verified
bundle and destination coordinates, revise the JSON authority, regenerate its
projection, recompute affected digests, and rerun the focused structural
check.
