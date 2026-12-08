# Test-suite discovery and plan-only selection

This catalog makes existing test owners and commands findable before execution.
It retains Node, Playwright, Python and project-specific acceptance routes.
The planner reads JSON metadata; every displayed command remains undispatched.

## First useful move

Use the [reviewed Node runtime](../../NODE-RUNTIME.md) before dispatching
Node commands from a plan. Package aliases include admission, and maintained
Node entrypoints load the same guard before downstream module evaluation.
`node tools/check-node-runtime.mjs` emits the standalone component receipt.

```sh
npm run test:suites:list
node tools/test-suite-plan.mjs --suite node.visualization-fidelity-atlas --json
node tools/test-suite-plan.mjs --suite browser.visualization-fidelity-atlas.atlas-gallery.browser --json
node tools/test-suite-plan.mjs --suite node.visual-fidelity-contracts --json
node tools/test-suite-plan.mjs --suite browser.visual-fidelity-contracts --json
node tools/test-suite-plan.mjs --suite node.public-references --json
node tools/test-suite-plan.mjs --suite python.tables.table-context --json
node tools/test-suite-plan.mjs --bundle source-unit --bundle carrier --json
```

The [manual full-browser groups](prototype-browser-group.sh) preserve ordered npm command lists. Use `bash tests/suites/prototype-browser-group.sh selected` to run both lists in sequence on a prepared workstation. Use `reading` or `production` for one group. The [automation guide](../../.github/AUTOMATION.md) describes full browser dispatch, Linux package reuse and the 30-minute investigation boundary.

Use `--suite` for a small receiver. A `--bundle` lists its broader composition.
Both accept repetition with distinct IDs. Overlapping bundle membership appears
once in canonical catalog order, with all selection reasons. Repeated selectors,
unknown IDs and empty membership receive named errors rather than a broader run.

A displayed command is a candidate invocation with its working directory,
runtime, prerequisites, execution effects, artifacts and timeout owner.
`declared` describes a specified route. `held` preserves a named missing
input or gate, even when the command itself is known. Both are plan-only states.

<a id="seven-distinct-compositions"></a>
## Suite compositions

| Bundle | Receiving question |
| --- | --- |
| `source-unit` | Which nonbrowser source/unit/integration modules and focused Python table checks fit? |
| `family-integration` | Which existing complete families cross projection or project boundaries? |
| `focused-browser` | Which existing browser entries own interaction, focus, scroll or export observations? |
| `visual-media` | Which entries include requested visual/media observations? |
| `carrier` | Which existing source/package checks support a receiving carrier? |
| `live` | Which explicitly admitted live receiver should observe delivery? |
| `research` | Which separately authorized experiment addresses a current question? |

The bundles overlap intentionally. Their counts represent suite membership,
rather than disjoint totals. Whole-file selection retains all cases inside the
file: for example, the gallery browser module includes print and forced-color
observations alongside its other journeys. This planner supplies neither
case-name filtering nor an automatic sequence across the bundles.

## Source ownership

- [catalog.json](catalog.json) owns suite IDs, exact entry paths, runtime profiles, bundle membership, related aliases, held conditions and exclusions.
- [baseline-e1f00de.json](baseline-e1f00de.json) preserves the independently enumerated root Node-test modules and original package commands for this migration comparison.
- [test-suite-plan.mjs](../../tools/test-suite-plan.mjs) owns metadata admission, deterministic selection and presentation.
- [planner.test.mjs](planner.test.mjs) supplies independent fixtures for selection, gates, path/array admission, alias graphs, source membership and import inactivity.
- Existing suite files and their nearest owners retain assertions, scenarios, dependencies, fixture preparation, artifact rules and recovery.
- [Browser ownership](browser-ownership.md) maps retained transport owners and the bounded investment-capsule helper pilot.
- [Evidence and receiving boundaries](evidence-boundaries.md) distinguish execution, reuse, acceptance, cleanup and hosted authority.
- [Table pipeline](../tables/PIPELINE.md) retains source-bound case planning, material dependency closure and checkpoints.
- [Python source preservation](../tables/python-source-preservation.md) retains byte-sensitive table projection and its isolated runtime.

The catalog lists the accepted baseline and the new planner test separately.
Source-file counts describe organization; runtime test-case counts and results
come from actual runner evidence. Held local research and generated copies
retain their named exclusions. Nested Python projects and the separate
governance owner keep their runtime and workflow gates.

The carrier bundle includes the non-mutating Debrief derivative check as its
own discoverable route. Check mode needs no encoder; the separately invoked
build mode uses `cwebp` after an accepted full-size source changes.

The public-reference source suite includes the Registry binding, repository
route binding, structured-head validator, occurrence matrix, materializer, and
synthetic live-route verifier. Its `test:context-canvas-head-routes` alias is a
repository-state gate over the current manifest and sitemap; the suite
planner continues to present the focused Node modules without dispatching that
gate.

## Python table components

The [table component entry](../tables/README.md#python-component-entry) keeps
native unittest owners separately selectable. A catalog selection names
its exact component command; the convenience route selects the complete component set:

```sh
npm run test:tables:python
npm run test:tables:python:entry
```

`test:tables:python` runs the existing components. `test:tables:python:entry`
runs the entry's independent fixtures. Discovery imports selected modules, while
this catalog's plan-only command continues to read metadata alone. Native
unittest skips remain visible; exit zero describes the runner's success
semantics rather than proof that every selected assertion executed.
The optional reference comparison and independently governed Python projects
retain their separate commands and permissions.

## Browser-helper pilot

The investment capsule browser entry reuses Core serving and
telemetry through a family-local lifecycle adapter. Its native case keeps the
existing scripted/scriptless, keyboard/focus, viewport and download assertions.

```sh
node --test tests/investment-analysis/browser-helper.test.mjs
node --test tests/investment-analysis/capsule.browser.test.mjs
```

`browser-helper.test.mjs` exercises lifecycle faults with doubles;
`capsule.browser.test.mjs` uses real Chromium. [Browser ownership](browser-ownership.md) describes the retained
server/consumer dispositions and the Worker root-toolchain prerequisite.
Other browser families keep their established routes and evidence contracts.

## Visual Fidelity Contracts

The Visual Fidelity Contracts routes keep deterministic state and schema checks
separate from browser-owned observations:

```sh
npm run test:visual-fidelity-contracts:source
npm run test:visual-fidelity-contracts:browser
npm run test:visual-fidelity-contracts
```

The combined route also verifies the checked-in pattern images, catalog,
semantic companions, and deterministic digest of each declared source set.
The build route performs a fresh browser capture when those sources change.
Release publication retains its own authorization.

## Compatibility and preparation

Existing package commands retain their original work behind the shared runtime-admission prefix. A suite's `aliases` are related
commands, rather than exact-selection synonyms. The catalog records direct
Node selectors, browser entries, ordered composite steps and explicit
`npm run` edges. The planner traces those declared edges and presents original
shell text as metadata; it interprets neither shell syntax nor JavaScript
import/spawn reachability.

For example, `test:attribution` also selects a Context Canvas module.
`test:canvas-iframe-routes` builds iframe packages before its browser entry.
`test:prototype-control-labels` combines a source check and a browser journey.
These distinctions remain visible in `inventory.rootScriptSelection`.

Worker checks retain Worker CWD and test-relative argv. Nested Python entries
represent the named workflow step, while schema generation, conformance checks,
database rehearsal and project installation retain their other commands.
A valid catalog path establishes lexical identity; it supplies no permission,
filesystem containment claim or guarantee that the receiving environment is
prepared.

## Focused exercise

```sh
npm run test:suites:unit
```

This runs only the planner's Node fixtures and source-membership checks. It
does not dispatch the listed application suites. A sentinel source that throws
on import distinguishes metadata discovery from incidental harness loading.
Literal unit/browser/Python memberships establish selection meaning; matching
counts alone are insufficient.

The Issue #371 exercise supplied the first bounded use of the active
[evidence-bearing test-design](../../.agents/skills/evidence-bearing-test-design/README.md)
and [suite-composition](../../.agents/skills/test-suite-composition/README.md)
contracts. [The exercise and figure sources](../../planning/testing-suite-consolidation/exercises/issue-371.md)
record the design decisions; the receiving pull request or Issue owns executed
results. The [cross-repository stewardship runbook](../../.agents/runbooks/cross-repository-test-system-stewardship.v0.1.md)
routes the same portable contracts through repository-specific commands,
budgets, and acceptance owners.

## Recovery and continuation

An invalid or stale map returns to the existing direct command and its owner.
Update exact memberships and prerequisites in the catalog, then use the focused
fixtures before relying on a new plan. The shared runtime boundary precedes each existing package command; CI selects
the reviewed patch before installation.

Use the [Python component entry](../tables/README.md#python-component-entry)
for focused table checks, the [browser ownership map](browser-ownership.md)
for helper reuse, and the [evidence boundary](evidence-boundaries.md) for
interpreting new, reused, skipped or incomplete work. The planner preserves
those source owners while making their current routes discoverable.
