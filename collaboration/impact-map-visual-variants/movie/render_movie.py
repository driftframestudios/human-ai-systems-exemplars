#!/usr/bin/env python3
"""Render the Impact Map narrative sequence as a scored 1080p movie."""

from __future__ import annotations

import argparse
import bisect
import math
import random
import tempfile
from array import array
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw

from capture_stills import Scene, capture_stills
from movie_writer import Profile, write_movie
from narrative_score import DURATION, SCENE_STARTS, TRANSITION_SECONDS, score
from score_events import Note

WIDTH = 1920
HEIGHT = 1080
FPS = 30
SAMPLE_RATE = 48_000
TOTAL_FRAMES = round(DURATION * FPS)
MASK_STEPS = 29
BACKGROUND = Image.new("RGB", (WIDTH, HEIGHT), "#fbfaf7")


MOVIE_CSS = """
  <style id="movie-rendering-surface">
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
    }
    html, body {
      width: 1920px !important;
      height: 1080px !important;
      min-height: 1080px !important;
      margin: 0 !important;
      overflow: hidden !important;
      background: #fbfaf7 !important;
    }
    body { display: block !important; }
    main {
      width: 1920px !important;
      max-width: none !important;
      height: 1080px !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    .masthead,
    .narrative-controls,
    #impact-map,
    #axonometric-map,
    #mobile-map {
      display: none !important;
    }
    #map-shell {
      display: block !important;
      width: 1920px !important;
      height: 1080px !important;
      min-height: 0 !important;
      margin: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      overflow: hidden !important;
    }
    #narrative-sequence {
      display: block !important;
      width: 1920px !important;
      height: 1080px !important;
    }
    .narrative-stage {
      width: 1920px !important;
      height: 1080px !important;
      aspect-ratio: auto !important;
    }
    #narrative-map {
      display: block !important;
      width: 1920px !important;
      height: 1080px !important;
    }
  </style>
"""


INIT_NEEDLE = """      const initialVariant = variants[location.hash.slice(1)] ? location.hash.slice(1) : 'warm';
      render(initialVariant);
      setView('branch');"""


def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return max(low, min(high, value))


def prepare_frame_html(source: Path, target: Path, frame_index: int) -> None:
    html = source.read_text(encoding="utf-8")
    if INIT_NEEDLE not in html:
        raise RuntimeError("The narrative initializer in index.html has changed.")
    html = html.replace("</head>", MOVIE_CSS + "\n</head>", 1)
    html = html.replace(
        INIT_NEEDLE,
        """      render('warm');
      setView('narrative');
      setNarrativeFrame(%d);
      document.documentElement.dataset.movieReady = 'true';""" % frame_index,
        1,
    )
    target.write_text(html, encoding="utf-8")


def render_keyframes(source: Path, build_dir: Path) -> list[Path]:
    scenes = {}
    for index in range(len(SCENE_STARTS)):
        name = f"scene-{index + 1:02d}"
        prepare_frame_html(source, build_dir / f"{name}.html", index)
        scenes[name] = Scene("narrative", "warm", frame=index)
    return list(capture_stills(build_dir, scenes, (WIDTH, HEIGHT)).values())


def quantized_progress(progress: float) -> float:
    if progress <= 0:
        return 0.0
    if progress >= 1:
        return 1.0
    return math.floor(progress * MASK_STEPS) / MASK_STEPS


def wet_paint_mask(progress: float, transition_index: int) -> Image.Image:
    q = quantized_progress(progress)
    mask = Image.new("L", (WIDTH, HEIGHT), 0)
    if q <= 0:
        return mask
    if q >= 0.965:
        return Image.new("L", (WIDTH, HEIGHT), 255)

    draw = ImageDraw.Draw(mask)
    rng = random.Random(41_000 + transition_index)
    sample_count = 72
    boundary: list[tuple[int, int]] = []
    for sample in range(sample_count + 1):
        x = round(sample * WIDTH / sample_count)
        wave = math.sin(sample * 0.61 + transition_index * 0.9) * 0.026
        roughness = rng.uniform(-0.045, 0.065)
        local = clamp(q * 1.29 - 0.105 + wave + roughness)
        boundary.append((x, round(local * HEIGHT)))

    polygon = [(0, 0), (WIDTH, 0), *reversed(boundary)]
    draw.polygon(polygon, fill=255)

    rng = random.Random(52_000 + transition_index)
    for drip in range(23):
        x = rng.randint(18, WIDTH - 18)
        sample = min(sample_count, round(x / WIDTH * sample_count))
        edge_y = boundary[sample][1]
        trigger = 0.08 + rng.random() * 0.58
        if q <= trigger or edge_y <= 0:
            continue
        width = rng.randint(8, 25)
        length = round((34 + rng.random() * 122) * (0.65 + q * 0.55))
        bottom = min(HEIGHT, edge_y + length)
        draw.rounded_rectangle(
            (x - width // 2, max(0, edge_y - 7), x + width // 2, bottom),
            radius=max(4, width // 2),
            fill=255,
        )
        if bottom < HEIGHT:
            draw.ellipse((x - width // 2, bottom - width, x + width // 2, bottom + 2), fill=255)
    return mask


def dry_brush_mask(progress: float, transition_index: int) -> Image.Image:
    q = quantized_progress(progress)
    mask = Image.new("L", (WIDTH, HEIGHT), 0)
    if q <= 0:
        return mask
    if q >= 0.965:
        return Image.new("L", (WIDTH, HEIGHT), 255)

    draw = ImageDraw.Draw(mask)
    rng = random.Random(73_000 + transition_index)
    columns = 36
    rows = 21
    cell_w = math.ceil(WIDTH / columns)
    cell_h = math.ceil(HEIGHT / rows)
    reverse = transition_index % 4 == 3

    for row in range(rows):
        for column in range(columns):
            x_ratio = column / max(1, columns - 1)
            if reverse:
                x_ratio = 1 - x_ratio
            y_ratio = row / max(1, rows - 1)
            arrival = 0.04 + 0.65 * x_ratio + 0.23 * y_ratio + rng.uniform(-0.085, 0.075)
            if q < arrival:
                continue
            x0 = column * cell_w - rng.randint(0, 5)
            y0 = row * cell_h + rng.randint(-5, 5)
            x1 = min(WIDTH, x0 + cell_w + rng.randint(4, 24))
            y1 = min(HEIGHT, y0 + cell_h - rng.randint(0, 7))
            draw.rectangle((x0, y0, x1, y1), fill=255)

    rng = random.Random(84_000 + transition_index)
    for streak in range(74):
        y = round((streak + 0.5) * HEIGHT / 74) + rng.randint(-7, 7)
        direction = 1 if not reverse else -1
        extent = clamp((q - 0.055 - streak / 74 * 0.19) / 0.73)
        length = round(WIDTH * extent)
        thickness = rng.randint(3, 15)
        if length <= 0:
            continue
        if direction > 0:
            draw.rounded_rectangle((0, y, length, y + thickness), radius=thickness // 2, fill=255)
        else:
            draw.rounded_rectangle((WIDTH - length, y, WIDTH, y + thickness), radius=thickness // 2, fill=255)
    return mask


def transition_mask(progress: float, transition_index: int) -> Image.Image:
    if transition_index % 2 == 0:
        return wet_paint_mask(progress, transition_index)
    return dry_brush_mask(progress, transition_index)


def movie_frame(stills: list[Image.Image], frame_index: int) -> Image.Image:
    time_seconds = frame_index / FPS
    scene_index = max(0, bisect.bisect_right(SCENE_STARTS, time_seconds) - 1)
    image = stills[scene_index]

    if scene_index < len(stills) - 1:
        boundary = SCENE_STARTS[scene_index + 1]
        transition_start = boundary - TRANSITION_SECONDS
        if time_seconds >= transition_start:
            progress = (time_seconds - transition_start) / TRANSITION_SECONDS
            mask = transition_mask(progress, scene_index)
            image = Image.composite(stills[scene_index + 1], image, mask)

    if time_seconds < 0.5:
        image = Image.blend(BACKGROUND, image, clamp(time_seconds / 0.5))

    fade_out_start = DURATION - 1.35
    if time_seconds > fade_out_start:
        image = Image.blend(image, BACKGROUND, clamp((time_seconds - fade_out_start) / 1.25))
    return image


def midi_frequency(midi_note: int) -> float:
    return 440.0 * 2 ** ((midi_note - 69) / 12)


@lru_cache(maxsize=64)
def guitar_wave(midi_note: int) -> array:
    duration = 0.72
    count = round(SAMPLE_RATE * duration)
    frequency = midi_frequency(midi_note)
    output = array("f", [0.0]) * count
    phases = (0.0, 0.21, 0.43, 0.78, 1.06)
    strengths = (1.0, 0.46, 0.23, 0.12, 0.065)
    for index in range(count):
        time = index / SAMPLE_RATE
        attack = min(1.0, time / 0.009)
        envelope = attack * math.exp(-5.0 * time / duration)
        phase = 2 * math.pi * frequency * time
        sample = 0.0
        for harmonic, (phase_shift, strength) in enumerate(zip(phases, strengths), start=1):
            sample += strength * math.sin(phase * harmonic + phase_shift)
        output[index] = sample * envelope * 0.48
    return output


@lru_cache(maxsize=64)
def bass_wave(midi_note: int) -> array:
    duration = 0.58
    count = round(SAMPLE_RATE * duration)
    frequency = midi_frequency(midi_note)
    output = array("f", [0.0]) * count
    for index in range(count):
        time = index / SAMPLE_RATE
        attack = min(1.0, time / 0.018)
        envelope = attack * math.exp(-4.2 * time / duration)
        phase = 2 * math.pi * frequency * time
        output[index] = (
            math.sin(phase) + 0.28 * math.sin(phase * 2 + 0.12) + 0.08 * math.sin(phase * 3)
        ) * envelope * 0.68
    return output


@lru_cache(maxsize=64)
def electric_piano_wave(midi_note: int) -> array:
    duration = 1.16
    count = round(SAMPLE_RATE * duration)
    frequency = midi_frequency(midi_note)
    output = array("f", [0.0]) * count
    for index in range(count):
        time = index / SAMPLE_RATE
        attack = min(1.0, time / 0.016)
        envelope = attack * math.exp(-3.7 * time / duration)
        phase = 2 * math.pi * frequency * time
        bell = math.sin(phase * 2.01 + 1.9 * math.sin(phase * 0.503))
        output[index] = (math.sin(phase) + 0.22 * bell + 0.075 * math.sin(phase * 3.99)) * envelope * 0.62
    return output


@lru_cache(maxsize=64)
def glass_wave(midi_note: int) -> array:
    duration = 0.8
    count = round(SAMPLE_RATE * duration)
    frequency = midi_frequency(midi_note)
    output = array("f", [0.0]) * count
    for index in range(count):
        time = index / SAMPLE_RATE
        attack = min(1.0, time / 0.004)
        envelope = attack * math.exp(-6.0 * time / duration)
        phase = 2 * math.pi * frequency * time
        output[index] = (
            math.sin(phase) + 0.44 * math.sin(phase * 2.76) + 0.18 * math.sin(phase * 4.11)
        ) * envelope * 0.45
    return output


@lru_cache(maxsize=64)
def shaker_wave(variation: int) -> array:
    duration = 0.055
    count = round(SAMPLE_RATE * duration)
    output = array("f", [0.0]) * count
    rng = random.Random(91_000 + variation)
    previous = 0.0
    for index in range(count):
        time = index / SAMPLE_RATE
        white = rng.uniform(-1.0, 1.0)
        high = white - previous * 0.91
        previous = white
        envelope = math.exp(-8.2 * time / duration)
        output[index] = high * envelope * 0.34
    return output


@lru_cache(maxsize=64)
def rim_wave(variation: int) -> array:
    duration = 0.09
    count = round(SAMPLE_RATE * duration)
    output = array("f", [0.0]) * count
    rng = random.Random(93_000 + variation)
    for index in range(count):
        time = index / SAMPLE_RATE
        envelope = math.exp(-12.0 * time / duration)
        tone = math.sin(2 * math.pi * 1_720 * time) + 0.48 * math.sin(2 * math.pi * 2_460 * time)
        output[index] = (tone * 0.32 + rng.uniform(-1, 1) * 0.16) * envelope
    return output


@lru_cache(maxsize=64)
def surdo_wave(variation: int) -> array:
    duration = 0.34
    count = round(SAMPLE_RATE * duration)
    output = array("f", [0.0]) * count
    for index in range(count):
        time = index / SAMPLE_RATE
        frequency = 86 - 28 * clamp(time / duration)
        envelope = min(1.0, time / 0.008) * math.exp(-5.3 * time / duration)
        phase = 2 * math.pi * frequency * time
        output[index] = (math.sin(phase) + 0.16 * math.sin(phase * 2)) * envelope * (0.8 + variation * 0.04)
    return output


@lru_cache(maxsize=64)
def brush_wave(variation: int) -> array:
    duration = TRANSITION_SECONDS
    count = round(SAMPLE_RATE * duration)
    output = array("f", [0.0]) * count
    rng = random.Random(97_000 + variation)
    smooth = 0.0
    for index in range(count):
        time = index / SAMPLE_RATE
        white = rng.uniform(-1.0, 1.0)
        smooth = smooth * 0.82 + white * 0.18
        high = white - smooth
        envelope = math.sin(math.pi * clamp(time / duration)) ** 1.4
        pulses = 0.68 + 0.32 * math.sin(2 * math.pi * (12 + variation) * time) ** 2
        output[index] = high * envelope * pulses * 0.22
    return output


class StereoMix:
    def __init__(self) -> None:
        self.sample_count = round(DURATION * SAMPLE_RATE)
        self.left = array("f", [0.0]) * self.sample_count
        self.right = array("f", [0.0]) * self.sample_count

    def add(self, waveform: array, start_seconds: float, gain: float, pan: float = 0.0) -> None:
        start = max(0, round(start_seconds * SAMPLE_RATE))
        if start >= self.sample_count:
            return
        end = min(self.sample_count, start + len(waveform))
        pan = clamp(pan, -1.0, 1.0)
        angle = (pan + 1) * math.pi / 4
        left_gain = gain * math.cos(angle)
        right_gain = gain * math.sin(angle)
        left = self.left
        right = self.right
        for target, sample in zip(range(start, end), waveform):
            left[target] += sample * left_gain
            right[target] += sample * right_gain

    def add_room(self) -> None:
        dry_left = array("f", self.left)
        dry_right = array("f", self.right)
        for delay_seconds, gain, cross in ((0.061, 0.085, 0.35), (0.113, 0.052, 0.5)):
            delay = round(delay_seconds * SAMPLE_RATE)
            for index in range(delay, self.sample_count):
                source = index - delay
                self.left[index] += (dry_left[source] * (1 - cross) + dry_right[source] * cross) * gain
                self.right[index] += (dry_right[source] * (1 - cross) + dry_left[source] * cross) * gain

    def finish(self) -> None:
        self.add_room()
        fade_in = round(0.55 * SAMPLE_RATE)
        fade_out = round(1.75 * SAMPLE_RATE)
        square_sum = 0.0
        peak = 0.0
        for index in range(self.sample_count):
            fade = 1.0
            if index < fade_in:
                fade *= index / fade_in
            if index >= self.sample_count - fade_out:
                fade *= (self.sample_count - index - 1) / fade_out
            left = math.tanh(self.left[index] * 1.75) * fade
            right = math.tanh(self.right[index] * 1.75) * fade
            self.left[index] = left
            self.right[index] = right
            square_sum += left * left + right * right
            peak = max(peak, abs(left), abs(right))

        rms = math.sqrt(square_sum / (self.sample_count * 2)) or 1.0
        gain = min(0.891 / max(peak, 1e-9), 0.112 / rms)
        for index in range(self.sample_count):
            self.left[index] *= gain
            self.right[index] *= gain


def generate_soundtrack(events=None) -> StereoMix:
    """Mix a preview or the default score. Cached samples are read-only inputs."""
    voices = {"guitar": guitar_wave, "bass": bass_wave, "keys": electric_piano_wave,
              "glass": glass_wave, "rim": rim_wave, "brush": brush_wave,
              "surdo": surdo_wave, "shaker": shaker_wave}
    mix = StereoMix()
    for event in score() if events is None else events:
        key = event.pitch if isinstance(event, Note) else event.variation
        mix.add(voices[event.voice](key), event.at, event.gain, event.pan)
    mix.finish()
    return mix


def encode_movie(stills: list[Image.Image], mix: StereoMix, output: Path) -> None:
    profile = Profile("Impact Map — Narrative Movie", 8_000_000, 192_000,
                      "Programmatic visual transitions and synthesized score",
                      (WIDTH, HEIGHT), FPS, SAMPLE_RATE)
    write_movie(output, profile, TOTAL_FRAMES, lambda i: movie_frame(stills, i), mix.left, mix.right)


def parse_args() -> argparse.Namespace:
    script_dir = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--source",
        type=Path,
        default=script_dir.parent / "index.html",
        help="Impact Map HTML source",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=script_dir / "impact-map-narrative-movie.mp4",
        help="MP4 destination",
    )
    parser.add_argument(
        "--keep-build",
        action="store_true",
        help="Keep rendered keyframes in a temporary folder for inspection",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    source = args.source.resolve()
    output = args.output.resolve()
    if not source.exists():
        raise SystemExit(f"Source file not found: {source}")

    if args.keep_build:
        build_dir = Path(tempfile.mkdtemp(prefix="impact-map-movie-"))
        print(f"Keeping render materials at {build_dir}")
        keyframe_paths = render_keyframes(source, build_dir)
        stills = [Image.open(path).convert("RGB") for path in keyframe_paths]
        mix = generate_soundtrack()
        encode_movie(stills, mix, output)
        return

    with tempfile.TemporaryDirectory(prefix="impact-map-movie-") as temporary:
        build_dir = Path(temporary)
        keyframe_paths = render_keyframes(source, build_dir)
        stills = [Image.open(path).convert("RGB") for path in keyframe_paths]
        mix = generate_soundtrack()
        encode_movie(stills, mix, output)


if __name__ == "__main__":
    main()
