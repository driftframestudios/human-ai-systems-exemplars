---
name: audition-a-palette
description: Compare voicings and effects for an Audible Patterns film while protecting the audible programming example. Use when changing the instrument family, arrangement, meter or mix, or deciding which sound should become a default.
---

# Audition a palette

## Contract

- **What:** Produce a plain reference and a candidate that let a listener identify the same code change.
- **When:** A new sound could improve the music or obscure a teaching cue.
- **Boundaries:** The score establishes the intended event. The editor judges tone, feel and clarity. An audition keeps the accepted take available.
- **Result:** A repeatable comparison with one predicted difference, a silent cue and a way to recover the plain version.

## Rule: Keep the programming decision audible

Choose one phrase where reversing a call, moving a note or dropping a branch changes the outcome. Keep a nearby event fixed. Start with a dry, centered lead and a clear pulse. Keep the changed note away from transition fills.

Save the two input states and replay their outputs against the same backing. Hold the accompaniment, seed, gain and timing grid steady within that pair. If the backing changes with the input, isolate it and explain which dependency the lesson needs.

## Rule: Change one listening condition at a time

| Question | Try | Check |
| --- | --- | --- |
| Can the lead sound softer? | Reduce high partials or slow the attack slightly. | The listener can still locate the onset against the click. |
| Can the chords feel wider? | Detune the sides of the backing and leave the lead centered. | Sum to mono and listen for a missing note or a competing echo. |
| Can the groove breathe? | Shape backing gain from actual kick positions. | A pickup between kicks stays audible. A rest triggers no new dip. |
| Can a different meter carry the lesson? | State which note gets the pulse. Derive time from the new bar and subdivision. | Recompute the cue time, then compare against a plain take in that meter. |

Keep the same motif and voicing order for a timbre comparison. Treat a new key, chord sequence or groove as a separate arrangement. A preference between two complete arrangements leaves several possible causes.

## Follow an arpeggio through the mix

An arpeggio plays the notes of a chord in sequence. In the [Super Reel score](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/super-reel/scripts/score_cues.py), the dance figure revisits a pitch before it reaches the highest chord tone. Predict the fourth pluck. From `collaboration/super-reel/scripts`, run this with Python.

```python
from score_cues import Note, dance_bar

direct = [c for c in dance_bar(0)
          if isinstance(c.sound, Note) and c.sound.voice == "pluck"
          and c.level > 0.1]
print([(round(c.at - direct[0].at, 3), c.sound.pitch) for c in direct[:5]])
```

Expect `[(0.0, 66), (0.125, 70), (0.25, 73), (0.375, 70), (0.5, 77)]`. This mix puts each direct pluck above 0.1 and its echo at 0.046. Check that assumption again after a level edit. A repeated pitch can be a written note or an echo.

In a scratch copy, change only the fourth degree from 1 to 3. The fourth note moves to 77 while the fifth stays at 77. Compare both versions dry, then restore the echo. If a change disappears in the mix, listen to the attack and the preceding tail separately. Restore the degree and replay the original.

## Rehearse and recover

Use [the order lesson](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/audible-patterns/README.md#does-the-order-matter) for a short example. In Halo, the second note moves from 600 ms to 500 ms within the bar. Replay the pair with `--plain`. Check the changed note and an unchanged neighbor in both versions. Use [media timing](../python-media-timing/SKILL.md) for the decoded frame and sample boundaries.

Compare at similar listening levels. Try the pair quietly and in mono. If the onset disappears, mute sustained layers, echoes and fills in turn. Restore the first useful layer, then listen again. A peak reading can reveal overload. A listening judgment needs a listener.

Record the arrangement, meter, pulse unit, relative command, one switch back to the reference and what remains for the editor to judge. Keep audition files separate from tracked source. Use original synthesis or cleared inputs and describe the process actually used.
