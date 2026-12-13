# Check a movie edit

From this directory, run the cue checks and executable examples with Python 3.12. They use only the standard library.

```sh
python3 -B -m unittest test_cues
```

## Preview a phrase

Change the first scene in a scratch arrangement. The keyboard rises a whole tone while the drum stays in place. Each event time is measured in seconds from the start of the film.

```py
from dataclasses import replace
from narrative_score import SCENES, score

preview = (replace(SCENES[0], transpose=2), *SCENES[1:])
print([event for event in score(preview) if event.at == 1])
```

Call `score()` to replay the original. Pass `score(preview)` to `render_movie.generate_soundtrack` to mix the variation. The planner yields events in mixing order. Multiple voices can start at the same time.

## Render to a new file

Use the Node version in the repository’s `.node-version`. At the root run `npm ci --ignore-scripts` and `npm run playwright:install`. Return to this directory. To select an installed browser or a different monospaced overlay font, set `IMPACT_CHROME` or `IMPACT_MONO_FONT` to its file path.

```sh
uv run --isolated --no-project --python 3.12 --with pillow==11.3.0 --with av==19.1.0 -- python -B -m unittest test_cues test_visual test_writer
uv run --isolated --no-project --python 3.12 --with pillow==11.3.0 --with av==19.1.0 -- python render_movie.py --output /tmp/narrative.mp4
uv run --isolated --no-project --python 3.12 --with pillow==11.3.0 --with av==19.1.0 -- python render_style_cycle_movie.py --output /tmp/style.mp4
```

The narrative brush enters at 3 seconds and the picture finishes changing at 4 seconds. In Style Cycle the brush starts at 4.25 seconds and the blend begins at 5 seconds. Inspect the boundary and play the passage at its intended size. In [Social](../../super-reel/exports/README.md), the plate enters at 19.2 seconds and opens on the drum hit at 20 seconds. In Encore the second downbeat precedes the next cut by a frame.

## Check the About sequence

From the repository root, use `npm run build:about-visual-sequence -- --gif-output /tmp/about.gif --poster-output /tmp/about.jpg --mp4-output /tmp/about.mp4`. The optional silent MP4 needs FFmpeg. Check the poster against the opening frame and the last hold against the [sequence](about-style-cycle-sequence.json).

A stopped encode leaves the earlier file in place. The About writer stages the requested outputs together. If replacement fails it tries to restore the earlier set. Follow any diagnostic naming a retained backup before retrying.
