# Super Reel

Three cuts follow evidence, design choices, and working software through live interface recordings. The Social and Encore editions each have a separate portrait composition for phone viewing. [Watch the review cuts](exports/README.md).

## Editorial decisions

The rotating Source of Truth Systems plate opens the portfolio cut. It introduces the object that later opens into history on the drum hit. The role-to-map transition follows the opening in Encore. The failure-label comparison belongs later, where readers can see both readings together. The Social cut starts on the mobile Corridor to immediately show a touch gesture changing the view.

The storyboard proposed an 80-second cut. The 1:52 edit gave the plate reveal and the Investment Studio room to register. The 2:40 Encore adds the pullback, a second plate opening, several cube workspaces and a return to the flat mobile plate. The 30-second Social edit retains the PODA links, system graph switch, Reserve fader, plate reveal and complete cube turn.

[Storyboard](planning/storyboard.webp) · [First shot plan](planning/sequence.json) · [Source examples](planning/source-inventory.json) · [Production issue](https://github.com/driftframestudios/human-ai-systems-exemplars/issues/1071)

## Rebuild an edition

Use Python 3.12, FFmpeg and FFprobe. Ask the production owner for the rendered clips and three score masters named in [the render input list](edit/render-inputs.json). Keep those inputs in the indicated local directories. The input list records each file's SHA-256. The cut and framing manifests set source intervals, crop coordinates and end times.

```sh
python3 scripts/render_editions.py social portrait
python3 scripts/render_editions.py social desktop
python3 scripts/render_editions.py encore portrait
python3 scripts/render_editions.py encore desktop
python3 scripts/render_cut.py
```

The desktop Encore command builds the original cut. For the About edition, follow the [two high-density plate replacements](exports/README.md#desktop-encore-v011) after that render. Use the published SHA-256 in [review.json](exports/review.json) to identify the exact delivered film.

The [score script](scripts/score_editions.py) uses NumPy and the production owner's pluck reference to regenerate the Social and Encore scores from the original score master. [Score synthesis](scripts/score.py)

Add `--approved` to a render command to compare the selected clips and score with the input inventory. For replacement takes, run the command in a scratch copy of this directory. Successful renders replace their destination. Pass `--cache` with a directory to reuse checked segments across edition renders.

## Try a different melody

From `scripts/`, inspect the scheduled notes on the return at 44 seconds. The bar index starts at zero.

```py
from score_cues import phrase
for cue in phrase(22, melody=((0, 63), (0, 69))):
    print(cue.at, cue.sound)
```

Both notes enter with the original reveal accent. To hear the change, use the production reference WAV and NumPy. The preview takes its gain from the full arrangement and writes a separate FLAC.

```py
from pathlib import Path
from score import compose, export
mix = compose(Path("pluck.wav"), melodies={22: ((0, 63), (0, 69))})
export(mix, Path("preview.flac"), preview_bar=22)
```

Leave out the melody override to replay the original. The Social splice carries the 44-second hit to 20 seconds. Encore brings the drums back at 120 seconds and lands on the final chord at 158 seconds.

Run the local checks from `scripts/` with synthetic clips and audio.

```sh
uv run --isolated --no-project --python 3.12 --with numpy --with pillow -- python -B -m unittest test_score test_edit
```

If encoding stops, correct the named input and rerun the command. The writers check temporary files before replacing each destination. If a file replacement itself fails, check both edition files against the inventory before sharing a pair.

## Record replacement footage

Use the same fixture and aspect ratio for a replacement shot. Frame the action and its result, then check the receiving crop at phone playback width.

| Source | Capture |
| --- | --- |
| Source of Truth Life Sciences | Run the sample-data server on loopback. Set `LIFE_URL` and pass the Playwright Core entry and clip directory to [desktop and responsive capture](scripts/capture-life.mjs), [mobile Corridor capture](scripts/capture-life-mobile-corridor.mjs), or [Encore plate capture](scripts/capture-life-encore.mjs). [Plate reframing](scripts/reframe-life-encore.py) |
| Adjustable 2×2 | Set `CUBE_DIST` to the built site and run [cube turn capture](scripts/capture-cube-encore.mjs) or [workspace capture](scripts/capture-cube-workspace.mjs). The All areas take uses `CUBE_AREAS_HASH` from the owner's approved freight example. |
| Investment Studio | Use the repository's Playwright installation. Start a loopback repository server and set `STUDIO_ORIGIN` for the [Studio capture](scripts/capture-studio.mjs). For the session dials and sprint controls, use [Coordination capture](scripts/capture-coordination.mjs) with a temporary frame directory, then [frame the recording](scripts/frame-coordination.py). |
| System graph, PODA and research views | Use the repository's Playwright installation for [System Graph capture](scripts/capture-graph-session.mjs), [PODA capture](scripts/capture-poda-build.mjs), [other research views](scripts/capture-research.mjs), and [graph color transitions](scripts/capture-color-interstitials.mjs). |
| Supplied motion studies and excerpts | The production owner holds the originals. [Bumper preparation](scripts/prepare-color-bumpers.py) and [excerpt preparation](scripts/prepare_excerpts.py) cut the selected source recordings. The [PDF artwork renderer](scripts/render_pdf_art.py) carries the moving source texture into the wordless process map. |
