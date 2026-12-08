# Stylesheet ownership

The shared core now has direct token and foundation owners. Site navigation,
tables, and the demonstrated route-card grid have direct component owners.
Routes that still need unresolved reading, editorial, or route terrain load
`expanded.css` afterward as an explicit legacy remainder. Route-specific
styles follow those shared owners and precede `canvas-shell.css` when their
cascade depends on the shared layer. About is the first route whose complete
first-paint graph leaves `expanded.css` behind.

`npm run test:ai-entry-cascade-browser` checks the five entry bridges across
Chromium, Firefox, and Playwright WebKit. It observes the accepted cyan field,
every border side, the inclusive 30rem shadow seam, and print/forced-color
behavior. Controlled palette and shadow faults demonstrate the oracle.

`npm run test:atlas-cascade-browser` checks the Atlas route's moved style
seams in the same three engines. The existing gallery contract owns full
selection, recovery, and export behavior. Its companion article retains its
independent Debrief composition and essay checks.

## Native Studio styles

The native Studio extends About with `studio-instrument.css` for shared reels
and motion, followed by `studio-arrangements.css`, `studio-people.css`,
`studio-change.css`, `studio-assurance.css` and `studio-investment.css` for their chapter racks.
`studio-people.css` follows Arrangement and owns People geometry plus the compact
canonical Person form wherever that form is borrowed; `studio-abilities.css`
owns the support tables and compact selected dark rack. `studio-investment.css`
owns the live five-type financial workbench, its deck shelf and quantity modules.
Its runtime modules live under `collaboration/native-investment-studio/`;
the preserved planning specimen remains a separate reference. The primary route
manifest registers these styles and their runtime dependencies in the About
asset closure. The authored About page loads
these after `about.css`; chapter selectors retain their local extension point.
The [Studio source map](../../collaboration/native-investment-studio/implementation-reference.md#source-map)
names the rendering owners and the [experience journal](../../collaboration/native-investment-studio/experience-journal.md)
records the interaction decisions. ASCII Zine Field and Cobalt Evidence Field
guide the control and contrast grammar.

## Ownership map

Current high-signal ownership:

| Source | Direct consumer | Visual authority and seam |
| --- | --- | --- |
| [`styles/core/tokens.css`](styles/core/tokens.css) | 40 top-level routes | Stable palette and link roles, measures, spacing, and shared table dimensions; first source in the shared core graph. |
| [`styles/core/foundation.css`](styles/core/foundation.css) | 40 top-level routes | Box sizing, document type, semantic normalization, links, lists, images, figures, the established type scale, and shared reading-container and prose-flow composition. |
| [`styles/components/site-navigation.css`](styles/components/site-navigation.css) | 40 top-level routes | Shared three-destination navigation, page offset, route state, and one text-scaled clearance contract for fragments and compact reading rails. |
| [`styles/components/tables.css`](styles/components/tables.css) | 38 routes with semantic tables or shared table wrappers | Table structure, responsive containment, focus, state, forced-color, and print behavior. |
| [`styles/components/route-card-grid.css`](styles/components/route-card-grid.css) | [`index.html`](index.html), [`prompt-side-conditions-practice.html`](prompt-side-conditions-practice.html) | Shared two-column route collection and its narrow and reduced-motion behavior. |
| [`expanded.css`](expanded.css) | 39 top-level routes | Explicit legacy remainder for reading, editorial, and route terrain whose clearer owner is still being established through Issue #51. |
| [`canvas-shell.css`](canvas-shell.css) | 41 top-level routes; [`debriefs.html`](debriefs.html) currently demonstrates source-derived rail mode | Shared generated footer and page rail, loaded after core, legacy where consumed, component, and route CSS. `data-canvas-page-rail-source` exposes direct identified children as destinations while major-section discovery remains the fallback; route bundles retain palette, rhythm, density, and composition. |
| [`styles/routes/about.css`](styles/routes/about.css) | [`index.html`](index.html) | About tokens and composition under the [paired-evidence ledger contract](../../visual-fidelity-contracts/tiffany-ledger-field.md) and [prompt-condition routing contract](../../visual-fidelity-contracts/tiffany-conditions-routing-field.md); core, navigation, table, and route-card owners precede this route directly. |
| [`styles/routes/about-noscript.css`](styles/routes/about-noscript.css) | [`index.html`](index.html) without scripting | Complete static folio readings after the About route bundle; retained Prompt hosts use its comparison rules. |
| [`styles/routes/ai-systems.css`](styles/routes/ai-systems.css) | Seventeen pages carrying `.ai-systems-page` | Shared scan, content-region, card, reading-path, project-reference figure, instrument, and orchestration styles. The [operating-map visual contract](../../visual-fidelity-contracts/cobalt-operating-field.md) keeps actors, decision context, service movement, recovery, and authority legible. |
| [`styles/components/instrument-atlas.css`](styles/components/instrument-atlas.css) | [`ai-systems.html`](ai-systems.html), [`shared-machinery.html`](shared-machinery.html) | Reusable atlas table and prototype-card structure, loaded before the AI Systems route bundle. |
| [`styles/routes/visualization-fidelity-atlas.css`](styles/routes/visualization-fidelity-atlas.css) | [`visualization-fidelity-atlas.html`](visualization-fidelity-atlas.html) | Flat references, local table/SVG reading canvases, gallery controls, hidden states, and print disclosures; loads directly after the AI Systems family and before the shell. One Figure, Several Readings retains its Debrief composition styles. |
| [`styles/routes/ai-systems-entry.css`](styles/routes/ai-systems-entry.css) | [`ai-systems.html`](ai-systems.html) | Entry bridges, live-lab summaries, and Goal Fidelity tables after the shared AI Systems route bundle. The bridge group follows lab declarations so the conditioning bridge retains its accepted border, cyan field, responsive shadow, and alternate-media treatment. |
| [`styles/routes/hiring-surfaces.css`](styles/routes/hiring-surfaces.css) | [`hiring-surfaces-talent-agent-intake.html`](hiring-surfaces-talent-agent-intake.html) | Two-reader palette, Hiring content regions and tables, responsive treatment, and late route anchors after the shared AI Systems route bundle. |
| [`styles/components/career-regulatory-slide.css`](styles/components/career-regulatory-slide.css) | [`exemplar-index-landing.html`](exemplar-index-landing.html) | Reusable split-to-stack career and regulatory slides, accent cards, content sections, responsive and container behavior, entrance motion, and reduced-motion response; loaded after `expanded.css` and before the shell. |
| [`styles/components/debrief-reading.css`](styles/components/debrief-reading.css) | Twenty-three Debrief and enterprise-reading routes | Shared reading-route navigation, source-basis lists, orientation-reading placement, opt-in movement headers, canonical six-beat scan borders, and dense reference-interface figure frames, loaded directly after `expanded.css`. The figure rules serve five routes; later palette, rail, and composition owners remain explicit. |
| [`styles/components/reading-flow.css`](styles/components/reading-flow.css) | Seventeen composed catalog readings and six AI Systems readings | Direct beat-heading break grouping and first-heading spacing around continuous prose runs; follows `expanded.css` and optional `debrief-reading.css`, before route bundles. |
| [`styles/components/showcase-studies.css`](styles/components/showcase-studies.css) | Making the Work Visible and Building Adjustable 2×2 | Paired sections, inline Studio Rack, galleries and comparison figures. Loads after the shared reading flow and before the shell. |
| [`styles/routes/benchmark-readings.css`](styles/routes/benchmark-readings.css) | [`benchmark-orientation.html`](benchmark-orientation.html), [`maps-evaluations.html`](maps-evaluations.html) | Result-coordinate flow, reusable result profile, source-lane distinction, and canary orientation after the shared AI Systems family bundle. |
| [`styles/routes/debriefs.css`](styles/routes/debriefs.css) | [`debriefs.html`](debriefs.html) | Catalog layout, filters, Debrief-card badges and metadata, browse/preview composition, and alternate modes after the shared Debrief-reading component. |
| [`styles/routes/three-movement-debrief.css`](styles/routes/three-movement-debrief.css) | [`choose-your-player-humatics.html`](choose-your-player-humatics.html) | Three-movement hero, working-posture, and contract-transition composition under the [Dual-Track Debrief Composition](../../visual-fidelity-contracts/dual-track-debrief-composition.md) contract. |
| [`styles/routes/genomic-viewer.css`](styles/routes/genomic-viewer.css) | [`genomic-viewer-replatforming.html`](genomic-viewer-replatforming.html) | Paired solution and implementation tracks, route visuals, alternate modes, and named shared-component seams under the [paired-debrief composition contract](../../visual-fidelity-contracts/dual-track-debrief-composition.md); loaded after the Debrief-reading component and before the shell. |
| [`styles/contracts/debrief-composition.css`](styles/contracts/debrief-composition.css) | Twelve composed Debriefs and reading exemplars, including [`The Photographs Were a Proxy`](spatial-capture-collaborative-memory.html), [`Language Control Belongs with the Learner`](multilingual-clinical-vocabulary-practice.html), and [`Designing Forms That Help People Finish`](recoverable-enterprise-forms.html) | Contract layer for movement labels, outcome blocks, handoffs, and Evidence Boundaries; loaded after foundation, component, route, and shell styles where a composition opts in. The three current Debriefs use the shared lean-paired grammar without adding route-specific CSS. |
| [`field-inspection.css`](field-inspection.css) | [`field-inspection-harness-replatform.html`](field-inspection-harness-replatform.html) | Field Inspection route treatment, loaded after the shared foundation. |

Existing companions such as `fmi-lims-eln-replatforming.css` remain focused on their named surfaces.

## Link color and extension

Shared visitor links use four immutable light/dark unvisited/visited palette
roles in `styles/core/tokens.css` and consume their two inherited active roles
through `styles/core/foundation.css`. A painted surface declares its background
plus the complete active pair; a nested surface that changes the paint resets
both active roles. Route owners can assign local active values when their art
direction calls for a different audited foreground. The CSS-ownership skill's
[surface color and state reference](../../.agents/skills/context-canvas-css-ownership/references/surface-color-and-state-roles.md)
carries the state, print, forced-color, visited-privacy, and modern-CSS
decision boundary.

Use an existing semantic component when its visual role fits. Add a selector when the page demonstrates a material gap. Sustained prose uses the shared reading measures; tables, diagrams, ledgers, and direct-manipulation instruments retain local two-dimensional space when that space carries meaning.

The settled [CSS modularization plan](../../planning/context-canvas/css-modularization-and-visual-reference-plan.md) moves toward readable core, component, contract, route, and legacy ownership. Content identities remain available in routes, metadata, references, and visible prose; CSS filenames, selectors, tokens, and comments use neutral semantic owners that a cold collaborator can infer.

[Return to Context Canvas](README.md).
