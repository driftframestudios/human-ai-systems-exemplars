# Reading and navigation composition

Use this guide when changing the Context Canvas navigation, Debrief presentation, or movement headings. The source pages and named styles own the resulting visitor experience.

## Primary navigation

Forty top-level routes share the three native destination links owned by
`styles/components/site-navigation.css`. Complete labels determine the flex
rows; remaining space is shared within each row. The sticky header participates
in document flow, so its actual height places the initial reading. The body
provides the full scroll range, and the header retains a viewport-wide limit
when a route has a larger minimum body width. Narrow link padding scales with
text while every destination keeps a 44px minimum touch target. The existing
fragment and rail clearance follows the active text size and clears the observed
one-, two-, and three-row arrangements; `main` itself receives the same
skip-target clearance as its descendants.
HTML continues to own labels, destinations, and current-page or current-location
semantics. Route palettes and the generated or authored reading rails retain
their separate owners.

`npm run test:site-navigation-browser` inventories all forty consumers in
Chromium and exercises entry, catalog, AI, Debrief, authored-rail, and historical
shells across Chromium, Firefox, and Playwright WebKit. Label fragments,
text-dependent row transitions, the foundation and rail seams, enlarged text,
keyboard and touch navigation with scripting unavailable, skip and fragment
clearance, alternate media, and a restored equal-cell fault provide the
focused regression evidence. The full route reference retains the broader
composition comparison.

## Debrief hero color

The twenty-three catalog readings use solid header planes. Genomic Viewer,
Field Inspection, and Who To Believe opt into `debrief-hero--palette` in
`styles/components/debrief-reading.css`. The component pairs background,
title, tagline, lead, kicker, accent border, and active link roles. Genomic
Viewer and Field Inspection use the shared night, cream, and field palette;
their existing route sheets retain the rose and coral borders. Who To Believe
assigns its local slate, warm cream, teal, pale blue, and coral palette in its
page-owned style. Print resets the complete palette to dark text on white;
forced colors preserve system adjustment.

Distributed Inspection, the NEG Atlas, Benchmark Orientation, MAPS
Evaluations, and Readable Tables retain their existing typography and color
families on solid planes through their own style owners. The shared AI-family
hero remains available to its other readers. FMI LIMS/ELN keeps its existing
deep-blue header. Who To Believe's Solution field uses a solid rose plane;
authored line-grid textures inside other reading fields retain their role.

`tests/context-canvas/debrief-hero-colors.browser.mjs` inventories the catalog
and checks the opted-in palettes at narrow, desktop, wide, and enlarged-text
states in Chromium, Firefox, and Playwright WebKit. It also exercises inherited
native link roles, focus paint, print, forced colors, and restored gradient and
dark-foreground faults. Caption emphasis has a separate painted-owner boundary;
the hero contract leaves caption and embedded-artifact interiors with their
existing owners.

## Debrief hero word containment

`styles/components/debrief-reading.css` gives the twenty-two shared Debrief
heroes an emergency break inside an oversized title, tagline, lead, or kicker
word. Ordinary word breaks, authored wording, font sizes, and header gutters
retain their existing owners. The independent NEG Atlas hero keeps its local
composition and participates as a containment control.

`tests/context-canvas/debrief-hero-wrapping.browser.mjs` measures actual text
fragments against each role, the header content region, and the viewport across
all twenty-three catalog readings. Chromium, Firefox, and Playwright WebKit
cover 320px and 390px with ordinary and doubled root text, ordinary desktop and
wide composition, print, and forced colors. Restoring ordinary wrapping exposes
the original EHR pharmacogenomic lead and Prompt-Side Collaboration title
strain; recovery re-establishes the complete reading. At ordinary desktop and
wide widths, the same comparison preserves text geometry and palette. Header
containment leaves body-content and embedded-artifact layout with their owners.

## Debrief captions on mixed fields

`styles/routes/genomic-viewer.css` owns the Genomic dark-field caption role,
`--genomic-caption-ink`. Strong text, sources, and caveats inherit the resolved
caption foreground; weight retains emphasis. This follows the existing proxy
figure convention while shared table defaults and other route palettes keep
their separate scopes. The five existing light-inset families reset the role
at their painted boundary and retain their shared light link pairs. Print
sets the field role and caption foreground to black; native forced-color
adjustment remains available.

`tests/context-canvas/debrief-caption-colors.browser.mjs` inventories all
23 catalog routes, including media-linked descriptions and their emphasis,
code, links, and disclosure content. The three-engine checks cover the two
repaired captions at narrow, laptop, wide, and enlarged-text widths; actual
light insets; a caption extension inside each inset family; keyboard focus,
hover and active links; print and forced colors; and restored descendant-ink
and inherited-role faults. Contrast uses composited ancestor paint and a
conservative bound for existing linear textures. Declared visited roles
receive source and resolved-palette checks; actual browser history paint and
embedded-document interiors retain their separate observation boundaries.

## Links to other reading contexts

The twenty-three catalog readings and their parent retain ordinary native link
behavior. Authored links to another website or repository companion document
carry the shared square-arrow SVG, an accessible “outside Context Canvas”
qualifier, and a matching hover title. The seventeen FMI method companions keep
their explicit “opens in a new tab” cue and authored tab choice. Nearby footer
sentences name the external destinations directly. Full-size images, supplied
movie files, and local Canvas routes retain their existing explicit labels.

`canvas-shell.css` owns the opt-in `canvas-link-icon` paint; authored HTML owns
its destination and accessible meaning. Each SVG declares matching em dimensions
so its initial inline size participates in WebKit column balancing. The icon follows the link foreground,
text size, wrapping, focus, print, and forced-color modes. Public-reference
materialization resolves Registry URLs while preserving this authored meaning.
`test:debrief-link-cues-browser` inventories every catalog reading, checks
representative cross-engine paint and accessible names, and exercises a missing
cue before restoring the intended state.

## Movement headers and reading regions

Seventeen catalog readings use `.reading-flow`: the sixteen Full
Debriefs and Initiative Costing. Each direct `.beat-title`, section title,
and existing full-width evidence field stands between continuous
`.prose-flow` runs. Headings visibly precede both columns, and wide evidence
keeps its authored position. Column-local figures retain their place within
prose. Ordinary internal headings keep their existing rhythm.

Fourteen of these routes also use `.debrief-movement` to group an authored
track label and `h2` in `.debrief-movement__header` before the reading body.
Genomic Viewer, FMI Clinical Trial Coordination, the five EHR readings,
Humatics, Spatial Capture, Multilingual Clinical Vocabulary Practice,
Recoverable Enterprise Forms, FMI LIMS/ELN, Field Inspection, and Distributed
Inspection retain their own labels. Who To Believe, Three-Way Comparative
& The Return, and Initiative Costing keep their title-only orientation.
FMI LIMS/ELN's Implementation constellation, Field Inspection's Assurance
and Population fields, and the other independent panels retain their
block/grid composition. The LIMS/ELN rail reserves its own width, so its
column transition follows the remaining reading container. Its short
orientation promise remains an ordinary block before the first beat, keeping
the promise and its border together. Initiative Costing keeps its short,
single-paragraph principles in ordinary block flow; the longer multi-element
reading retains continuous columns.

`styles/components/debrief-reading.css` owns Debrief movement-header containment.
`styles/components/reading-flow.css` owns the shared direct beat-heading
break grouping and first-heading spacing. It loads after `expanded.css` and,
on Debrief consumers, after `debrief-reading.css`, before route bundles.
Core foundation owns responsive columns within each prose run;
headings and wide evidence remain in ordinary block flow at every width.
Route or composition styles own palette and readable foregrounds through
the wrappers. Keep labels and heading IDs in document order and keep wide
evidence between prose runs so subsequent content follows it in both source
order and browser paint.

The browser contract, `npm run test:debrief-reading-layout-browser`, covers
all twenty-three catalog readings. The seventeen consumers exercise the
heading-first relation; the six other readings preserve their independent
composition. One Figure, Several Readings keeps labels outside its prose,
Readable Tables keeps one pure prose run between its heading and figure,
and the NEG Atlas, Prompt-Side Practice, Benchmark Orientation, and MAPS
Evaluations retain their block/grid layouts. Native-browser confirmation
and verification of the actually deployed source remain separate receiving
observations. [Issue #496](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/496)
holds the family extension and deployment-status boundary.

### Comparison grids and card rails

Eight operating-field comparison grids across the five EHR readings, Spatial
Capture, and Multilingual Clinical Vocabulary stand between continuous prose
runs. Each comparison uses the ordinary reading width, preserving its authored
article order and the existing one- or two-column grid. This HTML boundary
keeps the grid outside prose fragmentation; shared card palette, borders, and
shadows retain their existing CSS owners. `test:debrief-architecture-cards-browser`
checks each card fragment, its text and paint, both responsive seams, alternate
modes, and a fresh-document restoration of the former nested composition.
[Issue #566](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/566)
connects the collection observation with the native-browser receiving checks.

Card groups use their local reading owner's available width. The generated
rail keeps its existing position; its markers can occupy the accepted hard-shadow
zone. `canvas-shell.css` retains the separate reservation for wide tables and
story visuals. Authored FMI navigation and scriptless reading keep their own
layout boundaries.

`npm run test:card-rail-clearance-browser` retains its established entry point
and inventories 69 groups across 30 routes: 271 articles and 11 native
disclosures. Its current oracle observes local card width, complete text and
paint, and retained rail behavior. A controlled replay of the former width cap
must fail the width assertion. The screen campaign covers the complete family
at desktop width and representative narrow, seam, wide, enlarged-text, keyboard,
and touch states across three engines.
[Issue #629](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/629)
records this restoration and the preserved WebKit repairs. The earlier
[Issue #569](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/569)
retains the lineage of the dev-only spacing experiment. Publication remains held.

### Callouts and evidence cards

Twelve direct-child orientation callouts participate in continuous prose as
one atomic painted object. Their statement and footer remain together inside
the same visible boundary as the reading changes between one and two columns.
The three-engine layout contract inventories this family, checks child and
visible-text containment across the standing viewport seams, and exercises the
ordinary fragmenting state before restoring the accepted component contract.

Twenty-one evidence-boundary cards across ten Debriefs use the same screen
reading component to keep each label, heading and explanation in one painted
unit. The composition contract retains their palette, border and spacing;
print retains ordinary block pagination. The focused
`test:debrief-evidence-cards-browser` contract observes fresh and scrolled
reading positions, individual fragments and text, with a deterministic split
canary and fresh-source recovery. Its images support paint review; native
Safari/DuckDuckGo observations retain their separate application boundary.

Eighteen prose-local callouts and quotations across seven Debriefs use a
screen-only atomic boundary for their explanation, statement and attribution.
Their existing owners retain palette and padding; print keeps ordinary block
layout. `test:debrief-callout-integrity-browser` exercises the complete family,
the Clinical reading's two reconstructed quotations, reference-link keyboard
access, alternate modes and modeled split-definition recovery. Native-browser
observations and paginated-paper behavior retain their separate evidence.
[Issue #587](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/587)
holds this component boundary within the complete Debrief-family review.
Opening definitions start at the reading-column origin while their statement
padding remains intact; definitions embedded in an existing prose run retain
their preceding space. The same contract exercises all four Debrief definition contexts
and a prior-margin fault with fresh-source recovery for
[Issue #594](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/594).

### Linked reading regions

AI Systems, Core Architectures Orientation Index, Grammar Family, Hiring
Surfaces / Talent-Agent Intake, Metadata Blocks, and PODA use the same
`.reading-flow` boundary in thirteen reading regions. Their metadata,
section and beat headings, and full-width evidence occupy ordinary blocks.
Isolated orientation and continuation paragraphs stay in block flow; longer
multi-element passages retain continuous columns. Grammar's specimen section,
PODA's second section title, and independently composed asides keep their
authored position. These routes load the neutral component directly after
`expanded.css`; their route bundles continue to own color, measure, and rhythm.

The AI Systems family also receives a combined narrow-width and enlarged-text
observation through `npm run test:ai-narrow-reading-browser`. Family-owned
wrapping preserves the selected type scale while headings and navigation-card
copy fit their available width. Deliberate code and table scroll regions retain
their local owners. [Issue #567](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/567)
records the source scope and the distinction between automated engine evidence
and native-browser confirmation.

Eight independently styled examples opt their `main` reading into
`.debrief-reading`: FMI Clinical Trial Coordination, FMI LIMS/ELN, Genomic
Viewer, Prompt-Side Conditions, Initiative Costing, Recoverable Enterprise
Forms, One Figure, Several Readings, and Who To Believe. The shared Debrief
component supplies emergency word wrapping at that authored boundary while
tables keep their existing intrinsic measures and local scrolling. Other
component consumers retain their existing typography owners.

`npm run test:linked-reading-containment-browser` observes the eight readings
at 320px and 390px with ordinary and doubled root text, alongside Conditioning
Field as an independent control. Individual text fragments, ordinary desktop
composition, real keyboard controls, local evidence access, alternate modes,
and restored wrapping faults provide the fitting evidence. The two narrow
reading suites share the same text-observation helper and retain their distinct
consumer populations. [Issue #568](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/568)
connects this repair with the original enlarged-text discovery.

`npm run test:ai-systems-reading-layout-browser` exercises the twenty-six
AI Systems / Shared Machinery primary and directly linked example readings,
plus the Debriefs parent, in Chromium, Firefox, and Playwright WebKit. The
route population distinguishes authored reading links from global navigation,
external references, and embedded instrument interiors. Shared Machinery and
the other block/grid readings retain their existing composition.
[Issue #498](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/498)
records the inventory, paint-sensitive observations, and acceptance boundary;
[Issue #499](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/499)
receives the separate Technology Fit instrument header repair.

### Reference figures

The Debrief reading component also owns the dense reference-interface figure
frames used by Genomic Viewer, FMI Clinical Trial Coordination, FMI LIMS/ELN,
Humatics, and Who To Believe. Their 35 figures keep source-size links and
HTML-owned image identities. Landscape frames keep a 56rem reading canvas
inside a named keyboard-scrollable region; portrait frames fit within 42rem.
The component preserves the shared figure's full-width behavior through 64rem;
the later shell and route rules retain their rail and composition overrides.
Print releases the local scrolling frame into the page's reading width. Two
extended visuals opt into a centered caption boundary so their readable text
stays with the local painted field while the media keeps its wider geometry.

`npm run test:debrief-reference-figures-browser` checks the figure family and
its width seams across Chromium, Firefox, and Playwright WebKit, including
keyboard access, portrait fit, bounded-caption geometry and text containment,
unchanged media width, alternate media, and restored cascade faults.
The existing image-alternatives source contract retains semantic and image
identity coverage. [Issue #51](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/51)
receives the bounded extraction while keeping broader legacy ownership open.

### FMI companion panels and navigation

FMI LIMS/ELN's six companion panels keep their headings above the body.
`fmi-lims-eln-replatforming.css` gives five longer bodies up to two continuous
columns when two useful measures fit; the short Context Tree note uses a
compact panel. Available width includes the reading rail's reserve, so the
column count can decrease when the rail first appears. Print returns these
bodies to one continuous reading. The shared Debrief component supplies
explicit borders and three repeating accents to the sixteen canonical
six-beat scans; Genomic Viewer and Field Inspection retain their later palette
rules. Beat names and borders convey grouping alongside color.

The authored FMI navigation uses `fmi-reading-rail.js` and
`styles/routes/fmi-reading-rail-state.css`, loaded after the shell owners.
“Reading” tracks the section crossing the reading line; “Selected” retains
the recognized URL destination. Native links, fragment history, and keyboard
focus remain browser-owned. Compact rail labels expose a viewport-contained
preview during deliberate keyboard or pointer inspection. Activation and resumed
page scrolling dismiss that preview while the horizontal current marker remains
slightly enlarged. Touch navigation keeps the reading field clear; the selected
URL destination retains its separate outline and accessible state. The page's
method companion links intentionally
open full-view tools in new tabs, with visible icons and accessible cues.

`npm run test:fmi-reading-room-browser` observes actual text fragments,
heading order, responsive seams, canonical scan borders, alternate media,
and method-link closure. `npm run test:fmi-reading-rail-browser` exercises
state transitions, history, reflow, compact-label inspection and dismissal across
input modalities, and scriptless behavior.
Both include restored faults and Chromium, Firefox, and Playwright WebKit
observations. [Issue #506](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/506)
holds this receiving boundary and the related Debrief room audit.

### Companion prose and code

The shared Debrief reading component also offers opt-in companion bodies.
`debrief-companion-reading` gives sustained prose at most two continuous
columns when two 26rem measures fit. `debrief-companion-regions` places a
quotation and its onward references in adjacent, intact reading regions.
Their headings remain outside the distributed body. Available container width
and enlarged text determine when these bodies return to one lane. The explicit
`debrief-companion-frame` opt-in reserves the rail’s current side of the
reading field and allows long words to wrap inside the frame. Screen frames
use a 2.5rem total narrow reserve and the shell’s 10rem desktop evidence-field
reserve; compact notes and the Python example retain their smaller useful
measures through `--debrief-companion-measure`.

The same opt-in frames set a screen-only `--debrief-companion-inline-floor`
for narrow reading. Each existing padding owner consumes this lower bound
while retaining its own fluid growth, maximum, vertical spacing, and print
fallback. The owners remain `expanded.css`, the Debrief composition contract,
the Benchmark readings route, the Prompt-Side and Field Inspection styles,
and Distributed Inspection's local style. Native list gutters retain their
numbering space; visitor text size and the outer reading-rail reserve keep
their separate owners. `npm run test:debrief-companion-spacing-browser` checks
all thirty-eight frames across fifteen routes at ordinary and enlarged text,
with desktop, wide, print, native-marker, focus, and restored-spacing controls.

Code companions pair explanation with a labelled keyboard-scrollable code
region when the example's useful line width and a 26rem explanation both fit.
The JavaScript and HTML examples keep their own measured code widths; the
longer Python example retains its introduction, code, and return in a bounded
vertical panel. Code bytes and source order remain with the authored example.
Print wraps code into the available page width.

`npm run test:debrief-prose-code-room-browser` checks all twelve opted-in
panels across seven routes in Chromium, Firefox, and Playwright WebKit.
Actual text fragments, responsive transitions, keyboard-reachable code line
endings, disclosures, enlarged text, alternate media, and restored layout
faults establish the receiving behavior. The ordinary Debrief layout, catalog,
and reference-figure suites retain their separate contracts.

Short evidence and operating notes use `debrief-companion--compact` to keep
their painted frame near a readable paragraph measure. The cap scales with
text and retains space beside the selected narrow rail marker; long words
wrap within the frame as text grows. All seventeen
opted-in notes preserve their complete source qualifications and destinations;
Field Inspection's sampling prompt remains an intact native disclosure, and
its four-card prospective ledger keeps its wide comparison layout.

`npm run test:debrief-evidence-room-browser` observes these notes across nine
routes, including the selected rail marker's paint, source-adjacent widths,
enlarged text, print, forced colors, onward-link focus, both disclosure states,
and restored frame or gutter faults. The Field Inspection delivery check
retains its source-to-pilot parity role.

### Ordered companions

Ordered companion bodies retain two distinct reading sequences. Six visual
descriptions use `debrief-ordered-reading` for continuous chronological columns;
whole native numbered items travel together. Two procedures use
`debrief-procedure` and `debrief-ordered-steps` for rowwise pairs when their
containers provide two useful lanes. The short menu-detour description retains
one compact frame. Introductions, headings, and consequences keep their authored
positions around those lists; media `aria-details` retains its exact receiver.

`npm run test:debrief-ordered-room-browser` checks all nine panels across five
routes, including actual item and marker geometry, column-start alignment,
chronological or rowwise sequence, responsive seams, narrow/enlarged states,
print, forced colors, accessible relationships, and restored layout faults.
The prose/code and ordered suites share a frame/heading/rail paint observation;
each suite retains its own content behavior. The compact-note suite also checks
enlarged desktop text because its measure scales with the text.

[Return to Context Canvas](README.md).
