# Practitioner Probes Entry

```yaml
folder_contract:
  id: "driftframe-constellation.field-guide.practitioner-probes-entry.v0.1"
  status: "active_reader_entry_stub"
  source_truth_status: "package_owned_reader_entry"
  refactor_pass: "DCP-043-practitioner-probes-namespace-and-narrative-refactor"
```

Use a practitioner probe to turn an uncertain technical concern into a
question and an observation that can change a decision. Start with the local
[practitioner-probe skill](../../../.agents/skills/practitioner-probe/SKILL.md)
for the method, or explore the [technology-fit probe registry](../../../context-canvas-project-surface/context-canvas/prototypes/narrative-architectures/technology-fit-sampling-tableau/front-end-practitioner-probe-registry.v0.1.json)
for a concrete repository example.

This reader-entry stub routes to the wider Driftframe Constellation package,
whose paths below are source-owner coordinates rather than paths in this
checkout. The package retains its own publication boundary.

Source rules:

- Probe schemas remain in `packages/schema/src/schemas/propensity-probe/`.
- Probe implementation and registry material belongs in
  `packages/practitioner-probes/`.
- `packages/field-guide/src/propensity-probes-entry/` is a compatibility stub
  for the historical reader-entry path.
- Reader-facing extracts must preserve source-band and source-of-truth-band
  references.
- Promote planning prose here after publication-boundary review passes.

Return to the [Field Guide index](../../README.md) or the [repository root](../../../README.md).
