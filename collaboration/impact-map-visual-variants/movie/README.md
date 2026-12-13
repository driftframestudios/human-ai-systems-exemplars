# Check a movie edit

From this directory, run the cue checks and executable examples with Python 3.12.

```sh
uv run --isolated --no-project --python 3.12 --with pillow==11.3.0 --with av==19.1.0 -- python -B -m unittest test_cues
```

The checks compare chord changes, brush pickups and edit positions. For a change to the music or camera, also play the affected passage at its intended size. In [Social](../../super-reel/exports/README.md), the plate enters at 19.2 seconds and opens on the drum hit at 20 seconds. In Encore the second downbeat precedes the next cut by a frame.
