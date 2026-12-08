# cPanel projection reference

The projection manifests and runnable source own current membership and behavior. This guide records the source, routing, and verification details used to assemble the cPanel carrier.

## Current entry condition

The tracked production configuration selects the accepted 40-route Context
Canvas collection, its non-indexed `404.html`, and the complete local file
closure those documents need. The retained anonymous-composite landing stays
outside this initial visitor collection. `primary-route-manifest.json` records every
selected source and its document-root destination explicitly.

`production-projection.config.json` has this shape:

```json
{
  "id": "prod-projection.configuration.v1",
  "version": "1",
  "primary_manifest": "deployment/cpanel/primary-route-manifest.json",
  "asset_inventory": "context-canvas-project-surface/asset-inventory.json",
  "iframe_origin_robots": "deployment/cpanel/iframe-origin-robots.txt",
  "css_projection": {
    "id": "prod-projection.css-profile.v1",
    "profile": "about-conservative-v1",
    "consumer": "context-canvas-project-surface/context-canvas/index.html",
    "output_directory": "assets/css",
    "tool": {
      "name": "csso",
      "version": "5.0.5",
      "options": {
        "restructure": false,
        "forceMediaMerge": false,
        "comments": false
      }
    }
  },
  "publication": {
    "base_url": "https://vik.guru/",
    "source_root": "context-canvas-project-surface/context-canvas",
    "public_reference_config": ".env.public"
  }
}
```

### Stylesheet projection

`css_projection` is one bounded production distribution profile. It discovers
About's stylesheet order from its tracked head. Fifteen contiguous base
stylesheets, including the nine native Studio stylesheets, become one file.
The stylesheet inside `<noscript>` loads when scripting is unavailable, and
the later `canvas-shell.css` link keeps its own file. These three outputs carry
their full SHA-256 digests beneath `assets/css/`. The same profile can replay
the earlier six-base-stylesheet About page. Both versions accept the default
all-media setting and explicit `media="all"` on their base and noscript links.

Before CSSO runs, repository-local CSS references resolve from each original
source location to the generated output location. Query strings and fragments
remain attached. Root-relative references stay root-relative after resolving
inside `publication.source_root`; like relative references, they must be part
of the selected carrier closure. External, `data:`, and fragment-only
references remain in their authored reference class. Missing or escaping local
references, runtime `@import`, composed `@charset` or `@namespace`, invalid CSS,
string-form `image-set()` sources, ambiguous encoded local paths, a changed or
ambiguous stylesheet loading graph, a tool or profile mismatch, and a
portable-path collision stop projection formation. The loading-graph parser
uses source spans and HTML data-state boundaries; comments and raw or inert
regions cannot supply stylesheet owners.

At source `2d8e708`, an enhanced screen moves from seven stylesheet
requests and 78,460 raw bytes to two requests and 56,443 raw bytes; the
independently compressed sums move from 18,215 to 12,069 gzip-9 bytes and from
15,243 to 10,679 Brotli-11 bytes. The scriptless path moves from eight requests
and 78,868 raw bytes to three requests and 56,740 raw bytes; gzip-9 moves from
18,418 to 12,214 bytes and Brotli-11 from 15,404 to 10,786 bytes. These are
repository-side distribution observations. The final carrier manifest binds
the generated filenames and digests; deployed transfer claims begin with the
signed-out receiver observation.

### Primary assets and iframe policy

The primary manifest alone selects primary files and public paths.
`asset-inventory.json` describes the images already selected by the primary and
iframe builders: family rules name the owner, visitor job, accessibility-text
owner, build consumers, source relationship, and recovery condition. The
inventory stops a build when a selected image has no single semantic family;
it cannot add an output.

The generated deployment manifest resolves those rules into one record per
selected image. Each resolved record carries a stable semantic key, canonical
source, media kind, dimensions read from exact source bytes, byte count,
SHA-256, authored consumers observed through the existing reference resolver,
build consumers, public-path standing, selected closure, derivative or variant
relationship, and every primary or iframe projection. The output rows carry
the same semantic key, so an iframe alias and a primary path remain traceable
to one source asset.

Each family declares whether its primary path preserves the complete repository
source path or its path beneath a named source root. The assembler verifies the
primary manifest against that declaration and records iframe route projections
separately, so `public_path_standing` describes observed geometry rather than a
general policy claim.

Semantic provenance and transport standing answer different questions. A GIF
or poster generated from a named film and profile retains that relationship in
the inventory while the production projection can still carry its committed
bytes unchanged. Authored raster variant sets record their relationship and
the current absence of a generation profile without treating filename suffixes
as dimensions.

`iframe_origin_robots` gives the iframe host its own reviewed root
`robots.txt`. The file carries the same search, person-directed retrieval, and
training-use posture as the primary source while remaining independent of the
versioned `/v1/` iframe package. The primary `robots.txt` keeps the primary
sitemap; the iframe-origin file omits a sitemap because this projection does
not publish one for that host.

The referenced manifest uses one explicit entry for every primary output:

```json
{
  "id": "prod-projection.primary-route-manifest.v1",
  "version": "1",
  "files": [
    {
      "source_path": "context-canvas-project-surface/context-canvas/index.html",
      "projected_path": "index.html",
      "media_type": "text/html"
    }
  ]
}
```

### Blob admission and source ownership

Each projection or tagged-carrier read opens one Git process for its selected
repository. It requests full object IDs one at a time, checks each returned ID,
blob type and byte length, and reads the binary payload and its terminator.
The projector admits up to 128 MiB per blob. The transfer reader enforces 256
MiB per entry, 4 MiB per manifest or index, and 1 GiB across the carrier before
allocating each payload. Truncated or malformed replies terminate the operation
and its child. The release receipt pins the reader implementation with the
packaging tool. [Git batch format](https://git-scm.com/docs/git-cat-file#_batch_output)

The assembler reads selected files from regular Git blobs at the accepted
source coordinate. It resolves Registry tokens through the tracked Registry
binding in [`deployment/public-references/`](../public-references/README.md).
The adjacent route binding derives page, asset, iframe, schema, and skill
destinations from their repository-owned manifests and publication selections.
Ignored `.env.public` supplies the professional-profile token in memory. The
plan records both binding receipts, the accepted Atlas receipt, and the external
receiver digest, then rechecks every input before returning. It uses an empty
process environment for this step, so `.env.public` remains the complete
external receiver for a production projection. A tracked-route setting in that
file directs the operator to the corresponding binding owner.

For the About CSS projection, the deployment manifest also records the exact
profile, CSSO package/version/options, consumer and execution context, ordered
source paths and source digests, full output digest, bytes, media type, and the
readable-graph recovery route. The production HTML references only generated
files present in the same output closure. Readable CSS files remain selected
while adjacent routes consume them and provide immediate rollback: remove the
`css_projection` property from tracked configuration and rebuild. Public source
maps remain absent because repository source plus manifest lineage supplies the
inspection path.

### Public routes and publication boundaries

Publication transforms then map the nested Context Canvas root to
`https://vik.guru/`. Canonical, social, JSON-LD, and sitemap identities arrive
from the same tracked route authority; the generated candidate gate compares
their relationships before accepting a projection plan. Local relative
references follow their projected locations. Markdown links resolve through
their complete selected-file closure, including fragments and directory
README targets; repository-only continuations use their accepted public owner
or remain ordinary prose. Visible hosted iframe carriers continue to follow
their exact route manifests. Generated
rows record their source digest and projected digest; unchanged files retain
byte-preserved standing. The ignored `.public-reference-build/` directory is
not an input.

Two Collaboration Skills companion resources are selected for the next schema
Worker publication. Their receiver routes become active when that Worker
publication is accepted; the current Worker manifest continues to describe the
live closure. Source and projection checks can validate the selection while
release-candidate formation remains with its separately authorized release
event.

When a selected primary HTML file is also owned by the Canvas iframe route
manifest, the assembler applies that manifest's shared public metadata at the
publication boundary. The full view and its iframe projection therefore carry
one author declaration, one Apache-2.0 relation, one visitor-boundary context
and canary stack, and one copy-local attribution notice. Sources that already
carry the complete bundle, such as Threadkeeping Ledger, retain their authored
copy without a duplicate. The Canvas route manifest remains the selection
authority; the production configuration adds no parallel decoration list.

The assembler also keeps the Core vocabulary decision at its current owner.
If a selected primary file or the accepted iframe package still carries the
placeholder Core authority, assembly stops at Issue #110. Continue after that
Issue supplies an accepted namespace and the source-owned projections and
complete iframe package have been regenerated together.

[Return to cPanel production projection](README.md).
