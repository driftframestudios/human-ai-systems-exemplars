---
name: pdf-delivery-preflight
description: Checks a final PDF against the recipient's expected identity, navigation, reading conditions, and upload requirements. Applies before handing off a deck, report, or application attachment.
---

# PDF delivery preflight

## Contract

- **What:** Find the mistakes a recipient would encounter when opening the delivered copy, reading a page, or following a promised action.
- **When:** A final export, compressed derivative, or revision is ready to send.
- **Boundaries:** The author supplies expected identity, destinations, and audience access. The operator keeps private documents and locators local. Submission, signing, and publication require their own authority.
- **Result:** A decision to deliver or repair a specific page, plus any destination or reader experience still awaiting observation.

## Start with the recipient

Identify the exact file, recipient, byte cap, expected author and title, page sequence, and actions readers should be able to take. Use the author's destination list as the independent expectation. A master and a derivative can share a stale link. Use the [upload optimization skill](../pdf-upload-optimization/SKILL.md) when bytes are the obstacle.

## Rules

### Rule: Inspect the file a recipient will open

Open the final bytes in a fresh reader. Check filename, byte count, PDF version or encryption when the receiver specifies one, page count, order, crop and rotation. Compare visible identity, document information and any XMP identity with the author's expectation. Inspect comments, attachments, file actions, hidden layers and revision history when confidentiality matters. Removing a visible label alone cannot establish redaction. Use the document owner's redaction or signing workflow for those files.

### Rule: Compare the reader's action with its actual target

Enumerate link annotations by page, action type, rectangle and destination. Match the nearby visible wording and expected target, including query parameters and fragments. Account for crop and rotation before comparing rectangles. Look for a visible action with no annotation, a hit area covering the adjacent action, and a link that moved with an old page break. Resolve internal page and named destinations locally. Treat mail, local file, form submit and launch actions as separate kinds. Inspect their declarations offline.

### Rule: Verify public destinations in layers

For public HTTP(S) destinations the author approves, deduplicate the network fetch by URL without the fragment, keeping each original action for separate evaluation. Use finite timeouts, bounded response sizes, and a small request budget. Review the destination and every redirect against the approved hosts and public network boundary before connecting. Keep credentials, signed links, private routes and PDF contents local. Preserve the query for a view-specific check. Avoid requests to state-changing routes.

HEAD can establish status and headers. Use a bounded GET for a meaningful page check or when HEAD is unsupported. Inspect final status, final destination, media type and an expected title or element. HTML fragments are resolved by the client. Match a static target against its decoded ID or named anchor. For scripted views, exercise the exact link once and assert the selected control or visible pane. A 200 response can carry a login page, a generic landing page or a soft 404. Record access challenges, throttling and transient outages as inconclusive and distinguish them from a confirmed wrong target. [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html)

Use the [static section-link exercise](references/static-link-check.md) to test one section with curl and the Python standard library.

### Rule: Sample what structure cannot establish

Read the cover, densest changed page and closing actions at ordinary viewing size. Inspect a small crop at intended zoom for missing glyphs, clipped labels and color-only distinctions. Read copied text in sequence. If accessibility is required, check document language, meaningful link names, tagging, logical reading and keyboard order, and figure alternatives. Exercise the relevant assistive technology. veraPDF supplies machine checks for supported profiles. A person assesses meaning and reading order. Signed files, required interactive forms, and archival submissions each need the corresponding specialized check. [WAI PDF link technique](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF11) · [veraPDF validation](https://docs.verapdf.org/validation/)

## Exercise and handoff

Give two cards distinct expected demos. Supply one correct annotation and one that returns HTTP 200 at the common homepage. A local comparison identifies the changed target. A view-specific check establishes which card opens its promised demo. If the viewer requires a login, return the access condition to the owner.

Identify each finding by page, visible label, observed behavior and repair. Keep a compact local record of checked, mismatched, inconclusive and untested actions. Re-export from source and repeat affected checks on the final bytes. A local pass establishes delivery readiness under the observed conditions. The recipient's upload receipt establishes portal acceptance.
