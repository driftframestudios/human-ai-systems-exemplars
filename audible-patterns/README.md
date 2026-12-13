# Audible Patterns

**One note early** is a 36-second film about two names for one Python list. After you shorten the melody, will the player reach its eighth note or start again? Follow the filled dot above the drum grid, then listen for the high F♯.

## Make the film

From `audible-patterns/`, check the lesson with Python 3.12. The test uses the standard library. The movie commands use [uv](https://docs.astral.sh/uv/) to prepare an isolated environment. Choose a fresh output file for each experiment.

```sh
python3 -B -m unittest test_lesson
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 -- python render.py renders/wide.mp4
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 -- python render.py --portrait renders/portrait.mp4
```

The camera uses Avenir Next and Menlo on macOS. On other systems install DejaVu Sans, DejaVu Sans Bold and DejaVu Sans Mono where Pillow can find them. Check the longest line after a font change. The encoder needs a PyAV build with libx264 and AAC. The [movie writer](../collaboration/impact-map-visual-variants/movie/movie_writer.py) stages each file and checks the streams before replacement. If a render stops, correct the reported input and rerun the same command.

## Follow the edit with or without sound

Each scene starts with a fresh list. The highlighted line marks the operation under discussion. The changing index shows what the player reads after that operation.

| Time | What happens |
| --- | --- |
| 0–8 s | The first high F♯ lands on beat one. Each bar holds eight notes. |
| 8–16 s | Reassigning `take` leaves `player` pointing to the original list. You still hear E♯ at 9.75 seconds. |
| 16–30 s | `take.pop()` changes the shared list. At 17.75 seconds F♯ comes back one eighth early. The next downbeat lands on C♯. The snare moves to half-time while the kick keeps four beats. |
| 30–36 s | Slice assignment restores all eight notes. Listen for E♯ at 31.75 seconds. The two cycles would have met at 30 seconds even with a note missing. |

## Try another ending

In a scratch copy of [lesson.py](lesson.py), replace `take[:] = theme` with `take = list(theme)`. Predict the last note of the first restored bar. Run the test to see where the prediction diverges, then render to a separate file. The lesson captions describe the original experiment. Update them if you keep a variation.

[Music](music.py) and [picture](camera.py) consume the same ordered cues. The two formats share the score. Keep renders local. Use [the film plan](../planning/audible-patterns/README.md) to choose the next comparison or [return to the examples](../README.md).
