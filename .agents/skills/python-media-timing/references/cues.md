# Follow the action across a cut

## Music under a continuous shot

In the [Social edit](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/super-reel/edit/social.json), the opening 12 seconds of music lead into the master at 36 seconds. A hit at 44 seconds in the master lands at 12 + (44 − 36) = 20 seconds in Social. At 48 kHz the scheduled onset is sample 960000. The kick envelope starts at zero. A marker at the scheduled sample isolates the edit from the sound of the drum.

Send a marker through [the Social splice](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/super-reel/scripts/score_editions.py). Move the retained passage from 36–52 seconds to 37–53 in a scratch copy. The marker moves to sample 912000 even though the film still lasts 30 seconds. Keep fades at the jumps at 12 and 28 seconds. Splitting the continuous passage at the hit and applying a fade there would erase the marker.

The plate shot starts at 19.2 seconds. Inspect the [recorded action](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/super-reel/scripts/capture-life-encore.mjs) at the hit, 0.8 seconds into the shot. For a linear speed change, multiply elapsed source time after trimming by the ratio of output duration to trimmed source duration.

## A deliberate offset

In [Encore](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/super-reel/edit/encore.json), the downbeat at 120 seconds falls on zero-based frame 3600 at 30 fps. The pullback ends at the start of frame 3601. Keep the difference when changing the score.

## A silent transition

In the [About sequence](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/collaboration/impact-map-visual-variants/movie/about-style-cycle-sequence.json), each 160 ms relay image lasts 16 GIF centiseconds or four video frames at 25 fps. The pair takes 320 ms. A shift from four frames apiece to five and three leaves total duration unchanged. Decode the last hold as well as the transition. A poster confirms framing alone.

## Listen for an absent part

In [the verse lesson](https://github.com/driftframestudios/human-ai-systems-exemplars/blob/6cab6d3f56ab94f8af2f4b0a8579d4ff2bd7e2e9/audible-patterns/README.md#why-did-the-second-verse-vanish) the first preview and player use the same drums. Subtract the player from the preview before encoding. The difference should contain the mallet part at master gain. Match timing, fades and effects before subtracting. After lossy encoding, check for the intended sound against the residual noise.

The later edit changes the last A to F. In each pass the attack starts at sample 146250, or 3.046875 seconds. At 48 fps it falls between frames 146 and 147. Check both frames and the pitch after the attack. The player reads F from a fresh list traversal and A from the saved take. A whole-mix timing check could pass in both cases even if the wrong note played.

Check that the measurement covers both candidate pitches before interpreting a peak. In the verse comparison a search ending at 600 Hz picked up A4 in the backing and missed the lead at F5. Compare the plain take and the full arrangement around 440 and 698 Hz. Keep the edited ending as a positive control.
