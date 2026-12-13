# Follow the action across a cut

## Music under a continuous shot

In the [Social edit](../../../../collaboration/super-reel/edit/social.json), the opening 12 seconds of music lead into the master at 36 seconds. A hit at 44 seconds in the master lands at 12 + (44 − 36) = 20 seconds in Social. At 48 kHz the scheduled onset is sample 960000. The kick envelope starts at zero. A marker at the scheduled sample isolates the edit from the sound of the drum.

Send a marker through [the Social splice](../../../../collaboration/super-reel/scripts/score_editions.py). Move the retained passage from 36–52 seconds to 37–53 in a scratch copy. The marker moves to sample 912000 even though the film still lasts 30 seconds. Keep fades at the jumps at 12 and 28 seconds. Splitting the continuous passage at the hit and applying a fade there would erase the marker.

The plate shot starts at 19.2 seconds. Inspect the [recorded action](../../../../collaboration/super-reel/scripts/capture-life-encore.mjs) at the hit, 0.8 seconds into the shot. For a linear speed change, multiply elapsed source time after trimming by the ratio of output duration to trimmed source duration.

## A deliberate offset

In [Encore](../../../../collaboration/super-reel/edit/encore.json), the downbeat at 120 seconds falls on zero-based frame 3600 at 30 fps. The pullback ends at the start of frame 3601. Keep the difference when changing the score.

## A silent transition

In the [About sequence](../../../../collaboration/impact-map-visual-variants/movie/about-style-cycle-sequence.json), each 160 ms relay image lasts 16 GIF centiseconds or four video frames at 25 fps. The pair takes 320 ms. A shift from four frames apiece to five and three leaves total duration unchanged. Decode the last hold as well as the transition. A poster confirms framing alone.
