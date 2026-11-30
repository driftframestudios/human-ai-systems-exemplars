# Investment analysis contracts

Source owner for the shared analysis in the Initiative Costing Calculator and Cross-Functional Investment Model Studio. Both original instruments retain their interface, framework, and selected-method roles. This package adds a dependency-free calculation and exchange layer.

## Start with a working instrument

Open the [Initiative Costing Calculator](../initiative-costing-calculator/index.html)
through the repository's [local preview](../../README.md#the-collection-runs-locally-with-a-small-foundation).
The original hosts and this shared package keep separate interface and calculation
owners. The [analysis reference](analysis-reference.md) explains the domains,
exchange, recovery, provenance, and verification in depth.

From the repository root, use the [reviewed Node runtime](../../NODE-RUNTIME.md),
install locked dependencies, and run the focused calculation and projection checks:

```sh
npm ci --ignore-scripts
node --test tests/investment-analysis/core.test.mjs tests/investment-analysis/projection.test.mjs
```

Those tests exercise their named source and projection cases. Browser behavior
and hosted delivery retain the separate checks in the reference.

## Files and authority

- `core.js`: pure formulas, input validation, state migration, canonical serialization, and the validation-input schema generator.
- `studio.js`: local progressive-enhancement controls, semantic tables, recovery, and a plain-text comparison capsule.
- `studio.css`: scoped shared component, projected after each host's existing skin.
- `../../tools/project-investment-analysis.mjs`: deterministic readable inline projection into both HTML hosts. The three files above remain editable authority; marker comments identify each generated copy. Styles and core load in the head, and UI initializes after the host script. The Model Studio retains its inline-only CSP.
- `state.schema.json`: generated, self-contained JSON Schema 2020-12 projection of `core.schema()`, version 0.2.0. Its canonical identifier describes identity; hosted retrieval follows an explicit publication step.
- `example.json`: synthetic material instance with hand-checkable numbers for calculation and exchange review. Company economics and service-outcome findings require their own source evidence.

The historical source-reading baseline for this work is the accepted main tree at `a2b6f4355b87115e078f9f94760fedcfa3734ad0`. The calculator offered six change frameworks, a distinct eight-part attention lens, six editable presets, inline calculations, and a generated leave-behind. Discovery & Alignment supplied the three-quarter default. The Model Studio supplied eight method descriptions, fixed illustrative context, selected-method state, and a Prompt Capsule. About supplied a prose equivalent. The shared layer adds the analysis and an About table while preserving those roles.

## Two axes

[Read two axes](analysis-reference.md#two-axes).

## Numeric and economic meaning

[Read numeric and economic meaning](analysis-reference.md#numeric-and-economic-meaning).

## Exchange and recovery

[Read exchange and recovery](analysis-reference.md#exchange-and-recovery).

## Semantic provenance

[Read semantic provenance](analysis-reference.md#semantic-provenance).

### Named public-provenance admission

[Read named public-provenance admission](analysis-reference.md#named-public-provenance-admission).

### Receipt time and heuristic standing

[Read receipt time and heuristic standing](analysis-reference.md#receipt-time-and-heuristic-standing).

## Decision structure and maintenance

[Read decision structure and maintenance](analysis-reference.md#decision-structure-and-maintenance).

## Local evidence and delivery

[Read local evidence and delivery](analysis-reference.md#local-evidence-and-delivery).

## Cost, ownership, and resource boundaries

[Read cost, ownership, and resource boundaries](analysis-reference.md#cost-ownership-and-resource-boundaries).

## Cohesive reading and captured reports

[Read cohesive reading and captured reports](analysis-reference.md#cohesive-reading-and-captured-reports).

## Portable investment Prompt Capsules

[Read portable investment prompt capsules](analysis-reference.md#portable-investment-prompt-capsules).
