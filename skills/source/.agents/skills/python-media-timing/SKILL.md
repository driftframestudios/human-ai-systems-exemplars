---
name: python-media-timing
description: Trace a musical event or camera move from Python scheduling through a cut to decoded playback. Use when an edit can shift a beat, transition, sample boundary or final hold.
---

# Check music against picture

## Contract

- **What:** Determine where a viewer should hear a cue and see the associated action.
- **When:** A change crosses musical time, source time, frame or sample positions, playback speed or an encoder boundary.
- **Boundaries:** The approved edit supplies creative timing. An editor judges whether a gesture reads clearly. A poster-only correction goes directly to image review.
- **Result:** A collaborator can locate the intended action, explain its lead or lag and reproduce the comparison on the affected output.

## Inputs and defaults

Read the selected edit, effective source and crop, playback rate, score section and output profile. Resolve portrait overrides before choosing a clip. Identify the action inside the shot. If only the cut point is known, inspect the passage or ask the editor about the action before moving the cue.

## Rules

### Use the right clock

Name the origin and unit of every time value. At a constant tempo, multiply a beat offset by 60 divided by beats per minute, then add the section origin. A meter change affects the mapping from bars to beats. Keep recorded delays such as a strum spread in seconds when that is the musical intent.

Represent source intervals as start inclusive and end exclusive. Map absolute positions to the output timeline before rounding. Use integer frame and sample positions for indexing. For a rate with fractional samples per frame, use successive rational boundaries or limit the writer to its supported rates. Repeatedly adding a rounded interval can accumulate drift.

### Follow the ending across two clocks

In [Super Reel Encore](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/super-reel/edit/encore.json), the [score](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/super-reel/scripts/score_cues.py) starts its second clock after 112 seconds. The dance kit enters 8 seconds into that passage and the closing chord starts 46 seconds in. Add the origin once. At 48 kHz, the kit lands at sample frame 5,760,000 and the chord at 7,584,000. At 30 fps their video frames are 3,600 and 4,740, counting from zero.

For a listening excerpt starting at 116 seconds, expect those events at 4 and 42 seconds. Shift the start by one beat at 120 BPM. Both positions move half a second earlier and the source cues stay put. Check the final two seconds of the decoded release through the end at 160 seconds. A correct last onset can still lead into a truncated chord.

### Preserve the editorial offset

A camera can establish the subject before a hit. A reveal can start within a shot. Track the cut, gesture and beat separately. Compare the adjacent frame on each side of a suspected shift. For a retimed clip, apply the same trim and speed as the renderer.

### Match evidence to the question

| Question | Smallest useful comparison |
| --- | --- |
| Did a note move? | Inspect the scheduled onset and its neighbor |
| Did an edit move the sound? | Send a synthetic marker through the actual trim and join |
| Did the file retain the cue? | Decode the affected interval and compare presentation timestamps and the signal with the intended frame |
| Can a viewer follow the action? | Play the passage at the intended size with sound and inspect the focal detail |

Check stereo levels and finite values where gain changes. Separate matching source bytes from matching decoded content. Equal stream durations can coexist with a misplaced cue.

### Check the missing part

When the backing continues through a missing note, compare the affected part against the same backing. Check that a neighboring part still plays and a deliberate edit moves the expected cue. See [an exhausted verse and a changed ending](references/cues.md#listen-for-an-absent-part).

## Operating sequence

1. Pick the visible action, audible cue and accepted offset. Read [Cue examples](references/cues.md) for a jump edit, a one-frame offset or a silent image sequence.
2. Calculate the expected position independently. Exercise the earliest affected operation and introduce a small deliberate shift in scratch data to check sensitivity.
3. Use a short render for an encoder change. Keep the accepted file while writing, closing and checking a temporary sibling. Release processes and files before reporting success. Preserve interruption and identify the last usable output.

## Recovery and completion

For an interrupted export, use [resource ownership](https://github.com/driftframestudios/gist-registry/blob/main/.agents/skills/interruption-safe-resource-ownership/SKILL.md) to trace cleanup and [Python exception boundaries](https://github.com/driftframestudios/gist-registry/blob/main/.agents/skills/typed-error-recovery-contracts/references/python-exception-boundaries.md) to preserve the cause.

If the schedule matches and playback differs, inspect the trim, timestamps, cached inputs and encoder delay in that order. Rebuild only the affected interval from verified sources. Use [Python execution](../uv-backed-python-execution/SKILL.md) for dependencies and [output equivalence](../build-output-equivalence/SKILL.md) for a fixed-input comparison.

Finish when the evidence answers the edit question. Identify any remaining listening or device review with its owner. Publication is a separate decision.
