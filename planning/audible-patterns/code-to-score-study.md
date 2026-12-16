# Which model should handle an edit?

When I added a sentence about each effect to the shorter Llama prompt, the model chose the requested effect 30 times in 45 attempts, up from 13. I also checked what would reach the listener on time. With the descriptions, Chromium scheduled 27 correct effects for the next bar and WebKit scheduled 26.

[Inspect the 480 new observations](https://github.com/driftframestudios/code-to-score/blob/main/planning/effect-study.csv) · [Read the second study](https://github.com/driftframestudios/code-to-score/blob/main/planning/effect-study.md) · [Check the descriptions](https://github.com/driftframestudios/code-to-score/blob/main/tools/effect-study.mjs)

## First study · What the models knew

I asked the models for a specific change, timed the response and inspected what the browser scheduled. On one request, full Llama picked the wrong effect quickly enough to reach the next bar in Chromium. WebKit scheduled that same choice one bar later. Either way, the user asked for the sound to run backwards and got a false start instead.

[Read the first study](https://github.com/driftframestudios/code-to-score/blob/main/planning/response-study.md) · [Inspect 360 observations](https://github.com/driftframestudios/code-to-score/blob/main/planning/response-study.csv) · [Recount the results offline](https://github.com/driftframestudios/code-to-score/blob/main/tools/response_study.py)

### Which instructions each model received

I ran 40 new synthetic requests from two editors. Fifteen requests in each editor specified an effect. Five were open. Each of the three configurations received the same three inputs per request, with the seed changing between repeats. I rotated the order to give each version the first call once. The 40 rhythms shared three starting mixes and eleven arrangements. Repeats measure variation on a request.

| Configuration | Free Play matches | Arrangement matches | Median through validation | 95th percentile |
| --- | ---: | ---: | ---: | ---: |
| Full Llama | 8/45 | 42/45 | 1,792 ms | 3,706 ms |
| Compact Llama | 8/45 | 39/45 | 1,547 ms | 3,400 ms |
| Clef Flash | 45/45 | 45/45 | 271 ms | 514 ms |

All 360 live requests passed validation. Each timing covers the local Worker handler and the round trip to Cloudflare Workers AI. The two Llama configurations used the same 70B model. Full Llama could specify each note. Compact Llama and Flash chose from the same eight phrases. Flash received definitions of the effects. Llama received definitions for six Arrangement figures and labels in Free Play. I repeated the comparison with the same effect descriptions and fresh synthetic requests.

Flash matched 40 more of the 90 specific requests than full Llama. A paired bootstrap, resampling requests within editor with all three repeats together, puts the middle 95% of differences at 33 to 48 additional matches. These synthetic examples cover a limited range of wording. They give me a test of the configurations I used.

### Which replies reached the next bar?

I replayed every decision in Chromium and WebKit at one of two viewport widths and inspected the scheduled audio, 720 checks. I then replayed the 180 Free Play attempts in both browsers with their original service waits, 360 more checks. The next bar was eligible when I made each request. I measured the response a person can use by checking the scheduled bar, the effect and the change in the stereo samples together.

| Free Play, 45 specific attempts each | On time in Chromium | On time in WebKit | Correct and on time in each browser |
| --- | ---: | ---: | ---: |
| Full Llama | 34 | 33 | 6 |
| Compact Llama | 38 | 38 | 8 |
| Clef Flash | 45 | 45 | 45 |

Arrangement waits for someone to start the preview. I checked the requested effect and signal on that track. The browser runs used synthetic inputs and local playback. The public relay, cache behavior across visits and physical speaker output need their own field checks.

## Second study · What the descriptions changed

I wrote 40 new requests and used 40 new rhythms. Each editor had 15 requests for specific effects and five open requests. I used three song seeds per request to vary the phrase options. I kept the settings and song seed fixed within each comparison and rotated the order of the calls. Those 360 calls used the same effect descriptions for both models. I added 120 control calls with the two original Llama prompts in Free Play. The six Arrangement descriptions already matched. All 480 replies passed validation on the first attempt.

| Configuration | Free Play | Arrangement | Both editors | Median wait | 95th percentile |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full Llama 3.3 70B | 12/45 | 33/45 | 45/90 | 1,715 ms | 3,022 ms |
| Compact Llama 3.3 70B | 30/45 | 27/45 | 57/90 | 1,458 ms | 2,999 ms |
| Clef Flash | 39/45 | 42/45 | 81/90 | 260 ms | 549 ms |

The timing columns cover all 120 calls in each configuration. Flash led full Llama by 36 matches. Resampling whole requests within each editor gave a middle 95% range of 23 to 49 extra matches. The corresponding lead over compact Llama was 24, with a range of 12 to 36. The model, task and response format all influence these comparisons.

### What changed on the same Free Play requests?

| Prompt | Labels alone | Descriptions | Gained | Lost | Middle 95% of net changes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full Llama | 7/45 | 12/45 | 12 | 7 | −4 to +14 |
| Compact Llama | 13/45 | 30/45 | 20 | 3 | +6 to +27 |

The seven definitions added 91 input tokens. Across 45 specific Free Play attempts, the estimated cost of compact Llama rose from $0.00786 to $0.00903. Dividing the total by the number of correct choices brought the cost per match down from $0.000605 to $0.000301. The extra words helped on these requests. The full prompt lost every match it made with labels alone.

The studio appended a style hint containing the target label on three requests. I left them in the original count and checked how much they contributed. Removing those requests left 9 matches with labels and 24 with descriptions across 36 compact Llama attempts. I’d vary those hints separately and invite users to write the next requests.

### What arrived in time?

I checked all 480 decisions immediately in Chromium and WebKit, then replayed all 300 Free Play decisions in each browser with their measured service delays. Each attempt used one viewport width in both engines. At 120 beats per minute, the scheduler left about 1.9 seconds to queue the change.

| Correct choices scheduled for the next bar | Chromium | WebKit |
| --- | ---: | ---: |
| Full Llama, labels | 5/45 | 5/45 |
| Full Llama, descriptions | 8/45 | 8/45 |
| Compact Llama, labels | 12/45 | 12/45 |
| Compact Llama, descriptions | 27/45 | 26/45 |
| Clef Flash | 39/45 | 39/45 |

One compact Llama reply took 1,828 ms. Chromium queued it with 9 ms to spare. WebKit missed its deadline by 3 ms on that run. I’d log both the validation time and the scheduling margin in a field trial.

Flash missed both requests to double the time between backbeats on every attempt. All three configurations missed a descending passage in groups of three. I’d test whether a timing constraint in the editor could handle these requests directly. The Python command `python tools/response_study.py --definitions` reproduces the comparison in Code to Score from saved results.

## Which results would a listener keep?

For each study I paired full Llama and Flash on the same 120 inputs, in ten sets of twelve. Each set has six requests from each editor and includes three open requests. The comparison hides the source, balances playback order and matches levels. Free Play includes the lead-in and return. Arrangement isolates the response track. In each study, I padded six shorter clips with silence to equalize the lengths. In the first study, one pair had identical samples on that track.

In the second study, the models chose the same effect for 14 of 60 Free Play pairs and 34 of 60 Arrangement pairs, including open requests. In all 48, the models proposed different notes and I measured a difference in the original stereo samples. I matched loudness for the listening session. The largest difference within a pair was 0.03 loudness units.

No one has rated the pairs yet. I’d ask each person which version they would keep, with choices for A, B, either or neither. I’d count “either” for both, track skipped questions separately and assign each person a given request only once. I’d analyze preference for completed takes separately from availability on time.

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
