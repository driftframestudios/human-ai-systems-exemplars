# Edit a phrase and replay the original

For an arrangement indexed by voice, a scratch copy may safely remove a whole phrase when each value is immutable. The sequence below keeps both pitches that begin at the same step.

```py
accepted = {"keys": ((0, 64), (0, 67)), "rim": ((3, 0),)}
preview = accepted.copy()
preview["keys"] = tuple((step, pitch + 2) for step, pitch in accepted["keys"])
```

The preview plays 66 and 69 together. The original still plays 64 and 67. The rim stays on step 3. Use `preview.pop("keys")` to remove the phrase for a silent part. Adding it again puts it at the end of the mapping. Replacing an existing value preserves its position.

A shallow copy shares the original children. If the phrases were lists and the preview changed a list item directly, replay could change too. Prefer a replacement tuple here. A dictionary keyed by step alone would overwrite a simultaneous pitch.

For the [Impact Map narrative](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/impact-map-visual-variants/movie/narrative_score.py), run the example from the directory containing `narrative_score.py` and pass the edited sequence to the planner. Keep the default available for replay.

```py
from dataclasses import replace
from narrative_score import SCENES, score

preview = (replace(SCENES[0], transpose=2), *SCENES[1:])
first = next(event for event in score(scenes=preview) if event.voice == "keys")
original = next(event for event in score() if event.voice == "keys")
assert (first.pitch, original.pitch) == (66, 64)
```

At the first second the surdo still lands with the keys. Compare the percussion and replay the default. A change to a single gain constant can use an ordinary edit.
