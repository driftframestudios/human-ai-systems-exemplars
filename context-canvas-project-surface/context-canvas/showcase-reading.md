# Showcase reading modes

The nineteen catalog card slugs use their card's available width, owned by
`.debrief-catalog__card .project--slug` in `styles/routes/debriefs.css`.
Floated media then shapes the text's actual line room; the foundation's
balanced wrapping remains active. The shared `--canvas-heading-measure`
continues to supply the 32ch limit for ordinary headings across Context
Canvas. `npm run test:debrief-card-measure-browser` checks actual title
fragments, float clearance, responsive seams, enlarged text, reading modes,
and a restored 32ch fault across three browser engines. The repair gives
these short orientation headings the room their cards already provide;
font choice and title wording continue to determine individual line breaks.

## Choose a reading mode

The [Showcase](debriefs.html) collects case studies and articles at the existing
`debriefs.html` address. Full Detail shows all catalog cards. Summary opens
six-field accounts with related media and two independently expandable quick
scans. Each summary covers Situation and stakes, Scope and role (with optional
dates), Challenges, Key decision, Results, and What this enables. Case Study and
Article link directly to their respective readings. In Collection at a glance,
choose a format or topic to filter the catalog. Point to a card or focus one of
its links to preview the reading. The image and reading button open the same
destination. The return arrow restores the collection view with its filters intact.

## Edit shared summaries

In `debriefs.html`, find the
`template[data-case-brief-projection]` for the case-study filename. Edit the
orientation, six fields, or basis and limits there. Run
`npm run build:debrief-case-briefs` to carry your edit into the same case
study’s At-a-Glance section at `#case-brief`. On screen, the case-study header
introduces the work and At-a-Glance starts with the six fields. The catalog’s
Summary mode displays the shared introductory paragraph. You can also start with an edit
on the case-study page or in the [compact source](../data/debrief-case-briefs.source.html).
Quick scans and related media belong to the catalog summary. Full Detail card
descriptions belong to their individual cards.

`npm run check:debrief-case-briefs` checks all sixteen routes without writing.
The builder compares edits with the last synchronized version recorded in the
compact source. If two copies contain different revisions of the same summary,
it names the route and the edited files before writing. Combine the wording you
want in those copies and rerun the build. A second build on synchronized files
preserves their formatting.

## Edit compact HTML

Open the page with Prettier in your IDE, edit it,
then run the pinned minifier from the repository root. This command returns
the About page to compact form.

```sh
npm run minify:html -- -o context-canvas-project-surface/context-canvas/index.html context-canvas-project-surface/context-canvas/index.html
```

The [HTML Minifier configuration](../../html-minifier.config.json) preserves
attribute quotes for the Prettier editing workflow. Leave
`--remove-attribute-quotes` out of the command and keep
`removeAttributeQuotes` set to `false`. The same configuration controls
conservative whitespace collapse, redundant attributes, default type
attributes, the short doctype, and inline CSS and SVG minification.

## Verify reading modes

The focused browser contract checks all sixteen compact accounts, thirty-two
independent disclosure controls, closed initial state, state-aware labels,
related media, grouped EHR behavior, accurate status counts, repeated mode
changes, and the complete-reading action across narrow, responsive-seam, and
desktop widths. Forced-colors and print checks preserve the controls and their
complete reading. Chromium and WebKit also open the page directly from the
local filesystem so this bounded projection stays independent of sibling-page
requests.

## Maintain responsive images

The five Debrief project-reference families retain their accepted, unsuffixed
WebPs as full-size inspection targets. The Boolean Building Blocks and Queue
families combine working-system screenshots with current Core Architecture
examples shared by their Debriefs and the relevant AI Systems readings; the
captions and surrounding prose distinguish those roles. Catalog-specific canonical
WebPs remain source-only when the page needs only their smaller public carriers.
Run `npm run build:debrief-image-derivatives` after replacing an accepted source.
The repository-owned generator applies named source profiles: full-Debrief
figures receive `960w` and `1920w` candidates, while selected catalog cards and
previews receive `480w`, `960w`, and `1920w` candidates. Each derivative uses
`cwebp` at quality 82, method 6, sharp YUV, and preserves the source
aspect ratio. The genomic plate, clinical cohort and laboratory lane card masters
carry the author's copyright in XMP `dc:rights`. Their derivatives retain that
packet. When replacing one of these masters, transfer the approved rights text
from the original (including its Finder comment when supplied) into XMP before
running the generator. The generator skips candidates at or above the source
width, removes a configured candidate that has become stale, reports an
unexpected width, reserves configured width suffixes for derivatives, reports
an orphaned derivative during checks, removes that orphan during builds, writes
through a verified same-directory temporary file, and reports the active
`cwebp` version without treating encoded bytes as stable across encoder
releases. Run
`npm run check:debrief-image-derivatives` to check candidate eligibility, exact
dimensions, source-profile membership, and preserved source aspect ratios
without rewriting the tracked files. Source replacement becomes current by
running the build command; the check reads declared roles and file geometry
rather than checkout timestamps or partial Git history. Review interface text
and geometry in regenerated candidates before rebuilding the production
projection. The extracted table component
and remaining legacy rules keep dense landscape interfaces on a
keyboard-scrollable `56rem` inspection canvas with a `78rem` wide cap, while
portrait views use the narrower `42rem` cap.

## Read video and visual sources

The first native Debrief video appears in
[`choose-your-player-humatics.html`](choose-your-player-humatics.html) after
At-a-Glance and before the architecture navigation. Its accepted R2 MP4 and
poster remain external to the image-only asset inventory. The page owns the
media's semantic standing, accessible name, visible video-only sequence
description, fallback link, and responsive frame; the media-publication
manifest owns the compact carrier and release-state descriptor. The
[`accessible-video-publication` candidate](../../planning/media-publication/draft-skills/accessible-video-publication/SKILL.md)
and its [first receiver exercise](../../planning/media-publication/exercises/choose-your-player-native-video-receiver.v0.1.md)
preserve the reusable preparation and placement decisions.

The accepted Registry visual masters remain the source-level reference for
dependency-free visitor SVGs: the
[`question route map`](../img/plot/registry_question_route_map.svg),
[`narrative relationship map`](../img/plot/registry_narrative_relationship_map.svg),
and
[`narrative-to-execution sequence`](../img/plot/registry_narrative_to_execution_method_sequence.svg).
Each one carries a useful title and description, semantic groups, direct text,
and visual relationships that remain legible without color alone. The later
[`goal-fidelity operating field`](../img/plot/registry_goal_fidelity_operating_field.svg)
extends the same selected `img/plot/` family.

[Return to Context Canvas](README.md).
