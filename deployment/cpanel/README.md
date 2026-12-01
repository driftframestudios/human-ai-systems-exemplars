# cPanel production projection

[Clean URLs, local ZIP builds, and IntelliJ minify/prettify instructions](ROUTES-AND-FORMATTING.md)

The production projection gives one accepted repository coordinate two
disjoint, reviewable, production-shaped document-root closures:

- `primary-public/` carries the explicitly selected `vik.guru` visitor files,
  with the selected Context Canvas `index.html` at its root; and
- `iframe-public/v1/` carries the exact aggregate Core and Canvas package from
  the repository's iframe-route builders.

The generated local preview is `.prod-projection-build/`, an ignored delivery
artifact. Authored files keep their existing repository locations, and the
assembler reads iframe bytes from `createAggregatePackagePlan()` instead of
walking the ignored `.iframe-route-build/` directory.

cPanel receives the same projection through the tracked, generated
`deployment/cpanel/carrier/` closure. A shell-capable account can receive it
through cPanel's managed Git deployment; a shell-free account can receive a
verified archive through the artifact-delivery route. The deployment manifest
binds an accepted source commit `S`; a following carrier-only release commit
`R` transports those bytes. Verification requires `R^1 = S`, an `S..R` diff
confined to the carrier root, and exact agreement among the manifest, the
Bash-readable index, and every carried file. This two-coordinate form avoids
asking a commit to contain its own identifier.

| Arriving with | Begin here | What becomes available |
| --- | --- | --- |
| An accepted production tag that needs a shell-free carrier | [Quick entry](#quick-entry-prepare-a-shell-free-cpanel-carrier) | A deterministic archive, external receipt, and verification route |
| New source ready for promotion | [Accepted release sequence](#accepted-release-sequence) | Source and carrier coordinates, review boundaries, tags, and recovery |
| A live receiver question | [Current exercised response posture](#current-exercised-response-posture) | The latest bounded production observation and its supersession relation |

## Quick entry: prepare a shell-free cPanel carrier

Start with the receiving job and one approved production coordinate. A
tool-supported workflow can prepare the local transfer envelope; the authorized
host operator owns staging, root placement, and recovery.

| Receiving job | Source of payload bytes | Route |
| --- | --- | --- |
| Package an existing release | The selected annotated `production-v*` tag | Use a clean checkout of an explicitly selected, reviewed packaging-tool commit, then form and verify the envelope below. |
| Publish newer source | A newly accepted source and carrier pair | Follow [the accepted release sequence](#accepted-release-sequence), establish `R^1 = S` and a carrier-only diff, then select a new annotated production tag and package it. |

The operator selects `PRODUCTION_TAG`; example tags elsewhere in this directory
identify historical releases. Preserve existing tags when source or payload
changes. The packager reads committed carrier blobs from the selected tag and
records the packaging-tool revision separately. Packaging an existing carrier
uses its committed public bytes; private `.env.public` configuration belongs to
the new-projection build route.

With the repository's declared Node runtime and dependencies available:

```sh
: "${PRODUCTION_TAG:?Set the approved annotated production-v* tag}"
git fetch --tags origin
git rev-parse "${PRODUCTION_TAG}^{commit}"
npm run build:prod-carrier-transfer -- --tag "$PRODUCTION_TAG"
npm run verify:prod-carrier-transfer -- \
  --tag "$PRODUCTION_TAG" \
  --receipt ".cpanel-transfer/$PRODUCTION_TAG/hase-$PRODUCTION_TAG.receipt.json"
```

Keep the locally generated receipt as the trust anchor. The
[shell-free artifact guide](SHELL-FREE-ARTIFACT-DELIVERY.md) owns the complete
formation, fresh-output retry, upload/download comparison, root-relationship,
and recovery instructions. It also explains verification of the downloaded ZIP
against the local receipt and explicit tag before extraction. The host receives
the verified artifact through authenticated File Manager; repository history
and packaging tools remain in the trusted release environment.

Return the selected tag, resolved carrier and source commits, reviewed tool
commit, archive and receipt locations, and normalized verification result.
Archive verification establishes payload identity. The operator's protected
record and signed-out receiver checks establish activation and recovery.
Issue #118 preserves the completed `production-v0.2.0` transport and recovery
handoff as historical release evidence; #251 owns that release's remaining live
assessment. Publishing newer source requires a new accepted source/carrier pair,
tag, and authorized handoff rather than reopening the immutable release.
Issue
[#540](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/540)
owns the current `stable-core-v0.4.0` and `production-v0.4.0` formation,
activation, acceptance, and recovery sequence. Issue #464 preserves the
immutable v0.3.0 release receipt and passes its accepted host and recovery
decisions into the current release.

The tagged GitHub Pages projection followed the cPanel release as a separate
receiver. The visitor carrier operates independently of that Pages artifact.
`pages-v0.4.0` supplies the active schema and skill Pages coordinate. Issues
#1001 and #1008 coordinate that closure's independently gated Worker review and
promotion. Completed Issue #531 records the active v0.3.1 Worker publication,
activation, and signed-out receipt. Completed Issue #406
preserves the v0.3.0 activation lineage, whose accepted Worker now supplies the
immediate platform recovery coordinate.

## Current entry condition

The [projection reference](PROJECTION-REFERENCE.md) explains route membership,
configuration, source ownership, and the evidence behind the current carrier.
The [commands](#commands) and [accepted release sequence](#accepted-release-sequence)
give maintainers the preparation and review routes.

## Commands

```sh
npm run test:context-canvas-head-routes
npm run test:prod-deployment
npm run test:prod-css-projection-browser
npm run check:prod-projection
npm run build:prod-projection
npm run stage:prod-carrier
npm run check:prod-carrier
: "${PRODUCTION_TAG:?Set the approved annotated production-v* tag}"
npm run build:prod-carrier-transfer -- --tag "$PRODUCTION_TAG"
npm run verify:prod-carrier-transfer -- --tag "$PRODUCTION_TAG" --receipt ".cpanel-transfer/$PRODUCTION_TAG/hase-$PRODUCTION_TAG.receipt.json"
```

`check:prod-projection` writes and verifies the newly composed plan in
temporary storage; it does not attest an existing carried artifact.
`test:prod-css-projection-browser` compares the tracked readable graph with the
generated graph across narrow, desktop, and wide enhanced, scriptless, print,
forced-color, and reduced-motion states. Each of the 15 pairs compares document
structure, text, computed styles, pseudo-elements, and geometry. In desktop
enhanced screen mode, the test also changes the onward link’s path and fragment
independently. It reads the document structure after each change and restores
the authored link before exercising keyboard interaction. The suite also checks
stylesheet requests and the expected CSP iframe refusal. It uses tracked bytes
and a local fixture for the professional-profile destination.
`build:prod-projection` is the explicit mutation boundary and transactionally
replaces only `.prod-projection-build/`. Both commands require the ignored
`.env.public` receiver for the professional-profile destination; Registry
routes come from tracked input. A custom repository-owned fixture can be named with
`-- --config path/to/config.json`.

`stage:prod-carrier` transactionally replaces only the tracked carrier root.
It may be repeated while that root is the worktree's only open change.
`check:prod-carrier` runs after the carrier is committed and proves the source,
release, diff, manifest, index, and file closure without activating a host.
The transfer builder reads that closure from an annotated production tag and,
by default, writes a deterministic ZIP plus external receipt beneath ignored
`.cpanel-transfer/`. The verifier reopens the archive, enforces portable regular
files and explicit size/count bounds, and compares every carried byte with the
tag before any host activation.

## Accepted release sequence

1. Promote the reviewed source through `main`, `stg`, and `release` into
   `prod`. When the protected destination requires a current-base head, create
   a temporary branch at exact destination `D`, merge exact accepted upstream
   `U`, and review candidate `C` with parents `[D, U]`. For
   `release → prod`, verify that source paths outside
   `deployment/cpanel/carrier/**` equal `U` and that the complete carrier
   subtree equals `D`. Merge the reviewed candidate with a merge commit and
   verify accepted `prod` source `S` has parents `[D, C]`; squash, rebase, and
   fast-forward results do not satisfy this receipt. Recheck both path
   relationships on `S`. Its retained carrier is historical downstream state
   rather than a fresh cPanel delivery candidate. The
   [protected destination promotion adapter](../../BRANCHING.md#protected-destination-promotion-adapter)
   and [Issue #469](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/469)
   record this procedure and its focused checks. Run the checker with full
   commit IDs before carrier formation:

   ```sh
   npm run check:promotion-topology -- \
     --upstream "$U" --destination "$D" --candidate "$C" --result "$S" \
     --retained-root deployment/cpanel/carrier
   ```

   PR #470 supplies its first worked `release → prod` receipt; the
   [publication stabilization
   runbook](../../.agents/runbooks/core-iframe-publication-stabilization.v0.1.md#worked-destination-based-production-promotion--2026-10-12)
   records the exact result.
2. Start one carrier branch from exact `S`, run `npm run stage:prod-carrier`,
   and commit only `deployment/cpanel/carrier/**`.
3. Run `npm run check:prod-carrier` on that branch and review the generated
   manifest, index, and projection changes.
4. Merge the carrier pull request only while `prod` still names `S`. The
   repository's ordinary reviewed merge form is valid because the resulting
   `R` keeps `S` as its first parent and changes only the carrier root.
5. Check the exact merged `R`, then select the host-supported receiver:
   - a shell-capable cPanel account performs **Update from Remote** followed by
     **Deploy HEAD Commit**; or
   - a shell-free cPanel account runs the repository-owned transfer-envelope
     builder and verifier, stages both outputs privately, and follows the
     ordered cutover and recovery contract.

### Recover from an advancing branch

If `prod` advances before step 4, begin again from the new accepted source and
regenerate the carrier. Updating the older carrier branch would weaken the
`R^1 = S` relationship that makes the handoff inspectable.

If a protected destination advances before its source-promotion review,
record the new exact destination and form a fresh temporary candidate. Preserve
the superseded pull request as its observation receipt. A conflict or path
relationship outside the expected source and carrier boundaries returns to the
owning source lane before production acceptance.

An equal-tree promotion changes Git ancestry and review receipts while the
accepted source tree stays byte-identical. Existing iframe packages,
production projections, media families, tag refs, carriers, and live
deployments remain at their recorded coordinates. A separately authorized
artifact contract starts any rebuild, tag, carrier staging, or activation.
Production carrier staging begins after exact `S` acceptance and may update
commit-bound metadata even when authored source stayed equal.

### Select the receiving path

The human-operated [pull-model enrollment and first cutover](FIRST-CUTOVER.md)
owns a shell-capable managed clone. [Shell-free cPanel artifact
delivery](SHELL-FREE-ARTIFACT-DELIVERY.md) owns File Manager staging, the first
manual pilot, later manual Actions packaging, conditional FTPS, and the PHP
finalizer boundary. An accepted production tag supplies immutable payload
identity in both routes; only the pull route keeps a managed checkout attached
to `prod`.

An authorized iframe-only upload can use the complete generated
`.iframe-route-build/iframes.vik.guru/v1/` directory as the interim `/v1/`
unit. The accepted full iframe-origin closure at `R` is
`deployment/cpanel/carrier/iframe-public/`; it also carries the root
`robots.txt`. The first-cutover guide keeps the manual upload, host response
policy, and later two-root cPanel acceptance distinct.

The top-level `.cpanel.yml` delegates to one repository-relative Bash script.
Real document roots, state paths, and first-cutover allowances live in a
data-only private configuration beside the managed clone; the tracked
`host-config.example` supplies its keys. The first legacy-site backup or
quarantine remains a separate human host action. The installer then accepts an
empty receiving surface plus explicitly named host-owned paths, deploys from
verified Git blobs, and records only bounded current/pending release state
outside the clone.

### Understand the deployment manifest

Each generated deployment manifest binds the Git source SHA; the tracked
configuration, primary manifest, and semantic asset inventory paths, Git blob
IDs, and SHA-256 digests; and every projected file's surface, source path,
output path, media type, byte count, digest, and byte-preserved standing.
Selection and primary payload bytes come from regular Git blobs at that
accepted SHA. A clean checkout may apply a line-ending or content filter, so
checkout bytes are required to remain regular files while the projection uses
the immutable Git-blob bytes.

The aggregate iframe plan is a separately composed input. Its root receipt
digest and deterministic closure digest bind its sorted output paths and bytes;
the deployment manifest calls this an `independent_plan_bound_input` instead
of implying that the primary repository `source_sha` establishes its lineage.
The assembler also checks the aggregate receipt's family routes, counts, byte
totals, and receipt files against the supplied plan. Schema identities and
literal `https://iframes.vik.guru/v1/...` carrier URLs retain their authored
semantic values. Primary files transformed for the production route carry
their source and projected digests; exact copies retain byte-preserved
standing.

Publication-owned URL transformations carry both source and projection digests
with generated standing. Byte-preserved standing remains reserved for exact
copies.
After an explicit build installs the new closure, transaction cleanup reports
either `complete` or `incomplete`. An incomplete cleanup result still reports
the installed closure as successful and leaves transaction cleanup as a
visible local follow-up.

This repository contract establishes deterministic membership, carried bytes,
and a fail-closed host installer for the two closures. Exact cPanel paths,
credentials, the first legacy-site backup, activation, cache behavior, and live
route observations remain with their separately authorized receiver.

## Current exercised response posture

The `production-v0.4.0` signed-out receipt supersedes the earlier v0.3.0
primary-host assumptions while preserving that release as the immediate
historical recovery identity. The active receiver establishes:

- release-bound carrier bytes at the origin, with live HTML differences
  classified against the active managed edge transformations;
- the Cloudflare-managed `robots.txt` preamble as an intentional Bot Preference
  Sync projection around the reviewed authored body;
- `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer` on every
  manifest route;
- manifest-declared types for seven Markdown files, the root web manifest, and
  the exact Strategy Canvas schema route;
- a permanent edge redirect from `www.vik.guru` to the apex with path and query
  preserved; and
- Standard response-body inspection on root, `.html`, and canonical directory
  responses so the selected edge protections can operate.

Bot Preference Sync and Email Address Obfuscation remain active. The reviewed
source keeps the public collaboration address readable; the edge rewrite adds
proportionate friction for mechanical harvesting while preserving the visible
address for human visitors. Capable search agents can still recover this
intentionally public contact route. The 2026-10-19 acceptance pass recovered
the exact authored bytes from all 84 HTML responses after reversing only the
declared Cloudflare transformations. All 351 remaining primary routes were
inspected directly: 350 matched byte for byte, while `robots.txt` carried the
intentional managed preamble. Chromium and WebKit exposed the public address as
visible accessibility text on representative About, AI Systems, and Debrief
routes. AI Labyrinth remains off after the v0.4.0 byte-preservation diagnostic.
These are named receiver decisions rather than source-file transformations,
and live byte receipts classify both managed edge projections explicitly.

Email Address Obfuscation also recognizes 26 `artifact@version` coordinates as
email-shaped text. Chromium exposed all 26 inspected coordinates in the
rendered document, while raw-HTML and script-free readers receive the
edge-obfuscated form. Two self-contained prototypes retain content-security
policies that decline the injected email decoder and JavaScript Detections
scripts. Keep global public-address protection, then use Cloudflare's
`email_off` boundary or a narrowly scoped configuration rule for technical
coordinates and exercise raw-parser plus CSP behavior before claiming parser
parity.

The retained primary-root host policy owns the remaining authored 404 route.
Configure Apache with `ErrorDocument 404 /404.html` so an unknown path keeps
status `404` while serving the manifest-owned page. Use either the active edge
canonical redirect or an origin redirect; one layer owns canonicalization at a
time. Cache classes, HSTS, and CSP remain explicit follow-up decisions whose
exercise and rollback evidence belong in the current release Issue.

## cPanel references

- [First pull-model enrollment and cutover](FIRST-CUTOVER.md)
- [Shell-free artifact delivery and first cutover](SHELL-FREE-ARTIFACT-DELIVERY.md)
- [Set up access to private repositories](https://docs.cpanel.net/knowledge-base/web-services/guide-to-git-set-up-access-to-private-repositories/)
- [Set up Git deployment](https://docs.cpanel.net/knowledge-base/web-services/guide-to-git-set-up-deployment/)
- [Guide to Git Deployment](https://docs.cpanel.net/knowledge-base/web-services/guide-to-git-deployment/)
- [Git Version Control](https://docs.cpanel.net/cpanel/files/git-version-control/)
- [Git advanced configuration and troubleshooting](https://docs.cpanel.net/knowledge-base/web-services/guide-to-git-advanced-configuration-and-troubleshooting/)
- [Git UI timeout advisory](https://support.cpanel.net/hc/en-us/articles/4418071248791-Git-Repositories-may-timeout-when-cloned-or-updated-via-cPanel-s-Git-Version-Control-Feature)
- [GitHub deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys)
