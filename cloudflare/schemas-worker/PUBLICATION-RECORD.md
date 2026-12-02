# Schema Worker publication record

This record keeps the documented peer-release and production observations with their source coordinates. Current release owners and live checks establish a later receiver state.

## Accepted peer-release coordinate

The selected publication is bound to the reviewed Pages release:

| Role | Coordinate |
| --- | --- |
| Exact Worker publication | `a8f9c75244f72e9ec9bec195e6fc0c324ccf8424` |
| Semantic and schema source | `a5ed640bb0982044d46e6e874867eb8f0e760169` |
| Pages release | `pages-v0.4.0` |
| Annotated tag object | `2c253529e85f3b853e139a4c5fd6d83cd328037e` |
| Reviewed Pages projection | `4a4a37633e81a80f1ef45386ce22d3de4657384d` |
| Complete Pages closure | `80cb2f1100adaedcda8179abbd4e1c84bcc8fbc5af60ce6eab4ec37cf587d2cb` |

`accepted-publication-lock.json` records the exact Worker-tree coordinate.
`publication-manifest.json` records the selected source and annotated Pages
coordinate. Preparation verifies the tag binding before it receives shared
files. The source revision remains the meaning and schema coordinate; the Pages
projection remains the reviewed peer artifact used for exact cross-receiver
comparison.

Issues [#1001](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/1001)
and [#1008](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/1008)
record this successor publication's lock, promotion, activation, observation,
and recovery receipts.

## Active production observation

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
