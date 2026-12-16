# Context Canvas

Context Canvas is a static, progressively enhanced enterprise reading system. HTML, CSS, SVG, and semantic state carry the complete reading; small JavaScript modules add shared navigation and bounded instruments. The pages themselves are the primary design inputs: preserve their evidence boundaries, visual contracts, reading order, and role-specific agency as the system develops.

## Preview a page

From the repository root, start a local server:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [About on localhost](http://127.0.0.1:8000/context-canvas-project-surface/context-canvas/). Serve the repository root so pages can load their shared images, instruments, and scripts. The [local development guide](#work-locally) covers dependencies, browser checks, and the schema check.

Edit the Showcase catalog in [debriefs.html](debriefs.html). The cPanel build publishes that file at `/showcase/` and also serves existing `/debriefs` links. [Production URL mapping](../../deployment/cpanel/ROUTES-AND-FORMATTING.md)

## Start with the visitor pages

Choose the page that matches the work or decision in front of you. The opening
description uses everyday language; the linked page then introduces its exact
contracts, source owners, and verification routes. This keeps the collection
useful to a first-time reader while preserving the technical depth needed by a
practitioner, domain reviewer, executive evaluator, or maintainer.

- [`index.html`](index.html) introduces the technology leadership portfolio and the Context Canvas method.
- [`ai-systems.html`](ai-systems.html) gathers methods, contracts, and working software for accountable decisions, explicit human authority, and recoverable work.
- [`shared-machinery.html`](shared-machinery.html) compares ten instruments for planning work, recovering from interruptions, and handing tasks between teams.
- [`benchmark-orientation.html`](benchmark-orientation.html) connects benchmark revision, model and harness conditions, scoring, aggregation, uncertainty, and receiving use in one result coordinate.
- [`maps-evaluations.html`](maps-evaluations.html) begins with Alignment Research Center's canonical MAPS canary record and keeps adjacent public ARA evaluation work source-bounded.
- [Showcase](debriefs.html) collects case studies and articles.
- [`grammar-family.html`](grammar-family.html) compares composable site readings and debriefs across portable assets, embedded instruments, and contextual delivery.
- [`collaboration-skills.html`](collaboration-skills.html) explains portable skill contracts, bounded projections, candidacy, release, and cross-platform adoption.
- [`field-inspection-harness-replatform.html`](field-inspection-harness-replatform.html) demonstrates an ongoing, implementation-gated enterprise program with proposed architecture, current planning estimates, and explicit pilot proof gates.
- [`prototypes/index.html`](prototypes/index.html) exposes the local prototype library and its source-aware manifests.

Each public page carries a complete static reading. Embedded prototypes pair
their interaction with a semantic orientation or static equivalent in the
parent page, and JavaScript adds bounded enhancement.

The repository's [Visual Fidelity Contracts](../../visual-fidelity-contracts/README.md) describe stable semantic and composition contracts with canonical examples. The contracts support orientation while each route retains authority over color, rhythm, density, layout, and source-earned experimentation. The [Context Canvas reading](../../.agents/skills/context-canvas-surface-reading/README.md), [CSS-ownership](../../.agents/skills/context-canvas-css-ownership/README.md), [visual-verification](../../.agents/skills/context-canvas-visual-verification/README.md), and [anthropomorphic-cue audit](../../.agents/skills/audit-anthropomorphic-cues/README.md) overviews provide compact collaboration entries and link to their authoritative skill contracts.

The [Context Canvas schema v1](../../schemas/context-canvas/1.0.0/README.md) supplies collection, visitor-surface, prototype-surface, and reference-artifact profiles. [Collaboration Skills 0.1.0](../../schemas/collaboration-skills/0.1.0/README.md) carries a portable contract, a retired projection, and a route-changing account into a cross-platform adoption kit. Human-readable page, skill, and account sources remain semantic authorities for their meaning. The exact-version Worker projection is observed at `schemas.vik.guru`; completed [Issue #406](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/406) preserves the earlier v0.3 delivery lineage, while completed [Issue #531](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/531), under the [Issue #18](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/18) delivery family, records the accepted v0.3.1 Worker publication and signed-out receipt.

## About comparison and fitted instruments

[About instruments](about-instruments.md) maps the Studio, comparison, media, and iframe owners. Use it when changing an instrument or its delivery; the [visitor pages](#start-with-the-visitor-pages) give a first reading.

### Retained Studio chapter package

[Read the retained chapter package route](about-instruments.md#retained-studio-chapter-package).

## Reading and navigation

- <a id="primary-navigation"></a>[Primary navigation](reading-layout.md#primary-navigation)
- <a id="debrief-hero-color"></a>[Debrief hero color](reading-layout.md#debrief-hero-color)
- <a id="debrief-hero-word-containment"></a>[Debrief hero word containment](reading-layout.md#debrief-hero-word-containment)
- <a id="debrief-captions-on-mixed-fields"></a>[Debrief captions on mixed fields](reading-layout.md#debrief-captions-on-mixed-fields)
- <a id="links-to-other-reading-contexts"></a>[Links to other reading contexts](reading-layout.md#links-to-other-reading-contexts)
- <a id="movement-headers-and-reading-regions"></a>[Movement headers and reading regions](reading-layout.md#movement-headers-and-reading-regions)

## Source and public route map

| Role | Current route and standing |
| --- | --- |
| Authored source | This directory owns the tracked visitor pages, shared assets, and local prototype projections. |
| Local development | Serve the repository root, then open `/context-canvas-project-surface/context-canvas/`. |
| Primary production | The production assembler maps this visitor root into generated `primary-public/`, where this directory's `index.html` becomes `/index.html` at the observed live `https://vik.guru/` origin. |
| Hosted iframes | Manifest-selected instruments use the separate `https://iframes.vik.guru/v1/core/.../` and `/v1/canvas/.../` families. Current live acceptance remains with Issues [#72](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/72) and [#102](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/102). |
| Progressive video | Selected native-video carriers resolve through the same-origin `https://vik.guru/v1-cdn/video/` Worker route. The [bounded video-publication manifest](../../planning/media-publication/video-publication-manifest.v0.1.json) records accepted public identities and open page-release states while R2 retains the media bytes. |
| Full-view and collaboration routes | The generated primary file tree carries selected `/prototypes/.../` and `/collaboration/.../` files. Adjacent full-view links use those primary-site routes rather than opening the primary site inside an iframe. |
| Structured public references | Tracked semantic keys identify pages, assets, hosted instruments, schemas, and skills. The route binding derives their destinations from the primary, iframe, schema, and skill publication owners; materialized output carries ordinary HTTPS routes. |
| Schemas | A schema's `$id` remains its semantic identity. `schemas.vik.guru` is the accepted Worker retrieval surface. Completed Issue #406 preserves the v0.3 delivery lineage, and completed Issue #531 carries the v0.3.1 Worker publication and exact-version live checks. |

The project-level [`asset-inventory.json`](../asset-inventory.json) supplies the
semantic family, visitor job, accessibility owner, provenance, and recovery
facts used when the production assembler resolves selected images. The primary
and iframe manifests continue to select membership; the generated deployment
manifest joins each selected public projection back to one canonical source
asset and exact source digest.

## Showcase reading modes

The [Showcase reading guide](showcase-reading.md) explains catalog modes, case-brief editing, media, and their verification.

## Runtime contract

- Plain HTML owns document meaning, reading order, links, fallback content, and structured metadata.
- CSS owns the visual contract, reflow, print behavior, forced-color behavior, and reduced-motion response.
- `visitor-boundary-contract.js` carries the ordinary-language context and exact ordered canary definition used to verify each source-authored visitor boundary.
- `canvas-shell.js` progressively installs the route shelf, section rail, and shared footer, then preserves the verified visitor boundary immediately before attribution. Ordinary links and authored page content remain the durable path.
- `about-media.js` starts the About visual sequence on a local 1280×720 plate-view poster and leaves playback, pause, seeking, and replay with native video controls. The same-origin R2 route carries the high-quality 1280×720 H.264 sequence; the page retains a one-shot 960×540 GIF recovery link and a visible description of its silent visual changes. The script pauses playback for print, background tabs, and a newly selected reduced-motion preference, while the poster and description retain the baseline reading. Digest-verified source frames and the versioned sequence manifest make both carriers rebuildable without recapturing live pages. `npm run capture:about-visual-sequence` intentionally refreshes the repository-rendered problem-shaping frames and their digests; `npm run build:about-visual-sequence` rebuilds the local GIF and poster through a pinned Pillow runtime; the optional `--mp4-output <path>` argument adds the 25 fps progressive carrier through FFmpeg; `npm run refresh:about-visual-sequence` performs capture and local rebuild after an intentional source-page change. The plate-first sequence moves repeatedly among implementation, problem, and solution views. Its one-shot assembly-relay boundary adapts Codrops’ pixel-grid and slice-reveal studies to the existing cobalt, citron, and paper palette while every source view receives a stable hold.
- `who-to-believe-system-graph.js` admits one finite, page-local graph contract, then coordinates architecture comparison, concern emphasis, direct node selection, and incoming or outgoing neighbor traversal. Its frozen classic-script/CommonJS API keeps the same controller available to direct local inspection and focused tests. Native controls own input semantics; the adjacent HTML reading carries every node and connection through scriptless, print, and recovery states.
- Showcase movies use native playback controls, metadata preload, intrinsic geometry, and a reviewed poster. Each Visual description disclosure opens the written sequence beside its movie. The selected page owns the description and the same-origin R2 Worker delivers the media.
- Prototype scripts own local interaction state. Sandboxed iframes declare the capabilities each instrument actually uses. Their Core and Canvas route families remain separate inside the aggregate `/v1/` delivery package.
- Human stewards retain authority over identity, source use, sensitive material, publication, and consequential decisions. Automated checks report observable behavior and leave those decisions visible.

The visitor-boundary rule applies across top-level pages, self-contained
prototypes, and canonical generator templates: ordinary-language benchmark
context precedes the exact MAPS and BIG-bench markers, and attribution closes
the footer. Maintained projections and iframe package digests are rebuilt from
their owners after a source change. Exact marker text remains centralized in
the shared contract and its tests.

About owns the static portfolio footer. Edit the final footer in `index.html`
and run `node tools/sync-context-canvas-footer.mjs` to copy it to the other
top-level pages. The primary links work before scripting. The shared
`canvas-shell.js` adds the section links and publication destinations, and
`canvas-shell.css` owns the footer layout and typography. Production uses
these checked-in files directly. Embedded instruments carry their own attribution.

Every top-level visitor route carries one source-authored ownership and
Apache-2.0 notice in its static HTML, preserving the notice in the baseline
reading. `AUTHORS` is the copyright-holder authority, and the repository-root
`LICENSE` remains the complete license text.

## Document head order

Top-level routes usually present charset and viewport, compact page metadata, first-paint stylesheets in their established cascade order, deferred `visitor-boundary-contract.js`, deferred `canvas-shell.js`, and then inline JSON-LD. The boundary contract loads before shell enhancement so the authored context and marker stack can be verified in place. This sequence gives visitor resources an early discovery path while structured data remains a descriptive projection of the visible document. Route-local material can occupy an earlier position when embedding, cascade, or execution behavior depends on it; the affected page carries that reason beside the dependency.

## Stylesheet ownership

The [stylesheet ownership guide](style-ownership.md) maps the cascade, route owners, and extension points.

## Work locally

From the repository root, use the [reviewed Node 22.23.4 runtime](../../NODE-RUNTIME.md):

```bash
npm ci --ignore-scripts
npm run playwright:install:visitor-images
python3 -m http.server 8000 --bind 127.0.0.1
```

Run the bounded schema check when a Context Canvas contract or example changes:

```bash
npm run check:schemas
```

Then open:

```text
http://127.0.0.1:8000/context-canvas-project-surface/context-canvas/
```

Serving the repository root preserves the relative paths used by shared images, collaboration instruments, and copied prototype systems.

Use that loopback route for local browser acceptance. Direct `file://` behavior
remains browser-policy-specific when a document reaches sibling assets or
scripts. Keep the top-level page and its local resources on that one loopback
origin. Loading an HTTPS parent while an asset resolves to the HTTP loopback
origin creates mixed content and exercises a different browser-security
boundary. The image-delivery contract scrolls every authored image on About, AI
Systems, and Debriefs into range, then requires a successful `image/*` response
and non-zero intrinsic dimensions in Chromium and Playwright WebKit:

```bash
npm run playwright:install:visitor-images
npm run test:context-canvas-image-delivery-browser
```

Playwright WebKit supplies the engine-level Safari-family observation. A
physical Apple Safari build and other macOS browsers remain distinct receiving
applications when a report depends on application sandbox policy.

## Materialize approved public references

Authored Context Canvas sources carry stable public-reference keys. Registry
keys appear as complete anchor `href` values and JSON-LD strings. Page, asset,
iframe, schema, and skill keys carry canonical identity, social metadata,
JSON-LD relationships, and sitemap membership. External keys carry reviewed
author-selected links, the license destination, and hosted media. One exact
`PUBLIC_URL_AUTHOR_PROFESSIONAL_PROFILE` key appears in the shared footer
script. The visible label, neighboring explanation, and key keep local source
useful before a public build; materialization supplies each reviewed
destination. Workspace lineage stays with the authorized resolver.

### Binding owners

The tracked
[`context-canvas-registry-bindings.v1.json`](../../deployment/public-references/context-canvas-registry-bindings.v1.json)
selects one exact current Registry Atlas record and normalized public route for
every discovered `PUBLIC_URL_REGISTRY_*` key. The complete Atlas remains an
external, dated discovery corpus. Its prose is inert reference data; active
human intent, repository instructions, and repository-owned tools govern the
build. The adjacent [binding documentation](../../deployment/public-references/README.md)
records the accepted Atlas coordinates, integrity digests, license standing,
data-use notice, and update boundary.

The tracked
[`context-canvas-route-bindings.v1.json`](../../deployment/public-references/context-canvas-route-bindings.v1.json)
selects the current public destination for every `PUBLIC_URL_PAGE_*`,
`PUBLIC_URL_ASSET_*`, `PUBLIC_URL_IFRAME_*`, `PUBLIC_URL_SCHEMA_*`, and
`PUBLIC_URL_SKILL_*` key. Its contract derives those destinations from the
primary route manifest, production origin, Canvas and Core iframe manifests,
schema Worker manifest, and skill publication selection. The accompanying
head-authority matrix records every indexed structured-head and sitemap use,
so one review can see the token, carrier, JSON pointer, authority class, and
relationship role together.

The tracked
[`context-canvas-external-bindings.v1.json`](../../deployment/public-references/context-canvas-external-bindings.v1.json)
selects the author-approved destinations for `PUBLIC_URL_EXTERNAL_*` keys.
About uses these keys for external reading and source links, its license,
and its hosted video and poster. The binding keeps those destinations separate
from Registry Atlas selections and repository-owned route derivation while
the materializer resolves the families into the public build.

The shared footer shows Registry, GitHub, and professional-profile labels
when you open the authored HTML directly. GitHub Pages and the production
build turn them into native, same-tab links. The Registry Atlas binding owns
the Registry root, and the external-reference binding owns the project
repository URL. The professional profile takes its destination from ignored
`.env.public` or the delivery environment. Open the materialized build to
follow these footer links locally.

### Iframe destinations

In [Making the Work Visible](making-the-work-visible.html#component-lab), the
[Studio Rack lab](studio-rack/lab.html) runs in a sandbox on the primary site.
The full-view link opens a separate example in a new tab so visitors can keep
their changes in the embedded workshop. The primary route manifest carries
the lab document, stylesheet, and script.

Core and Canvas iframes use their public route manifests directly. Their
`src` values point to stable aliases in either the `/v1/core/` or
`/v1/canvas/` family. Adjacent full-view links name the standalone destination:
a repository-local base prototype or a materialized public route. About's
Gallery reading link uses its approved hosted alias; the activated iframe keeps
its direct manifest route and existing sandbox policy.
Inside generated iframe documents, eligible onward links open a secure separate
top-level tab so the destination cannot replace or nest inside the carrier.
Fragments, downloads, and page controls keep their in-document behavior. A
contextual title, intentional lazy loading, exact route-matched sandbox,
narrow Permissions Policy when needed, and `referrerpolicy="no-referrer"`
keep the behavioral boundary visible in authored source. The multi-route Core
pack index opens as a non-embedded full view; this keeps its sibling
destinations from inheriting one shared iframe policy. The Conditioning Field
is a supplemental Context Canvas instrument in the Core delivery family: its
hosted projection uses scripts and projected popup exits, while its adjacent
full view remains the ordinary `conditioning-field.html` link. The About
cartography remains a recorded embedded-document exception with labelled
separate-tab links. The current Debriefs catalog now carries a dedicated
recoverable-enterprise-forms route. Historical example cards preserve
their recorded preparation state instead of acquiring a retrospective link.

The dependency-free materializer retains a tested hosted-iframe twin seam for
an explicitly late-bound future receiver. Current manifest-owned iframe
carriers use literal `src` values, so their routes remain inspectable and
testable in tracked HTML before publication.

### Build the public-reference subtree

The accepted Notion boundary is concise: the Enterprise Human-AI Practitioner
Registry root and its descendants form the eligible source family for public
bindings. The authorized resolver and human review establish ancestry, content
standing, and anonymous availability before a destination enters the tracked
binding. A key name then provides its stable public reference.

From the repository root:

```bash
cp .env.public.example .env.public
# Add the approved professional-profile destination.
npm run build:public-references
npm run test:public-references
npm run test:context-canvas-head-routes
```

The tracked bindings remain the Registry and repository-route configuration
authorities while active.
An explicit process-environment value can override the professional-profile
entry, which keeps the same build seam available to a later delivery receiver.
The materializer keeps destination values out of logs and terminal output. It
verifies exact source-discovered token coverage and accepts one unambiguous
HTTPS destination per required key before atomically replacing an accepted
generation. Authored source defines the required key set. The Registry binding
supplies Registry destinations; the route binding verifies repository-published
destinations against their source owners. The professional-profile receiver
retains its separate ignored configuration seam.

The ignored output is
`.public-reference-build/context-canvas-project-surface/`. The builder copies
the complete `context-canvas-project-surface/` subtree, transforms approved
Context Canvas HTML carriers and the one shared footer-script carrier, and
preserves every other regular file byte-for-byte. It validates token-bearing
metadata, JSON-LD, and sitemap entries, scans every copied regular file for
workspace routes, and replaces the prior generation only after the complete
result succeeds. Configuration and the public-reference coordination directory
stay outside the copied tree. Symbolic links and special filesystem entries
stay outside this build boundary. Tracked input remains byte-unchanged. An
operational restore failure preserves the ignored recovery directory for an
explicit local recovery.

This output is a materialized subtree, not an audience decision or a complete
delivery closure. Some Context Canvas routes intentionally reference schemas,
collaboration instruments, and other repository-owned resources above this
subtree. The production assembler owns that explicit dependency closure and
calls the same materialization logic while creating the disjoint primary and
iframe outputs described in [`deployment/cpanel/`](../../deployment/cpanel/README.md).
The Field Inspection pilot retains historical authored-byte parity until Issue
#428 removes that superseded proof. The production assembler and exact iframe
families own current publication.

### Inspect the generated artifact

Before a generated subtree enters that publication-assembler handoff, give the
exact ignored artifact its named secret-material observation:

```bash
npm run security:secrets:public-references
```

The first use installs the pinned external scanner with
`npm run security:secrets:install`. This observation is complementary to the
dependency-free materializer tests; the
[repository secret-material boundary](../../threadkeeping/repository-secret-material-boundary.md)
states what its generated canary and clean artifact receipt establish, and the
[secret-boundary inspection skill](../../.agents/skills/secret-boundary-inspection/SKILL.md)
carries that observation into a receiving repository.

## Verify a visitor-facing change

Choose the existing check that answers the page question under review:

```bash
npm run test:context-canvas
npm run check:debrief-case-briefs
npm run check:debrief-image-derivatives
npm run test:debrief-catalog-preview-browser
npm run test:debrief-reading-layout-browser
npm run test:who-to-believe-system-graph-browser
npm run test:video-receivers-browser
npm run test:context-canvas-narrow-rails
npm run test:prototype-control-labels
npm run visual:check -- path/to/page.html --selector "main"
npm run visual:rail-labels
npm run test:open-lesson-field
npm run test:strategy-canvas
```

The Context Canvas source suite protects source-authored visitor metadata,
shared rail ownership, and the About-page identity seam. The narrow-rail
contract is the lightweight all-route check for generated rail disclosure,
clipping, scroll reachability, the 56rem seam, forced colors, and print. The
native-video receiver contract observes the selected Debrief and AI Systems
frames at narrow, medium, and wide widths with passive local carrier fixtures;
live delivery and deployed playback remain separate release observations. The
prototype-control-label contract checks the Cross-Functional Investment
Studio at 1280, 701, 700, 390, and 320 CSS pixels, including generated rows and
rerenders; the Canvas and Core iframe browser contracts apply the corresponding
label-retention observation across their form-bearing route families. The
generic visual check records the requested surface at desktop and mobile
widths, document containment, and browser errors; `visual:rail-labels` adds
screenshot-bearing ordinary-rail interaction evidence. The other interaction
contracts cover their named collaboration systems in depth. Choose the fitting
check for each page behavior.

A useful verification note names the command, viewport-relevant result, and ignored `.visual-runs/` artifact directory. A new check joins the shared harness when a reproduced visitor-facing defect gives it a stable purpose.

Before a CSS extraction, capture the complete initial-state reference or one affected route group from the repository root:

```bash
npm run visual:context-canvas-reference -- --phase before
npm run visual:context-canvas-reference -- --phase after-about --family entry-and-catalog
```

Each run requires each current route to have exactly one family, then records
narrow, desktop, and wide full-page images, the source revision, route
standing, browser observations, and a local route-group index under ignored
`.visual-runs/context-canvas-reference/`. When the loopback runner requests a
declared `iframes.vik.guru/v1/` carrier, one exact Chromium
`ERR_BLOCKED_BY_RESPONSE` navigation plus its matching `frame-ancestors
https://vik.guru` console message is recorded as an expected iframe refusal.
Missing, unpaired, malformed-route, wrong-host, and differently caused failures
remain observations. Capture success and observation review remain separate:
inspect the generated `summary.json` before interpreting a passing exit status.

## Historical Cloudflare proving surface

[`cloudflare/context-canvas-field-pilot`](../../cloudflare/context-canvas-field-pilot/README.md) preserves the bounded Field Inspection Static Assets proof that preceded the accepted production carrier. Its deterministic builder copies an explicit public dependency closure into ignored `dist/`; `--check` confirms byte parity and rejects extra files. Issue #428 coordinates complete retirement of this superseded source.

The production assembler and exact iframe families now own Context Canvas delivery. The broader Cloudflare delivery architecture in `grammar-family.html` remains design terrain for later composed readings, coordinated rooms, durable undertakings, and visitor-owned surfaces.

## Public evidence boundary

Public routes name identity, prospective estimates, source authority, and unresolved implementation questions directly. Internal planning, historical logs, credentials, and sensitive source material remain outside the published asset closure. A named human steward approves any change that expands audience, identity, data handling, embedding authority, or deployment scope.

The next move stays bounded and revisable: improve one visible reading or runtime boundary, observe it with the narrowest useful evidence, and carry the result into the next design decision.
