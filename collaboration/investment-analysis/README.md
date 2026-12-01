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
- `../../tools/project-investment-analysis.mjs`: deterministic readable inline projection into both HTML hosts. The files above remain editable authority; marker comments identify each generated copy. Styles and core load in the head, and UI initializes after the host script. The Model Studio retains its inline-only CSP.
- `state.schema.json`: generated, self-contained JSON Schema 2020-12 projection of `core.schema()`, version 0.2.0. Its canonical identifier describes identity; hosted retrieval follows an explicit publication step.
- `example.json`: synthetic material instance with hand-checkable numbers for calculation and exchange review. Company economics and service-outcome findings require their own source evidence.


## Explore the reference

- <a id="two-axes"></a>[Analysis axes](analysis-reference.md#two-axes)
- <a id="numeric-and-economic-meaning"></a>[Numeric and economic meaning](analysis-reference.md#numeric-and-economic-meaning)
- <a id="exchange-and-recovery"></a>[Exchange and recovery](analysis-reference.md#exchange-and-recovery)
- <a id="semantic-provenance"></a>[Semantic provenance](analysis-reference.md#semantic-provenance)
- <a id="named-public-provenance-admission"></a>[Public-provenance admission](analysis-reference.md#named-public-provenance-admission)
- <a id="receipt-time-and-heuristic-standing"></a>[Receipt time and heuristic standing](analysis-reference.md#receipt-time-and-heuristic-standing)
- <a id="decision-structure-and-maintenance"></a>[Decision structure and maintenance](analysis-reference.md#decision-structure-and-maintenance)
- <a id="local-evidence-and-delivery"></a>[Local evidence and delivery](analysis-reference.md#local-evidence-and-delivery)
- <a id="cost-ownership-and-resource-boundaries"></a>[Cost, ownership, and resource boundaries](analysis-reference.md#cost-ownership-and-resource-boundaries)
- <a id="cohesive-reading-and-captured-reports"></a>[Cohesive reading and captured reports](analysis-reference.md#cohesive-reading-and-captured-reports)
- <a id="portable-investment-prompt-capsules"></a>[Portable investment Prompt Capsules](analysis-reference.md#portable-investment-prompt-capsules)
