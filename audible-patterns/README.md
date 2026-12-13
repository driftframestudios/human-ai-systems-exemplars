# Audible Patterns

Watch Python play a phrase, predict the next note and change the code to hear your prediction. Run the commands from `audible-patterns/` with Python 3.12. The lesson tests use the standard library. [uv](https://docs.astral.sh/uv/) prepares an isolated environment for each render.

## Two parts, one downbeat

Can two instruments start on the same beat? Each turn of the record takes one bar. Follow the guitar circles and the pluck diamonds. At 32 seconds, each pluck moves one eighth note earlier. Watch which lines light up together.

```sh
python3 -B -m unittest test_duet
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 --with skia-python==144.1 -- python render_duet.py renders
```

Open `renders/two-parts-one-downbeat.mp4` for desktop or `renders/two-parts-one-downbeat-4x5.mp4` for a phone. Both play the same 40-second [stereo mix](duet_music.py). The [portrait layout](duet_picture.py) puts the code below the record. Skia uses Avenir Next, Georgia and Menlo on macOS and looks for DejaVu Sans, Serif and Sans Mono as alternatives.

| Time | Listen for |
| --- | --- |
| 0–8 s | Short guitar chords on slots 0, 3 and 6. Each bar has eight slots. |
| 8–16 s | A glassy pluck answers on 1, 4 and 7. |
| 16–24 s | The rim gives way to a snare on beat three. The kick keeps four steady beats. |
| 24–32 s | The guitar and plucks take turns. Each `if` checks the current slot. |
| 32–40 s | Both instruments enter on 0, 3 and 6. They land together one last time at 38 seconds. |

### Let one instrument take priority

In a scratch copy of [duet.py](duet.py), change `if slot in plucks:` to `elif slot in plucks:` inside `voices`. Run the test and render into another directory. At 24 seconds the phrases still alternate. At 32 seconds the guitar takes every slot the plucks need. Python skips the second test whenever the first succeeds. The diamonds disappear and the test reports the missing answer.

## One note early

**One note early** is a 36-second film about two names for one Python list. After you shorten the melody, will the player reach its eighth note or start again? Follow the filled dot above the drum grid, then listen for the high F♯.

### Make the film

Choose a fresh output file for each experiment.

```sh
python3 -B -m unittest test_lesson
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 -- python render.py renders/wide.mp4
uv run --isolated --no-project --python 3.12 --with numpy==2.5.5 --with pillow==11.3.0 --with av==19.1.0 -- python render.py --portrait renders/portrait.mp4
```

The camera uses Avenir Next and Menlo on macOS. On other systems install DejaVu Sans, DejaVu Sans Bold and DejaVu Sans Mono where Pillow can find them. Check the longest line after a font change. The encoder needs a PyAV build with libx264 and AAC. The [movie writer](../collaboration/impact-map-visual-variants/movie/movie_writer.py) stages each file and checks the streams before replacement. If a render stops, correct the reported input and rerun the same command.

### Follow the edit with or without sound

Each scene starts with a fresh list. The highlighted line marks the operation under discussion. The changing index shows what the player reads after that operation.

| Time | What happens |
| --- | --- |
| 0–8 s | The first high F♯ lands on beat one. Each bar holds eight notes. |
| 8–16 s | Reassigning `take` leaves `player` pointing to the original list. You still hear E♯ at 9.75 seconds. |
| 16–30 s | `take.pop()` changes the shared list. At 17.75 seconds F♯ comes back one eighth early. The next downbeat lands on C♯. The snare moves to half-time while the kick keeps four beats. |
| 30–36 s | Slice assignment restores all eight notes. Listen for E♯ at 31.75 seconds. The two cycles would have met at 30 seconds even with a note missing. |

### Try another ending

In a scratch copy of [lesson.py](lesson.py), replace `take[:] = theme` with `take = list(theme)`. Predict the last note of the first restored bar. Run the test to see where the prediction diverges, then render to a separate file. The lesson captions describe the original experiment. Update them if you keep a variation.

[Music](music.py) and [picture](camera.py) consume the same ordered cues. The two formats share the score. Keep renders local. Use [the film plan](../planning/audible-patterns/README.md) to choose the next comparison or [return to the examples](../README.md).
