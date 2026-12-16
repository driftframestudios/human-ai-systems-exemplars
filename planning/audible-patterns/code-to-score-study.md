# Would people keep the take that arrived sooner?

**Proposed study.** The [listening set](https://github.com/driftframestudios/code-to-score/blob/main/planning/listen-phrases.md) has 16 pairs ready for review. The [timing trials](https://github.com/driftframestudios/code-to-score/blob/main/planning/listen-before-routing.md) measured the time to a valid reply. A musician still has to hear the right change at the right moment. I’d use that as the first test of a new default.

## Compare the same requests

I’d start with 40 new songs from different musical sources, one request per song. Half would use Free Play and half Arrangement. Within each half I’d ask for 15 specific effects and leave five requests open. I’d vary tempo, meter, genre and the space left for a reply. I’d reserve these songs and their variations for the final comparison.

For each song I’d try three routes three times, randomizing their order within each repeat. That gives 360 attempts on 40 songs. Each route would get the same score, brief, entry point and device conditions within a repeat. I’d vary the menu seed between repeats and give both menu-based routes the same options.

- **Full Llama and Clef Flash** compare two complete ways of making music. Llama picks individual notes. Flash chooses among eight phrases.
- **Compact Llama and Flash** get the same eight phrases. I could compare their choices and response times with the musical options held steady.
- **Full and compact Llama** change both the prompt and the freedom to compose. A follow-up could hold the menu fixed and vary the wording alone.

I’d spread the matched runs across phones and desktops, Chromium and WebKit, with fresh and warm browser caches. I’d record edge cache status separately. I’d freeze the prompt, model, tool and index versions and repeat a block if a provider changed versions, keeping the earlier results labelled.

## Decide what counts before listening

| Question | How I’d count it |
| --- | --- |
| Did the requested change play on time? | Primary comparison, Flash against full Llama. For each route count the named effect heard at the intended entry against all 90 specific attempts. Verify the rendered attacks against the score and the audio clock. Count timeouts, rejections, late starts and fallback playback as misses. |
| Where did the wait occur? | Record the button press, validated reply, instrument readiness, queue time and first changed sample. Report median and 95th percentile waits with completion counts and the timeout limit. Report the 30 open attempts separately for timing and variety. |
| What did one usable result cost? | Divide the cost of all specific attempts, including retries, by on-time matches. Show billed units alongside token counts where available. Mark missing prices as unknown and zero successes as no usable results. |
| Would someone use it? | For playable full Llama and Flash pairs, ask which take the listener would keep. Offer A, B, either and neither. Report missing pairs by cause and unanswered questions separately. |

I’d plan for 60 listeners across musical experience levels and up to 12 comparisons each. At most 120 matched pairs could reach the listening test. I’d balance assignments and A/B order, hide the names, match loudness and keep the backing fixed. I’d ask each person about a given song once. I’d shorten the session if too few pairs were playable and report any difference in coverage between routes. A separate session could include a musician’s version of *Violet hour* and ask singers where they needed another breath.

I’d report the share willing to keep each take, counting “either” for both. I’d also show the share of attempts where only one route produced a playable take.

Those numbers are starting estimates. I’d agree on the smallest worthwhile gain in timely matches and the largest acceptable loss in preference with musicians before collecting data. I’d estimate variation on separate pilot material and simulate the sample size needed for both decisions. [Westfall, Kenny and Judd](https://pubmed.ncbi.nlm.nih.gov/25111580/) explain why adding listeners alone can leave too few songs.

I’d report paired differences with 95% intervals, resampling whole songs with their repeats for timing. For preference I’d model the four choices with effects for both listener and song. I’d keep the current default if the intervals left either decision open. A permission failure would stop the trial for review.

## Check what someone learned

I’d randomly assign learners with comparable Python experience to the interactive duet or the same code and explanation in a static example. A week later I’d ask them to predict which pairs a streaming program delivers for five orders and four shipping labels, then change it to validate first. Two reviewers, unaware of the assignment, would score the prediction and the repair separately. I’d report the difference between groups and how many people returned.

## Learn how failures arise at work

I’d ask permission to observe dispatchers across shifts. I’d agree on who could read the notes and when to delete them, then record only what I needed to reconstruct each decision. The unit of review is a handoff. Staff performance stays outside the study.

1. **Open coding.** Ask people to walk through recent matches, corrections and ordinary successes. Label actions in their words. “Checking what the last shift saw” could cover several reasons for reopening a scan. Keep the [six faults used to test the judge](https://github.com/driftframestudios/code-to-score/blob/main/runbooks/judge.md) apart from these first observations.
2. **Constant comparison.** Compare one incident with the next. Write a memo about a possible explanation, the evidence for it and a case that challenges it. A dispatcher who sees the scan and still phones the depot could point to a conflicting departure time.
3. **Theoretical sampling.** Seek the next cases that could change that explanation. Compare shifts with the scan visible, sites with amended bookings and handoffs that went smoothly. In axial coding, connect the conditions, action and consequence. Review the explanation with staff and document remaining disagreements and what new cases still change.

This draws on [Chun Tie, Birks and Francis on grounded theory](https://journals.sagepub.com/doi/10.1177/2050312118822927). A set of labels alone would tell me little about why a second check becomes necessary.

## Turn an observation into a release decision

I’d trace a wrong leg back through the scan, retrieved stops, selected leg and display time. A missing stop calls for a retrieval check. If both stops appeared, I’d vary their order with the facts fixed. [Liu and colleagues](https://aclanthology.org/2024.tacl-1.9/) found position effects in long contexts. Whether they explain a short list of stops is an open question.

Three questions would help me separate a model’s habits from the work it missed.

- **Did it invent a reference or pick the wrong one?** Check whether a cited run exists, whether the lab amended it and which version the search returned. Record the version the reviewer saw at sign-off.
- **Did it repeat a familiar choice when the request changed?** Gemma picked the last gap on all five film briefs. Keep the shipment fixed, change the requested stop and check whether the proposed leg follows. Repeat with the candidate order reversed.
- **Did an extra action follow a reasonable answer?** Trace the payment request and its receipt across a timeout. One request dispatched twice points to retry handling. A second request after a confirmed payment calls for a check on what the agent could see and which actions its tools allowed.

I’d have two domain reviewers label fresh cases independently and resolve differences with a third. I’d separate examples, calibration and final cases by shipment and site. I’d sample routine work to estimate everyday rates and test rare hazards separately. I’d report missed hazards and false alarms with counts and intervals, checking the judge for [order and length preferences](https://proceedings.neurips.cc/paper_files/paper/2023/hash/91f18a1287b398d378ef22505bf41832-Abstract-Datasets_and_Benchmarks.html) before giving it more review work.

I’d compare the proposed change with the existing workflow in parallel while dispatchers retain the decision. The operations lead would check correct matches before departure, repeat calls and missed departures by site and shift. Together we’d agree on when to stop, how to return to the prior workflow and who would own follow-up checks using the [NIST AI Risk Management Framework](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/).
