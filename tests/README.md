# Repository checks

Use this directory to choose the smallest existing observation that can answer
a source, projection, browser, deployment, or recovery question. The source
artifact and its nearest contract own meaning; each check establishes only the
behavior and revision it exercises.

| Arriving with | Begin here | What becomes available |
| --- | --- | --- |
| An unfamiliar check family | [Owned suite catalog](suites/README.md) | Source owner, prerequisites, command, and suite membership |
| One changed behavior | [Smallest fitting observation](#choose-the-smallest-fitting-observation) | A focused command and explicit evidence boundary |
| A handoff result | [Hand back the result](#hand-back-the-result) | Normalized outcome, coverage boundary, and next receiver |

## Repository-wide discovery

Start with the [owned suite catalog and plan-only commands](suites/README.md).
It maps Node source/unit and browser modules, Python table checks, nested
projects, visual tools, carrier checks, live receivers and opt-in research.
Existing commands and assertions remain with their source owners.

```sh
npm run test:suites:list
node tools/test-suite-plan.mjs --suite node.visualization-fidelity-atlas --json
node tools/test-suite-plan.mjs --suite python.tables.table-context --json
```

These invocations list metadata and prerequisites. Execution is a separate
receiving action. Source-file counts remain distinct from runtime test cases.

## Native Investment Studio foundation

The [native Studio owner](../collaboration/native-investment-studio/README.md)
defines the new About instrument's capability and state contract. Its source
suite checks monetary and capacity semantics, finite admission, exact accepted
snapshots, stale-edit recovery, and native exchange. About's existing visitor
receiver and the complete Studio retain their current behavior.

```sh
node tools/test-suite-plan.mjs --suite node.native-investment-studio --json
node --test tests/native-investment-studio/contract.test.mjs tests/native-investment-studio/state.test.mjs
```

## Existing family check guide

The source artifact, its adjacent schema or manifest, and its nearest README
remain the meaning authority; these checks make selected expectations executable.

## Choose the smallest fitting observation

The [focused check routes](CHECK-ROUTES.md) map source, build, deployment,
browser, and recovery questions to their existing commands. Choose a route
below for its prerequisites and evidence boundary.

### Shared packages and contracts

- <a id="production-projection"></a>[Production projection](CHECK-ROUTES.md#production-projection)
- <a id="visual-fidelity-hub"></a>[Visual Fidelity hub](CHECK-ROUTES.md#visual-fidelity-hub)
- <a id="repository-handoff-foundation"></a>[Repository handoff foundation](CHECK-ROUTES.md#repository-handoff-foundation)
- <a id="public-reference-materialization-and-citation-atlas-selection"></a>[Public-reference materialization and Citation Atlas selection](CHECK-ROUTES.md#public-reference-materialization-and-citation-atlas-selection)
- <a id="public-iframe-route-packaging"></a>[Public iframe route packaging](CHECK-ROUTES.md#public-iframe-route-packaging)

### Context Canvas and delivery

- <a id="context-canvas-source-media-and-visual-reference"></a>[Context Canvas source, media, and visual reference](CHECK-ROUTES.md#context-canvas-source-media-and-visual-reference)
- <a id="media-preparation-and-r2-video-delivery"></a>[Media preparation and R2 video delivery](CHECK-ROUTES.md#media-preparation-and-r2-video-delivery)
- <a id="production-assembly-and-cpanel-carrier"></a>[Production assembly and cPanel carrier](CHECK-ROUTES.md#production-assembly-and-cpanel-carrier)

### Attribution, security, and behavior

- <a id="visitor-attribution"></a>[Visitor attribution](CHECK-ROUTES.md#visitor-attribution)
- <a id="secret-material-inspection"></a>[Secret-material inspection](CHECK-ROUTES.md#secret-material-inspection)
- <a id="prototype-unit-baseline"></a>[Prototype unit baseline](CHECK-ROUTES.md#prototype-unit-baseline)
- <a id="rendered-and-exchange-behavior"></a>[Rendered and exchange behavior](CHECK-ROUTES.md#rendered-and-exchange-behavior)

## Hand back the result

Name the exact repository command, normalized result, behavior it establishes,
coverage boundary, and next receiver. Raw logs, browser state, credentials,
private routes, and user-specific paths remain with their existing local or
access-controlled owner. Return to the [repository root](../README.md) for the
standing evidence and automation posture.
