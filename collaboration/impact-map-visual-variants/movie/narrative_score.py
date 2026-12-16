"""Arrange the narrative score independently of its instruments and pictures."""

from collections.abc import Iterator
from dataclasses import dataclass
from itertools import accumulate

from score_events import Bar, Event, Hit, Note, current_chord, strum

BEAT_SECONDS = 60 / 120
BAR = 4 * BEAT_SECONDS
STEP = BAR / 16
TRANSITION_SECONDS = 2 * BEAT_SECONDS
GUITAR_PATTERN = ((0, 0.86), (3, 0.54), (6, 0.68), (10, 0.90), (13, 0.59))
SHAKER_DELAY = 0.014
RIMS = ((3, 6, 10, 13), (2, 7, 10, 14))
MOTIF = (
    (64, 0.0, 1.0),
    (67, 0.47, 0.78),
    (69, 0.96, 0.78),
    (74, 1.51, 1.0),
    (72, 2.1, 0.78),
)


@dataclass(frozen=True)
class SceneMusic:
    beats: int
    gain: float
    transpose: int = 0
    entrance: float = 0.55


SCENES = (
    SceneMusic(8, 0.045, entrance=1.0),
    SceneMusic(10, 0.045),
    SceneMusic(8, 0.057, 2),
    SceneMusic(8, 0.057),
    SceneMusic(8, 0.057, -2),
    SceneMusic(8, 0.057),
    SceneMusic(10, 0.057),
    SceneMusic(10, 0.066, 2),
    SceneMusic(10, 0.066),
)


def boundaries(scenes: tuple[SceneMusic, ...]) -> tuple[float, ...]:
    return tuple(
        beats * BEAT_SECONDS
        for beats in accumulate((s.beats for s in scenes), initial=0)
    )


TIMES = boundaries(SCENES)
SCENE_STARTS, DURATION = TIMES[:-1], TIMES[-1]

CHORDS = {
    "C69": ((52, 57, 62, 67), 36),
    "G13": ((53, 59, 64, 69), 31),
    "G13sus": ((53, 57, 60, 64), 31),
    "Em9": ((55, 62, 66, 71), 40),
    "A7sus": ((55, 62, 64, 69), 33),
    "A7b9": ((55, 61, 64, 70), 33),
    "Dm9": ((53, 60, 64, 69), 38),
    "Cmaj9": ((52, 59, 62, 67), 36),
    "A13": ((55, 61, 66, 71), 33),
    "Fmaj9": ((57, 64, 67, 72), 41),
    "Fm6": ((56, 60, 62, 65), 41),
    "C/G": ((48, 55, 60, 64), 31),
}


PROGRESSION = (
    ("C69", None),
    ("C69", "G13sus"),
    ("Em9", None),
    ("A7sus", "A7b9"),
    ("Dm9", None),
    ("G13", None),
    ("Cmaj9", None),
    ("A13", None),
    ("Dm9", None),
    ("G13", None),
    ("Fmaj9", None),
    ("Fm6", "G13sus"),
    ("Em9", None),
    ("A13", None),
    ("Dm9", "G13"),
    ("C69", "A7b9"),
    ("Dm9", "G13"),
    ("Fmaj9", "Fm6"),
    ("C/G", "G13sus"),
    ("C69", None),
)


def dynamics(index: int) -> float:
    if index < 2:
        return 0.75
    return 1.0 if 12 <= index <= 17 else 0.90


def rhythm(index: int, at: float, level: float) -> Iterator[Hit]:
    for step in range(16):
        delay = SHAKER_DELAY if step % 2 else 0.0
        gain = 0.021 if step % 2 else 0.032
        yield Hit(
            "shaker",
            (index * 16 + step) % 9,
            at + step * STEP + delay,
            gain * level,
            0.34,
        )
    for hit, step in enumerate(RIMS[index % 2]):
        yield Hit("rim", (index + hit) % 5, at + step * STEP, 0.092 * level, 0.2)
    yield Hit("surdo", index % 3, at, 0.135 * level, -0.12)
    yield Hit("surdo", (index + 1) % 3, at + 8 * STEP, 0.095 * level, -0.1)


def accompaniment(bars: tuple[Bar, ...]) -> Iterator[Event]:
    for index, bar in enumerate(bars):
        at = index * BAR
        level = dynamics(index)
        for step, strength in GUITAR_PATTERN:
            notes, _ = CHORDS[current_chord(bar, step)]
            yield from strum(notes, at + step * STEP, 0.073 * strength * level)
        first = CHORDS[bar[0]][1]
        second = CHORDS[current_chord(bar, 8)][1]
        following = CHORDS[bars[(index + 1) % len(bars)][0]][1]
        yield Note("bass", first, at, 0.2 * level, -0.05)
        yield Note("bass", second + 7, at + 2 * BEAT_SECONDS, 0.145 * level, -0.04)
        yield Note("bass", following - 1, at + 15 * STEP, 0.07 * level, -0.03)
        yield from rhythm(index, at, level)


def score(
    scenes: tuple[SceneMusic, ...] = SCENES, bars: tuple[Bar, ...] = PROGRESSION
) -> Iterator[Event]:
    """Play each scene's motif over the backing, then add transition sounds."""
    times = boundaries(scenes)
    if (
        not scenes
        or any(scene.beats <= 0 for scene in scenes)
        or times[-1] != len(bars) * BAR
    ):
        raise ValueError(
            "Give each scene a positive length and match the backing duration"
        )
    yield from accompaniment(bars)
    for scene, at in zip(scenes, times[:-1], strict=True):
        for pitch, offset, accent in MOTIF:
            yield Note(
                "keys",
                pitch + scene.transpose,
                at + scene.entrance + offset,
                scene.gain * accent,
                0.15,
            )
    for index, boundary in enumerate(times[1:-1]):
        pan = -0.45 if index % 2 == 0 else 0.45
        yield Hit("brush", index, boundary - TRANSITION_SECONDS, 0.052, pan)
        yield Note("glass", 79 + (index % 4) * 2, boundary - 0.03, 0.072, -pan * 0.55)
    cadence = times[-2] + 2.65
    for index, pitch in enumerate((67, 69, 72, 74, 76)):
        yield Note("glass", pitch, cadence + index * 0.19, 0.046, -0.18 + index * 0.09)
