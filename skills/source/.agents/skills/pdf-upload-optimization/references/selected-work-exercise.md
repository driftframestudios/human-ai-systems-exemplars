# Selected-work compression exercise

## Diagnose the size change

The 11-page earlier export measured 4,648,071 bytes. Inspection confirmed that the ReportLab export mixed JPEG (DCT) and lossless Flate images. Both filter paths used ASCII85 transport. Encoder quality settings for the original JPEGs were unavailable. The later accent-rail and editorial masters measured 8,787,067 and 8,810,334 bytes. They used ASCII85-wrapped Flate for all ten images after passing RGB image objects into ReportLab.

## Bounded image treatment

- Reuse the original JPEG streams on slides 3 and 6 after comparing their decoded image identity with the masters. Unwrap ASCII85 and pass the JPEG bytes through without a new encoding.
- Keep specification, system graph, rule builder, context tree, and token-pipeline images at their original dimensions and decoded pixel values. Use binary Flate or PNG row prediction depending on the measured stream size.
- On slides 5 and 6, use Lanczos to bring the two oversized demo screenshots to 80% width and height. Encode them as optimized JPEG at quality 93 and 4:4:4 chroma sampling. The deck's two screenshot placements and the comparison determined those settings.

For an opaque 8-bit RGB PNG experiment, concatenate the PNG IDAT payloads, use PDF Flate with predictor 15 and matching color components and width, and verify decoding in the saved PDF. A grayscale, palette, masked, alpha, or color-managed image needs its own admission and color checks. Prefer a maintained PDF image API. A library-level raw-stream path needs narrow format guards, the original stream filters, and explicit decode and render checks.

## Result and transfer

| Copy | Master bytes | Upload bytes |
| --- | ---: | ---: |
| Accent-rail | 8,787,067 | 4,549,115 |
| Editorial | 8,810,334 | 4,571,443 |

Both copies kept all 11 pages, boxes, extracted text, author metadata, and exact URI targets and rectangles. Pages outside slides 3, 5, and 6 rendered pixel-identically at normal size in PDFium. The codec changes received normal-size and 2x comparisons. The two editorial demo screenshots retained the small labels and status distinctions visible in the master. The check establishes local PDF parity and legibility at the observed scales. A receiving portal still determines its own ingestion limit and behavior.
