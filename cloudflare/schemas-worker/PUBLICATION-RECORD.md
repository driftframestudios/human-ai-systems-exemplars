# Schema Worker publication record

Use the first table to reproduce the reviewed files and the second to identify
the version serving requests. [Issue #1161](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/1161)
tracks promotion, deployment and signed-out verification.

## Accepted peer-release coordinate

The selected publication is bound to the reviewed Pages release:

| Role | Coordinate |
| --- | --- |
| Exact Worker publication | `10723160fd90293d52560270a34f79dc14930312` |
| Semantic and schema source | `4e2afea7cdb1f1c3043c97e06f4e283568f9be23` |
| Pages release | `pages-v0.6.0` |
| Annotated tag object | `1d5011cfcc9d7449f60453f881152b157bcbcf8c` |
| Reviewed Pages projection | `fcdb2a82ace815803579e989671291a909a2d71c` |
| Complete Pages closure | `41417998603e1217e2ee87a40e758dc7eeb36ec1cc82c87b78e9411cc975de41` |

[PR #1164](https://github.com/driftframestudios/human-ai-systems-exemplars/pull/1164)
preserved the publication commit in main. The [lock](accepted-publication-lock.json)
selects that commit. The [manifest](public/publication-manifest.json) names
the source, tagged Pages build and 241 allowed paths. The 39-skill catalog
and supporting files match the tagged site. The protected production workflow
controls activation.

## Active production observation

On 2026-12-16 the [live manifest](https://schemas.vik.guru/publication-manifest.json)
identified `pages-v0.4.0`. The live catalog listed 31 skills. Cloudflare
reported 100% of traffic on the version below. Capture the active version
again before promotion and retain it for recovery after deployment.

| Production role | Observed coordinate |
| --- | --- |
| Worker publication | `a8f9c75244f72e9ec9bec195e6fc0c324ccf8424` |
| Production source | `prod@cb9bfa7aae82de3cfcd163df8b0257d10a46f44b` |
| GitHub Actions | [Run 44831869760](https://github.com/driftframestudios/human-ai-systems-exemplars/actions/runs/44831869760), attempt 2 |
| GitHub deployment | `7954377317` |
| Serving Worker version | `7fd46e1e-a1ee-447b-969e-f2e22c2ce734` |
| Cloudflare deployment | `bd5dd3af-9925-4ddb-8b2d-d366cb572919` |

The previous v0.3.1 version served 17 schema contracts. Preserve the full
33-contract set during recovery. Compare every frozen route before selecting
a version and use a forward repair for missing coverage.

## Historical v0.3.1 activation

The v0.3.1 Worker closure became active at `https://schemas.vik.guru/` on
2026-10-18 from accepted `prod@a2545cb03e2e3767cfa5abd167f017944498dcd7`.
The signed-out receiver check observed all 17 contracts, 33 schema routes, 27
public-ready skills, 86 skill artifacts, and 160 allowlisted routes. It also
established the declared redirect, byte, media-type, cache, CORS, validator,
conditional-request, `HEAD`, method, and bounded JSON `404` behavior. The
JavaScript-disabled browser check passed at 390 px and 1280 px. Issue
[#531](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/531)
records the activation, Worker-version, and recovery receipt.

| Production role | Accepted coordinate |
| --- | --- |
| Production source | `prod@a2545cb03e2e3767cfa5abd167f017944498dcd7` |
| GitHub Actions run | `39166814705`, attempt 2 |
| GitHub deployment | `7160825687` |
| Active Worker version | `93a84428-b8c4-4f25-aa92-8e64bedf8b77` |
| Active Cloudflare deployment | `f3b1a792-dae6-40d2-9107-fe52b133ac27` |
| Immediate recovery version | `a21e8ecf-01c2-4bac-9c2c-db2a8371b817` |
| Immediate recovery deployment | `3fc0be95-d114-43f7-bdea-470ab3b4d6b7` |

[Return to the Worker README](README.md).
