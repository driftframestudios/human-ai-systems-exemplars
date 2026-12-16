# Which model should handle an edit?

**Proposed study.** I’d change the service if it delivered more requested edits on time and people were just as willing to use them. The [timing trials](https://github.com/driftframestudios/code-to-score/blob/main/planning/listen-before-routing.md) measured the wait for a valid response. The [16 recorded pairs](https://github.com/driftframestudios/code-to-score/blob/main/planning/listen-phrases.md) let reviewers compare what played. I’d use those examples to refine the instructions and reserve new requests for the study.

## Compare three ways of handling the same request

I’d start with 40 independent projects, one request per project. Half would come from the pattern editor and half from the arrangement timeline. Within each half I’d ask for 15 specific effects and leave five requests open. I’d vary the tempo, meter and space available for a reply.

Each project would go through three routes three times. That gives 360 attempts, with 90 specific requests and 30 open requests per route. I’d randomize the order within each repeat and hold the input, entry point, device and cache conditions steady. I’d change the seed between repeats and give both menu-based routes the same options.

| Comparison | What changes |
| --- | --- |
| Full Llama and Clef Flash | The whole service. Llama specifies individual notes. Flash picks one of eight proposals. This is the primary comparison for the release. |
| Compact Llama and Flash | The model choosing from the same eight proposals. |
| Full and compact Llama | Both the prompt and the freedom to compose. A separate test could hold the options fixed and vary the wording alone. |

I’d distribute the matched runs across phones and desktops, Chromium and WebKit, with fresh and warm caches. I’d record the edge cache state separately. If a provider changed versions, I’d label the earlier results and repeat the affected block with the new version.

## Decide what counts before collecting data

| Question | Measure |
| --- | --- |
| Did the requested effect reach the player in time? | Count matches at the intended entry across all 90 specific attempts per route. Verify the rendered events against the score and the audio clock. Count timeouts, rejections, late results and fallback playback as misses. |
| Which part took time? | Record the button press, validated reply, instrument readiness, queue time and first changed sample. Report medians and 95th percentiles with completion counts and the timeout limit. Report open requests separately for timing and variety. |
| What did one usable result cost? | Divide the cost of all specific attempts, including retries, by the number of on-time matches. Show billed units and token counts where available. Flag missing prices and report zero successes explicitly. |
| Would a person keep the result? | For playable pairs from the primary comparison, hide the source, randomize order and offer A, B, either or neither. Report missing pairs by cause and unanswered questions separately. |

I’d start with up to 60 reviewers and 12 comparisons per person. At most 120 matched pairs would reach review. I’d balance assignments across inputs and let each person judge a given project once. I’d count “either” for both versions. Where only one version produced a usable result, I’d record the difference in coverage.

Before fixing sample size, I’d agree with users on a minimum gain in on-time matches and an acceptable margin for any loss in preference. I’d estimate variation on separate pilot material and simulate the sample size needed for both decisions. [Westfall, Kenny and Judd](https://pubmed.ncbi.nlm.nih.gov/25111580/) explain why adding reviewers can still leave too few independent inputs.

I’d report paired differences with 95% intervals, resampling whole projects with their repeats for timing. For preference I’d account for repeated ratings by the same person and of the same project. I’d keep the current default if the intervals left either decision open. A permission failure would stop the trial for review.

## Check whether the examples help someone review code

A separate teaching study could compare an interactive Python example with a static version containing the same code and explanation. I’d assign learners at random within experience levels. On a new example, I’d ask them to predict which records reach a caller before validation fails and revise the function to check all inputs before writing. Two reviewers who didn’t know the assignment would score the prediction and the repair separately. I’d report differences between groups and participation in the follow-up.

## Build an evaluation set for a different industry

For a shipment lookup, I’d start with a dispatcher’s request, the records the search returned and the recommendation that appeared on screen. I’d agree with the operations lead on access, retention and the fields needed to reconstruct a decision. I’d review the system’s recommendations and corrections, keeping individual staff assessments outside the study.

I’d borrow three practices from [grounded theory](https://journals.sagepub.com/doi/10.1177/2050312118822927) to develop categories before writing a scoring rule.

1. **Open coding.** Ask dispatchers to explain accepted, amended and rejected matches. Label the actions in their terms. Keep the original observations alongside each tentative label.
2. **Constant comparison.** Compare decisions with similar requests and different results. Record a possible explanation and seek a case that challenges it. If the system recommends an earlier leg of the right shipment, compare cases with missing scan times and cases where both times were visible.
3. **Axial coding.** Connect conditions, actions and consequences. For example, a missing scan time may prompt a second lookup that delays a decision. Ask dispatchers to review that account. Sample cases across sites and shifts until the team can explain recurring differences and identify unresolved ones.

I’d use the project’s traces to distinguish a search failure from a model choice. If the correct leg was missing, I’d inspect the index. If both appeared, I’d reverse the order while holding the facts fixed. [Liu and colleagues](https://aclanthology.org/2024.tacl-1.9/) found position effects in long contexts. I’d test that explanation on this task before using it to change the service.

A proposed category should identify an intervention. In a lab, retrieving an earlier version of a result calls for checking the amendment available at sign-off. In accounts payable, two postings after a timeout call for comparing request IDs, receipts and retries. A generic label such as “incorrect answer” would lose those distinctions.

## Calibrate a judge against the people doing the work

Once the labels are stable, I’d have two domain reviewers code fresh cases independently and refer disagreements to a third. I’d keep examples for the prompt, calibration and final evaluation separate by shipment and site. I’d estimate everyday failure rates from routine requests and report deliberately introduced faults separately.

I’d measure false alarms and missed failures by category, including counts and uncertainty intervals. I’d check whether the judge favors [response length or presentation order](https://proceedings.neurips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html). I’d consider a correction for judge error only if sensitivity and specificity were stable on comparable work. The [recorded tool checks](https://github.com/driftframestudios/code-to-score/blob/main/runbooks/judge.md) show how one verdict can change an estimate on a small sample.

I’d run the candidate in parallel with the existing service while dispatchers retain control. The operations lead and I would compare correct matches before departure, repeat lookups and missed departures by site. I’d document who could stop the trial, how to restore the previous service and who would review new failure patterns using the [NIST AI Risk Management Framework](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/).
