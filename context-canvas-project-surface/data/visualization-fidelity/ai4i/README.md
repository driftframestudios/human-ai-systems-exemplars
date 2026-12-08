# AI4I: product mix, overlapping flags, and label reconciliation

This source supplies a manufacturing comparison for the Visual Fidelity
Atlas. Its published, generated operating records support product-type
comparisons and a precise distinction between a failure label, a failure-mode
membership, and a record carrying any mode flag. SECOM retains its separate
population, measure, and time basis.

## Source and preservation

*AI4I 2020 Predictive Maintenance Dataset* (2020), UCI Machine Learning
Repository, [doi:10.24432/C5HS5C](https://doi.org/10.24432/C5HS5C).
The dataset accompanies Stephan Matzka's *Explainable Artificial Intelligence
for Predictive Maintenance Applications* (2020),
[doi:10.1109/AI4I49448.2020.00023](https://doi.org/10.1109/AI4I49448.2020.00023).

The [UCI source page](https://archive.ics.uci.edu/dataset/601/ai4i+2020+predictive+maintenance+dataset)
provides the records under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
`ai4i2020.csv` preserves the CSV from the
[publisher's archive](https://archive.ics.uci.edu/static/public/601/ai4i+2020+predictive+maintenance+dataset.zip),
including its UTF-8 byte-order mark and CRLF line endings. The repository's
license governs the surrounding implementation; dataset attribution and CC BY
4.0 travel with any later derivative figure or table.

Source SHA-256: `dc6630cd9b1f0f853922fad78a1b6436570d3f1ec863f1dd5c4340ac56bc8a8e`.

## Source labels and reconciliation

The [derived summary](summary.v1.json) carries the product-type comparisons
and the reconciliation of machine-failure labels with mode flags. Type denotes
the source's product quality variant; UDI identifies each record. Time windows
and independent physical-machine identity remain unspecified.

The failure-mode fields are TWF (tool wear), HDF (heat dissipation), PWF
(power), OSF (overstrain), and RNF (random). Each field is a binary label, and
a record can carry multiple mode labels. The published target and the union of
flags can disagree; the derivation retains both definitions. Relabeling the
upstream records would require a separate dataset and source decision.

## Derivation and absence semantics

`tools/atlas-maintenance-data.mjs` owns parsing and aggregation. Its parser
accepts this bounded, unquoted CSV layout; other CSV dialects receive their
own source adapter. The build pins the complete input digest. Pure functions
also admit small fixtures for testing meaning independently of the full file.

- Each admitted UDI contributes once to All types and once to its source Type.
- Each rate is `100 * count / records`. JSON retains calculation precision;
  a later renderer owns its declared display rounding.
- An admitted population with records and zero positive labels has a zero
  rate. An empty population has `availability: unavailable` and a null rate.
- Each mode remains a distinct field. Mode totals express memberships;
  distinct-record totals express their union. These support different views.
- Disagreements are retained as source observations. The records establish
  their count; the reason for a particular disagreement remains with the
  dataset's source and generation method.
- Temperatures retain kelvin, rotational speed retains rpm, torque retains
  newton metres, and tool wear retains minutes. No time series is inferred
  from a record identifier.

```sh
node tools/atlas-maintenance-data.mjs --write
node tools/atlas-maintenance-data.mjs --check
node --test tests/visualization-fidelity-atlas/atlas-maintenance-data.test.mjs
```

## Receiving views and release boundary

The [coordinated manufacturing gallery](../../../context-canvas/visualization-fidelity-atlas.html#gallery-title)
uses this source contract for product-type comparisons, label reconciliation,
and an operating-condition heatmap. The heatmap declares bin edges,
denominator, scale, empty-bin state, and an exact-value companion. These labels
support a descriptive reading of the published reference; organizational
operations and causal risk require their own evidence.

The Atlas page owns its visual presentation, native controls, semantic tables,
and disclosure patterns. The full Atlas instrument retains import, recovery,
reset, and capsule ownership. [Issue #358](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/358)
records the accepted gallery and its evidence. The repository's
[deployment guide](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/main/deployment/cpanel/README.md) owns the hosted
receiver and release route.
