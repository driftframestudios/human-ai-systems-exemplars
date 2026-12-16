# Dependency security floors for fast-uri and Worker tooling

## Desired state and current owner

The repository root resolves every `fast-uri` instance to exact version
`4.2.3`. The root and schema Worker resolve one reviewed toolchain:
Wrangler `4.173.1`, Miniflare `5.20261208.1`, Undici `8.13.1`,
Workerd `1.20261208.1`, and Sharp `0.35.5`.

[Issue #659](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/659)
records the preceding Wrangler 4.155.0 decision and its acceptance evidence. Issue #292 and PR #291
established the earlier fast-uri floor. Issue #402 established the preceding
Wrangler and Sharp path. Those completed records retain their historical
coordinates.

After a root or schema-Worker dependency update, run the dependency-security
check and every affected schema, Worker, and Wrangler consumer before proposing
acceptance.

## Reviewed resolution

| Package or edge | Reviewed coordinate | Purpose in this repository |
| --- | --- | --- |
| `Ajv -> fast-uri` | `fast-uri 4.2.3` | Local schema parsing and validation |
| root and schema Worker | `wrangler 4.173.1` | Worker build, local emulation, dry run, and deployment tooling |
| `Wrangler -> Miniflare` | `5.20261208.1` | Wrangler-owned Worker emulation |
| `Miniflare -> ws` | `8.23.1` | WebSocket transport in local emulation |
| `Sharp -> semver` | `7.8.6` | Dependency version parsing |
| `Wrangler and Miniflare -> Undici` | `8.13.1` | HTTP behavior used by the development toolchain |
| `Miniflare -> Sharp` | `0.35.5` | Image support in the Wrangler toolchain |
| `Wrangler -> Workerd` | `1.20261208.1` | Local Worker runtime selected by Wrangler |

The root manifest pins `fast-uri 4.2.3` through npm's root-only override
mechanism. Ajv 8.20.0 declares `fast-uri ^3.0.1`; the exact override
intentionally crosses that range. Draft-07, 2020-12, schema-consumer, and URI
regressions therefore remain part of acceptance.

Both package owners pin Wrangler `4.173.1`. Wrangler and Miniflare select
Undici `8.13.1` directly. Each supports Node 22.19.0 and later, including
the repository's reviewed 22.23.4 runtime. Both Worker configurations preserve
full invocation logging and disabled tracing across deployment. Review future
logging changes alongside the Cloudflare script settings and configuration tests.

## Advisory observation

The fast-uri `4.2.3` floor covers four successor mechanisms:

- [GHSA-w74x-v6f9-j3xg](https://github.com/advisories/GHSA-w74x-v6f9-j3xg)
  — percent-encoded scheme handling;
- [GHSA-xhq7-xmqj-769h](https://github.com/advisories/GHSA-xhq7-xmqj-769h)
  — relative-reference normalization;
- [GHSA-wjr9-j795-jxcr](https://github.com/advisories/GHSA-wjr9-j795-jxcr)
  — domain-host delimiter handling before WHATWG canonicalization; and
- [GHSA-333x-w4r6-6crp](https://github.com/advisories/GHSA-333x-w4r6-6crp)
  — first-segment colon handling in suffix references.

The same floor retains the earlier corrections for
[CVE-2026-86472](https://github.com/fastify/fast-uri/security/advisories/GHSA-hrr3-gc8f-f4qj)
and
[CVE-2026-86818](https://github.com/fastify/fast-uri/security/advisories/GHSA-jvvf-x445-j334).

Issue #659 records the earlier Undici 7.30.1 decision. The current check
admits the exact 8.13.1 release and tests neighboring and prerelease versions.
The new Miniflare dependency updates ws, and both Sharp installations now
resolve the same semver patch. Check each installation separately because
npm can preserve different valid transitive versions in each lock.

The December 2026 audit found a clean schema Worker tree. Five moderate
root findings remain on the HTML, CSS, SVG and JavaScript tooling paths.
The production-only audit covers a different set of dependencies. Record
both results when reviewing a successor.

## Source-owned enforcement

The root `package.json` declares:

```json
"overrides": {
  "fast-uri": "4.2.3"
}
```

The root and `cloudflare/schemas-worker/package.json` each declare exact
Wrangler `4.173.1`. Their generated locks record the complete selected
resolution and integrity. The reviewed locks were regenerated with npm 11.20.0
under Node 22.23.4 and retain the accepted Sharp and libvips platform metadata.

The dependency-security test verifies the two manifest and lock authorities,
each installed package, the shared Wrangler closure, stable version floors,
Ajv's actual fast-uri resolution, the six fast-uri mechanisms, and both Ajv
schema dialect consumers.

## Fitting observations

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm --prefix cloudflare/schemas-worker ci --ignore-scripts --no-audit --no-fund
npm ls fast-uri --all
npm ls wrangler miniflare undici sharp workerd ws semver --all
npm --prefix cloudflare/schemas-worker ls wrangler miniflare undici sharp workerd ws semver --all
npm run test:dependency-security
node --test tests/investment-analysis/core.test.mjs tests/schema-pages/builder.test.mjs tests/narrative-architectures/schema-contracts.test.mjs
npm run check:schemas
npm --prefix cloudflare/schemas-worker run check:accepted-publication
npm --prefix cloudflare/schemas-worker test
npm --prefix cloudflare/schemas-worker run test:browser -- https://schemas.vik.guru
npm run build:schema-delivery
npm run check:schema-delivery
npm run dry-run:schema-delivery
npm run dry-run:schema-delivery:release
npm run dry-run:r2-video-delivery
npm run dry-run:context-canvas-field-pilot
npm run test:node-runtime
npm run check:node-routes
npm run check:readme-routes
npm run security:secrets:staged
npm audit --json
npm --prefix cloudflare/schemas-worker audit --json
npm audit --omit=dev --json
npm --prefix cloudflare/schemas-worker audit --omit=dev --json
```

A clean install establishes reproducibility. Dependency identity checks
establish the reviewed resolution. URI and Ajv regressions establish their
named parser behavior. Worker tests and dry runs establish repository consumer
compatibility. Audit output supplies the advisory inventory available at
observation time. Each signal retains its own evidence boundary.

The browser command observes continuity at the live accepted receiver. Local
Worker tests and Wrangler dry runs establish candidate compatibility. During a
selected publication cycle, `npm --prefix cloudflare/schemas-worker run
check:publication` compares the candidate source with the accepted publication;
source drift remains expected while publication is held.

## Scope, recovery, and retirement

This record covers the repository-root and schema-Worker npm installations.
Other dependency trees retain their own lockfiles and observations. The
accepted pre-change manifests and locks remain the recovery coordinate if a
consumer exposes a compatibility gap.

Retire or narrow the fast-uri override when each direct owner naturally resolves
a reviewed secure version, a clean install confirms the resulting graph, and
the focused compatibility checks pass. A later advisory, direct-dependency
upgrade, or changed Worker consumer reopens the version decision through
Issue #659 or a linked successor.
