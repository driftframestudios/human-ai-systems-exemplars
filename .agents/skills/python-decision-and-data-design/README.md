# Choose a Python representation

Use [the skill](SKILL.md) when a change to ordering, input checks or shared data can alter the result. Start with the edit a caller wants to make and decide which parts of the original they need to replay.

## Concrete example

An editor wants to hear the opening keyboard phrase a whole tone higher. The drum starts at the same instant. A dictionary keyed only by time would let one voice overwrite the other.

Keep the notes in order and [replace the opening scene in a preview](references/motif.md). The first keyboard note moves from MIDI pitch 64 to 66. The drum keeps its original position. Replay the accepted arrangement and the keyboard starts at 64 again.

When a second reader gets an empty phrase, [check who consumed the input](references/replay.md). Decide whether playback should follow a later edit or repeat the preview.

[Repository skills](../README.md)
