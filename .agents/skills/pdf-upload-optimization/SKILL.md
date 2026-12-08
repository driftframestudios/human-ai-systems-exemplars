---
name: pdf-upload-optimization
description: Produces a size-bounded upload copy of a PDF by measuring and selectively optimizing its image streams. Applies when an upload receiver imposes a byte limit and the PDF must preserve readable evidence, searchable text, metadata, and navigation.
---

# PDF upload optimization

## Contract

- **What:** A measured, reversible compression pass on an authored or exported PDF.
- **When:** An application portal or another delivery route needs a smaller PDF, or a rebuild unexpectedly expanded a previously usable file.
- **Boundaries:** The master remains the editing and verification source. The receiving portal governs the file limit. Artwork, evidence, document semantics, signatures, forms, and accessibility retain their existing owners. This skill owns the bounded derivative and its local evidence.
- **Result:** A separate upload copy within the resolved budget, an observation at the intended reading size, and a record of which assets changed and why.

## Inputs and defaults

Start with the master, any earlier accepted export, and the exact byte cap where available. Resolve decimal MB versus binary MiB and leave explicit headroom below a known portal cap. With an unknown cap, treat a previously successful size as a working target and report the actual byte count. An already fitting master needs a derivative only when the receiving task benefits from one.

Inventory page dimensions, selectable text, metadata, URI and internal annotations, image dimensions and filters, masks, and placed sizes. Treat tagged, signed, encrypted, or form-bearing files as separate supported profiles. A signed master needs a derivative route that preserves the original signature-bearing artifact and sets clear expectations about the new file's signature standing.

## Rules

### Rule: Find the cause before choosing a codec

Compare stream sizes and encodings with the earlier export. Text-to-image rasterization, embedding decoded JPEGs as RGB, ASCII85 wrapping, duplicate assets, and unscaled screenshots have distinct remedies. A prior file's filter sequence establishes the earlier representation even when the encoder flags are unavailable. Preserve the difference between observed bytes and inferred authoring choices.

### Rule: Save bytes without changing visible evidence first

Reuse an earlier compressed stream when identity is established by the original source or decoded pixels and the dictionary semantics agree. Bound the comparison by color space, bits per component, masks, decode options, and dimensions. An image extraction API can re-encode the returned file. For exact stream reuse, recover the original bitstream by decoding only its transport wrapper and preserve its image filter. Prefer compact binary transport and compatible lossless predictors for diagrams, specifications, fine type, and line art. Keep the smaller lossless representation per stream.

### Rule: Spend the remaining budget on selected assets

Measure effective pixel density at the largest placed size across all uses of an image. Downsample only oversized assets that materially contribute to the deficit. Try a small set of pixel dimensions and codecs against the same source. For a mixed screenshot or photographic candidate, high-quality JPEG with 4:4:4 sampling is one option because tiny colored text may suffer with chroma subsampling. Compare it against a lossless candidate at the same placement. Keep enough resolution for the expected zoom and favor a direct full-size route when the reader needs details beyond the slide. A generic quality setting supplies a starting point, while the final comparison controls acceptance.

### Rule: Preserve the PDF as a document

Prefer source-side rendering that passes original image encodings through when the authoring pipeline is available. For a received PDF, use an image-object optimization route that preserves page content, page boxes, text, fonts, links and metadata. Preserve required bookmarks, tags, form behavior, and internal destinations through checks appropriate to those features. A whole-page raster or generic low-quality preset requires its own explicitly approved change in document behavior.

### Rule: Compare at final scale and keep the derivative reversible

Reopen the derivative. Check byte size, page order, page geometry, extracted text, attribution, and link targets and rectangles against the master. Inspect the densest labels and high-contrast boundaries in same-scale renders at normal reading size and a relevant zoom. Expect exact decoded pixels for a lossless image change. Renderer differences can arise when reusing an original codec, so compare rendered edges as well. Numeric differences help locate changes and visual review judges the effect on reading. Save under a distinct name only after the checks pass.

## Operating sequence

1. **Bind the destination.** Name the master, earlier export, budget, and the document features the recipient needs.
2. **Measure.** Rank images by stream size and note their filter chains, largest placements, and visual jobs.
3. **Reduce.** Reuse admitted source streams and remove avoidable overhead, then compare selective resize and encoding candidates if a deficit remains.
4. **Observe.** Confirm structural parity, same-scale visual reading, and actual bytes. Revisit only the assets responsible for a failed check.
5. **Deliver.** Provide the smaller copy and a compact receipt with the original size, delivered size, exact checks, and preserved master. Distinguish a local byte check from portal acceptance.

## Representative scenario

### Scenario: New image assets double a previously accepted deck

- Given a PDF uses a mix of reusable original JPEGs, text-heavy diagrams, and new high-density screenshots
- When a rebuild stores every image as lossless RGB
- Then reuse equivalent original JPEG streams and choose smaller lossless streams for diagrams
- And optimize only the oversized screenshots that still drive the byte deficit
- And confirm that small labels and link annotations remain usable in the upload copy

## Conditional context

Load [the selected-work exercise](references/selected-work-exercise.md) when diagnosing a ReportLab rebuild, recovering original image streams, or calibrating a PNG-versus-JPEG experiment.

## Recovery and completion

A blurred label, broken link, or altered document feature returns the pass to the master and the smallest affected image or export option. If the required reading and a hard cap cannot both be met, return the measured tradeoff and the smallest fitting alternate format or asset route. Completion means a separate PDF below the named threshold with observed document parity and readable evidence at the intended scale.
