# Adjustable 2×2 performance record

[Download the samples and budgets](performance.v1.json).

## What changed on the live site in v0.5.4

On December 8, 2026, both HTTPS addresses served revision `5b1a6bf22556`. The shared guide document matched the ordinary ZIP byte for byte. The guide, cube and shared link met their median budgets. **First paint missed by 74 ms on the main domain and 6 ms on www.** Five of seven visits to each address exceeded 550 ms.

| Visitor action, median ms | Main domain, v0.5.3 → v0.5.4 | www, v0.5.3 → v0.5.4 | Budget |
| --- | ---: | ---: | ---: |
| See the first Workspace content | 676 → 624 | 696 → 556 | 550 |
| Tap Review together | 1,075 → 1,040 | 1,053 → 969 | 1,200 |
| Follow the Customer service link to Show on cube | 1,536 → 1,500 | 1,553 → 1,544 | 2,400 |
| Open Engineering guide from Workspace | 381 → 330 | 383 → 338 | 500 |
| Close and reopen it | 31 → 30 | 29 → 25 | Observe |

**Where the first paint changed.** Including the opening styles in the page increased the median compressed HTML body from 4,531 to 19,055 bytes on both hosts. Chrome spent less time between receiving the last byte and painting content. The larger document took longer to receive. For each interval, subtract timestamps on the same visit before taking the median. The medians can come from different visits.

| Workspace interval, median ms | Main domain, v0.5.3 → v0.5.4 | www, v0.5.3 → v0.5.4 |
| --- | ---: | ---: |
| Navigation to first byte | 387 → 354 | 385 → 305 |
| First byte to last byte | 90 → 205 | 84 → 193 |
| Navigation to last byte | 463 → 561 | 483 → 493 |
| Last byte to first paint | 215 → 57 | 214 → 84 |

The next experiment should compare a smaller set of opening styles with this build under the same compression, in alternating order. Track document size, delivery time, paint and the first retained tap together. Keep the initial labels readable with scripting disabled. These live runs used one location in separate release windows. A different network path or cache state can change the result.

**What a reader downloads.** The median encoded bodies through Show on cube fell from about 315 to 298 kB on both addresses. The Customer service file and the panel script began within 2 ms of each other on every shared visit. The first visit on each host included static asset cache misses and took 2,452 ms and 1,905 ms respectively. We kept both in the comparison. The main domain also had one 1,210 ms cube visit.

Switching to Procurement took 146 ms on the main domain and 127 ms on www. Returning to Customer service took 10 and 11 ms. Live switch timing starts with v0.5.4. The earlier 12 ms first switch was a local test. On both sites Chrome opened every scenario, matched the question to the URL and requested a reading only on its first selection. Changing topics reused the scenario. Desktop Chrome and phone-sized WebKit restored focus after the demo, turned the guided row back and undid a funding edit.

## Local release comparison for v0.5.4

Each pair alternated production builds under the phone profile below. The first three rows use seven cold visits per build on Node. The guide actions use five sessions per build with gzip. All times are medians in milliseconds.

| Action | v0.5.3 | v0.5.4 | Limit |
| --- | ---: | ---: | ---: |
| See the opening choices | 452 | 316 | 550 |
| Tap Review together | 1,118 | 1,017 | 1,200 |
| Follow a shared link to Show on cube | 2,201 | 1,988 | 2,400 |
| Open the guide from Workspace | 376 | 348 | 500 |
| Reopen it | 31 | 31 | Observe |
| Switch to Procurement | 12 | 116 | Observe |
| Return to Customer service | 10 | 12 | Observe |

The opening HTML carries the two stylesheets that previously delayed the first paint. In five additional cold gzip pairs, HTML grew from 4,524 to 19,246 bytes and finished at 101 and 127 ms. First paint moved from 320 to 180 ms. A matching document validator lets the server return 304 on the next visit. The live comparison above includes the delivery time on each host.

The compressed shared guide delivered 315,386 and 298,066 bytes through Show on cube. A visitor now gets the menu and one scenario alongside the panel. Switching to a new scenario costs one request. Its twelve topics stay together. For S scenarios and T topics, the build still processes O(S × T) readings. The browser starts with O(S + T) records and retains O(S + K × T) after K distinct scenarios. A map keeps each scenario’s loading state and completed reading under its ID. A late response can fill its own entry while the active route chooses what to display.

Use the scenarioPairs series for this comparison. For switch timings, reopen the guide, tap Next scenario and then Previous scenario. Measure from each click to the first animation frame with the requested question laid out. Check the question and requested files each time. The Node and gzip series keep the uncompressed control separate.

## Earlier live comparison from v0.5.2 to v0.5.3

Each live column compares v0.5.2 with v0.5.3 on December 8, 2026. Values are medians in milliseconds. The first three limits began as local regression budgets. The last covers the first guide open with compression.

| Visitor action | Main domain | www | Proposed limit |
| --- | ---: | ---: | ---: |
| See the first Workspace content | 720 → 676 | 740 → 696 | 550 |
| Tap Review together | 1,122 → 1,075 | 1,081 → 1,053 | 1,200 |
| Follow the Customer service link to Show on cube | 1,796 → 1,536 | 1,822 → 1,553 | 2,400 |
| Open Engineering guide from Workspace | 586 → 381 | 609 → 383 | 500 |
| Close and reopen it | 32 → 31 | 32 → 29 | Observe |

On v0.5.3 the browser started the guide and renderer requests within one millisecond of each other. The median completed body size through Show on cube stayed near 315 kB. The first shared guide visits took 2,828 and 2,787 ms with CDN misses. The next six on each host had asset hits. A visitor’s browser cache and the CDN cache are independent.

**First paint exceeded the target on v0.5.3.** The Workspace HTML finished at 463 and 483 ms at the median. The next release measured document delivery and time to paint separately. These synthetic visits came from one location in separate release windows. The paired local builds provide the controlled comparison.

## Repeat the study

1. Verify both release markers, HTTPS and the same build. Start with a clean Chrome context per visit, touch at 390 × 844 CSS pixels, scale 2, 4× CPU slowdown, 80 ms configured latency, 4 Mbps down and 1 Mbps up. Disable browser caching. Keep the first visit. Record browser version, environment and any failures.
2. Run seven rounds. Visit the shared Customer service methods link on both domains, then Workspace on both. Alternate domain order. Sample each animation frame for an enabled target whose center receives a hit. Start timing at navigation. Record Workspace first contentful paint separately.
3. Tap Review together. Check the open reading and choice address 500 ms after navigation attaches. Back restores the cube. From the shared guide, expand Technical details, use Show on cube and exit. Verify the address, expanded reading and keyboard focus. Every first tap survived startup on both v0.5.3 and v0.5.4. Desktop Chrome and phone-sized WebKit also turned a guided row and applied and undid a funding change on both sites.
4. In five fresh Workspace sessions per host, wait for navigation to attach. Time the guide click event to a usable Show on cube button. Close and repeat in the same document. On v0.5.4, follow the repeat open with Next scenario and Previous scenario. Check the Procurement and Customer service questions and the JSON requests for each. Keep the hosts and journeys separate. Compare the middle sample after sorting each series. Retain run order in the file.
5. Repeat locally with alternating builds. The cold Node comparison used uncompressed responses. The first-open comparison used local gzip and a separate uncompressed control. The older preload and navigation experiments have their own controls. Keep a missed action visible alongside the timing.

The earlier hosted v0.4.0 comparison used three cold visits. First paint fell in the 660–760 ms range, the cube in 1,050–1,120 ms and input dispatch in 7–13 ms. The earlier local renderer trial recorded 272–276 ms for paint, 573–609 ms for the first hit-testable choice and 5–7 ms for dispatch. Different builds and endpoints limit direct comparisons.

## Work and memory as the catalog grows

These bounds describe the v0.5.3 baseline with fixed-size IDs, typical constant-time keyed access and bounded record sizes. The byte measurements describe files. Heap use and CPU duration require their own measurements.

| Operation | Time and space | Decision |
| --- | --- | --- |
| Catalog and paths | With N records and E edges, indexing and cycle detection take O(N + E) time and space for bounded fan-out. Copying adjacency arrays during construction adds O(Σ d²) time if outgoing degrees d grow. Copying a stored path of depth D costs O(D). Rebuilding a missing path recursively spreads every prefix, taking O(D²) time and cumulative copying with O(D) live path and stack space. | Keep keyed area, edge and parent indexes. Append to private lists if fan-out grows. For deep paths, walk parents once and reverse the result. Four fixed cells make a direct scan cheap. |
| Rule evaluation | With R nodes, depth H and up to U distinct missing dimensions, the truth walk visits at most R nodes. Propagating missing IDs adds up to O(R × H) total work. The stack and active sets need O(H × (1 + U)) space. Admission caps R at 64 and H at 8. | Preserve short-circuit decisions and unknown facts. A full explanation can retain O(R) results plus the output text. |
| Guide reading | S scenarios with T topics each carry O(S × T) readings. Building the scenario index costs O(S) time and space. A selected reading uses keyed access and O(L) expected time and extra space for L references. Rendering the menus costs O(S + T). | A small menu and one scenario can start with O(S + T) records. After visiting K scenarios, cached content can grow to O(S + K × T). |
| Cube readings | For each of P turns, turnReading scans S scenarios, checks up to V variants per match and builds A activity entries. Time is O(P × (S × (1 + V) + A)). Output holds O(P × (S + A)) references and entries, plus O(S) temporary scan space. | If measurements warrant it, index peers by comparison and outcome once. Keep the active scenario and variant as identities. A lookup still has to return the matching peers. |
| Drawing and export | Drawing cost follows visible faces. Eager descent through four children per level would grow as O(4^D). A snapshot covering W × H pixels takes O(W × H) raster space. A four-byte pixel buffer at 1,800 × 2,040 is about 14.7 MB before encoding. | Keep one active cube and its departing peer. Load export code on demand and allocate pixels only for a requested image. |

## Loading experiments from v0.5.3

The v0.5.3 build inventory uses emitted JavaScript and Node gzip. The content probe serializes each named object separately as compact UTF-8 JSON and gzips it. Compression varies with grouping. Measure any savings in a built candidate.

1. **Split by scenario first.** The 32.7 kB compressed guide panel includes all nine scenarios and twelve topics. Compact scenario data alone measures 19.1 kB compressed, versus 2.4 kB for Customer service and 314 bytes for the menu IDs, areas and actions. Fetch the selected scenario alongside the panel. Keep its topics together so moving from Search to Recall stays immediate. Compare first open and first switch. Rapid switches, Back, Close and Retry must preserve the current selection, focus and report.
2. **Separate cube prose from setup validation.** Workspace loads the 30.3 kB compressed reading library with the session. It contains setup definitions, shared contracts, scenario faces and tool notes. Load face text for a recognized saved setup, preview or demo. Keep validation available immediately. A peer index can expose names and choices before fetching another scenario’s text.
3. **Defer optional tools.** The 56.5 kB scene includes image export and dial behavior. Keep the opening cube and first tap ready. The 18.4 kB investment panel includes report generation even for a funding edit. Try loading the report on Handoff, including direct report links. Preserve drafts, Undo and the frozen report.
4. **Protect existing boundaries.** The walkthrough, rule editor and hosted storage already load on demand. The full learning page supports direct links and reading with scripting disabled. Keep that build complete. Split sources or technical details further only if the first expansion remains responsive and adding a plan still includes its references.

Update the same files in the application and Showcase performance directories from one sanitized record. Compare the files byte for byte before publishing. Keep private traces, request headers and saved decisions with the operator.
