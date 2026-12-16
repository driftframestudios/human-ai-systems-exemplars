# GitHub Actions policy

## Effective repository settings

The repository API reported this state on 2026-08-26. These values retain that
observation date:

| Setting | Effective value |
|---|---|
| Actions | enabled |
| Selection mode | selected actions and reusable workflows |
| GitHub-owned actions | allowed |
| Marketplace actions from verified creators | blocked |
| Additional allow or block patterns | none |
| Full-length action SHA pinning | required |

Local actions and reusable workflows remain available under the selected-actions
model. Organization or enterprise policy can further narrow this repository
view. A new external action receives a deliberate policy and workflow review
before use.

The Issue #63 reconciliation on 2026-10-03 reads workflow source at
`3355430196a8732cf8b5a2e3d90cb6cc38dbe11c`. Current live account settings,
repository and environment variables, usage, and remaining allocations are
unknown in that source-only observation. This document preserves the recorded
policy and resting activation values; it changes no account setting.

## Immutable GitHub-owned actions

The public-boundary, schema receiver-route, schema publication, schema delivery,
prototype, production-carrier, and two LIMS/ELN proof workflows use these reviewed
GitHub-owned action revisions:

| Action | Reviewed tag | Pinned commit |
|---|---|---|
| `actions/checkout` | `v7.0.1` | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | `v7.0.0` | `820762786026740c76f36085b0efc47a31fe5020` |
| `actions/setup-python` | `v7.0.0` | `5fda3b95a4ea91299a34e894583c3862153e4b97` |
| `actions/cache` | `v6.1.0` | `55cc8345863c7cc4c66a329aec7e433d2d1c52a9` |
| `actions/configure-pages` | `v6.0.0` | `45bfe0192ca1faeb007ade9deae92b16b8254a0d` |
| `actions/upload-pages-artifact` | `v5.0.0` | `fc324d3547104276b827a68afc52ff2a11cc49c9` |
| `actions/deploy-pages` | `v5.0.0` | `cd2ce8fcbc39b97be8ca5fce6e763baed58fa128` |
| `actions/upload-artifact` | `v7.0.1` | `043fb46d1a93c77aae656e7c1c64a875d1fc6a0a` |

The workflows use read-only contents permission. The connected Pages job also
declares `pages: write` and `id-token: write` at job scope, including
verification-only dispatches; its activation input gates the upload and deploy
steps. None calls a reusable workflow through `jobs.<job_id>.uses`.

## Receiver and budget boundary

The recorded policy keeps `main` a budget-active evidence receiver. Its two
advisory jobs require `ACTIONS_BUDGET_MAIN=true`. The successor-owned
public-boundary job has a two-minute ceiling and a one-day aggregate receipt.
Its schema receiver-route job has a six-minute ceiling, runs
`npm run check:schemas && npm run test:schema-pages`, and contributes an
advisory summary for matching changes while preserving the review path.
The prototype-unit job has its own resting switch:
`PROTOTYPE_UNIT_TESTS_AUTOMATIC=false` keeps matching pull-request execution at
rest while confirmed manual dispatch remains available. Focused selections and the enabled PR baseline each use one thirty-minute prototype
job. A confirmed manual `all` selection with `include_browser=true` runs the reading
and production groups in parallel, each with the same thirty-minute investigation
boundary. Manual browser coverage requires `include_browser=true`. An enabled
PR receiver includes the selected browser contracts. Chromium supports every browser-enabled
selection, WebKit joins `iframe` and `all`, and Firefox joins `all`. The
workflow's separate thirty-minute media job runs for matching pull requests
and for confirmed `media` or `all` dispatches. That job installs the locked
Node toolchain, selects the Google Chrome channel provided by the reviewed
Ubuntu runner for its native-video receiver contract, and installs FFmpeg from
a verified APT archive closure. The GitHub-owned cache action restores that
closure by operating system, architecture, resolved package-plan digest, and
runner-image coordinate. A trusted `main` dispatch saves a newly verified
closure after every media test and the Worker dry run passes. Pull-request jobs
consume an accessible default-branch closure and leave publication ownership
with the trusted dispatch.

Cache standing changes preparation time while APT retains package-integrity
authority and every behavioral check still runs. An exact hit, compatible
restore, miss, or unavailable standing appears in the job summary with the
runner image, tool versions, phase timings, test outcome, and Worker
compilation outcome.
GitHub owns cache retention and eviction. A confirmed `main` dispatch can
re-warm an evicted entry after the complete proof passes. The focused rollback
removes the restore and save steps and returns the same manifest to direct APT
installation.
The cache path contains APT package archives; credentials, browser profiles,
generated receipts, logs, and installed dependency trees remain with their
existing owners. Same-ref manual suites can supersede one another. The
LIMS/ELN proof jobs require both `ENABLE_GITHUB_ACTIONS=true` and a selected
confirmation. Nucleus jobs have a thirty-minute ceiling; enterprise offline
and database matrix jobs have fifteen- and thirty-minute ceilings respectively.
Those ceilings remain distinct from approved allocations.

The production-carrier lane accepted in PR #255 receives matching `main` pull
requests, including drafts, and manual dispatch. Its read-only ten-minute job
tests production contracts. Pull requests exercise immutable
`production-v0.2.0` as a historical regression fixture; manual dispatch
requires an explicit annotated `production-vMAJOR.MINOR.PATCH` tag. The lane
grants no host credential or deployment action. Preserve that trigger posture.
The human budget owner has approved **300 minutes per
month** for this lane, adjustable through a later explicit budget decision.
The allowance is a human-held budget; automated monthly metering is outside
the declared workflow contract. Current usage and remaining allocation stay
unknown in this source inventory. Workflow triggers, permissions, and activation
remain unchanged.

`release` and `prod` each retain the recorded approved 300-minute allocation
per collaboration cycle. One shared schema-delivery workflow gives both
branches a 12-minute automatic contract. It installs the separate root and
schema Worker locks, verifies schema identity and the checked-in accepted Worker
publication independently from later source drift, proves the reviewed dependency
path, runs Worker unit tests, dry-runs the bundle through the nested
Wrangler CLI, and inspects the selected public artifact through the pinned
secret-material reader. Visual review, live observation, scheduling, and
broader package questions retain their own deliberately selected routes.
Superseded contracts cancel.

Only a successful `prod` push can enter the connected deployment job. Its
eight-minute ceiling, single production concurrency group, branch-restricted
`prod` environment, credential check, active-receiver condition, and repository
variable `SCHEMA_WORKER_DEPENDENCY_GATE=open` keep the accepted
`cloudflare/schemas-worker` bundle aligned with the existing Custom Domain. The
reviewed Wrangler `4.173.1` / Miniflare `5.20261208.1` / Undici
`8.13.1` / Sharp `0.35.5` chain satisfies the dependency floor owned by
Issue #659. The dependency gate remains a human-held
activation control. Each admitted job finishes the selected deployment and
records the accepted repository coordinate. Its deployment log names the new
Worker version; Cloudflare deployment history and the linked Issue receipt
preserve the preceding Worker version as the recovery coordinate.

The first connected exercise used `prod@369b61b79dfe3d245c1193567d9f715263927670`.
Run `38411427064` attempt 2 retained that exact push SHA and ref. The contract
passed and the deployment job was admitted; the receiver list then returned to
`[]` and the dependency gate to absent. The admitted deployment completed, and
the signed-out checks passed. Completed Issue #406 records the live receiver,
Worker-version, and recovery observations. Completed Issue #531 records the
accepted v0.3.1 successor's protected promotion, activation, and signed-out
acceptance.

The v0.3.1 successor used the same bounded route at
`prod@a2545cb03e2e3767cfa5abd167f017944498dcd7`. Run `39166814705` attempt 2
rechecked that exact push coordinate and admitted the deployment job after the
contract passed. Following explicit human authorization, an operator returned
both repository gates to rest while the admitted job completed. Signed-out
receiver and browser checks then established all 160 allowlisted routes and
both no-script viewport states. Issue #531 records that historical activation.
The [Worker publication record](../cloudflare/schemas-worker/PUBLICATION-RECORD.md)
separates the selected release from the verified deployment and recovery version.

The Pages workflow receives an exact accepted source commit, reviewed `docs`
commit, and `pages-vMAJOR.MINOR.PATCH` release tag through manual dispatch. One
connected fifteen-minute standard-runner job verifies the source, projection,
tag, and artifact, then conditionally uploads and deploys in the same job.
The default `activate_deployment=false` keeps publication steps resting. Pages permissions
are job-level, and the `schema-pages` concurrency group serializes runs with
`cancel-in-progress: false`. PRs #308/#309 record the accepted tagged-release
transition. The generated public `release.json`, its annotated tag, and the
matching workflow receipt identify the active Pages coordinate. Issue #1161 records the
active `pages-v0.6.0` release. Issue #1053 records `pages-v0.5.0`, the immediate
Pages recovery point. The Worker follows its own protected deployment process.
Each selected pair starts after its source reaches `main` and its projection
reaches `docs`; the documented `github-pages` environment admits both branches.
The recorded legacy `docs:/` source remains the recovery route.
Evidence budgets and deployment authority stay independent:
the documented `DEPLOYMENT_ACTIVE_RECEIVERS=[]` posture lets release and
production contracts run while the production upload rests. Naming `prod`
and opening the dependency gate admit that connected deployment only after the
branch-restricted environment provides its account coordinate and
least-privilege token. Release remains a contract receiver and carries no route
to the live Worker. The repository's paid-overage boundary remains $0; a named
human can return the receiver or dependency variable to its resting value when
its allocation or useful receipt settles.

[AUTOMATION.md](AUTOMATION.md) inventories all eight workflows and their source
owners. [ENVIRONMENTS.md](ENVIRONMENTS.md) retains environment and variable
ownership. Record month-level allocation when an authorized activation change
occurs. Current usage and account enforcement require a separately scoped live
observation; the historical settings and declared workflow gates remain useful
without presenting them as newly observed account state.

Third-party Marketplace actions, external actions outside the allowed
organizations, hosted visual sweeps, broad package validation, and recurring
general CI remain outside the current receiver set. A concrete receiving job
and approved budget can introduce the smallest fitting addition.

## Sources

- [Managing GitHub Actions settings for a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)
- [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use)
- [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

The prototype job can reuse Playwright system packages across runner images when the OS, architecture, engine set, Playwright version and resolved package plan agree. The installer validates each restored archive against fresh APT metadata. The resolved package versions, engine selection, Playwright version, runner image, OS and architecture identify each entry. A group on a confirmed browser dispatch on `main` can publish its engine closure after its assigned proof succeeds. The full run requires both browser groups. [Automation guide](AUTOMATION.md)
