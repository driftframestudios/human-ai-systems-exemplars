"""Plan the Style Cycle's 96 BPM score in the order its layers are mixed."""

import random
from collections.abc import Iterator

from score_events import Bar, Event, Hit, Note, current_chord, strum

BAR = 4 * 60 / 96
STEP = BAR / 16
TRANSITION = 0.75
RNG_SEED = 0xB055A
STRUMS = ((0, 3, 6, 10, 13), (0, 3, 7, 10, 14))
RIMS = ((3, 6, 10, 13), (2, 7, 10, 14))
KEYS = (
    (71, 1),
    (69, 2.5),
    (70, 5),
    (71, 6.5),
    (74, 9),
    (72, 10.5),
    (69, 13),
    (67, 14.5),
)

CHORDS = {
    "G69": ((47, 52, 57, 62), 31),
    "D13sus": ((48, 55, 59, 64), 38),
    "D13": ((48, 54, 59, 64), 38),
    "Gmaj9": ((47, 54, 57, 62), 31),
    "Gmaj9/B": ((47, 54, 57, 62), 35),
    "Bm9": ((50, 57, 61, 66), 35),
    "E13": ((50, 56, 61, 66), 40),
    "Am9": ((55, 59, 60, 64), 33),
    "B7#9": ((45, 50, 63, 66), 35),
    "Em9": ((55, 62, 66, 71), 40),
    "A13": ((55, 61, 66, 71), 33),
    "F#7alt": ((52, 55, 58, 61), 30),
    "Cm9": ((51, 58, 62, 67), 36),
    "F13": ((51, 57, 62, 67), 29),
    "Bbm9": ((49, 56, 60, 65), 34),
    "Eb13": ((49, 55, 60, 65), 39),
    "D13b9": ((48, 54, 59, 63), 38),
    "E13b9": ((50, 56, 61, 65), 40),
}

PROGRESSION = (
    ("G69", None),
    ("D13sus", "D13"),
    ("Gmaj9", None),
    ("Bm9", "E13"),
    ("Am9", None),
    ("D13", None),
    ("Gmaj9/B", None),
    ("B7#9", None),
    ("Em9", None),
    ("A13", None),
    ("Am9", None),
    ("D13", None),
    ("Gmaj9", None),
    ("F#7alt", None),
    ("Bm9", None),
    ("E13", None),
    ("Am9", None),
    ("D13", None),
    ("Cm9", None),
    ("F13", None),
    ("Bbm9", None),
    ("Eb13", "D13b9"),
    ("Gmaj9", None),
    ("E13b9", None),
    ("Am9", None),
    ("D13", None),
    ("Gmaj9/B", "D13sus"),
    ("G69", None),
)

DURATION = len(PROGRESSION) * BAR


def rhythm(index: int, at: float) -> Iterator[Hit]:
    for step in range(16):
        delay = 0.011 if step % 2 else 0
        yield Hit(
            "hat",
            (index * 16 + step) % 31,
            at + step * STEP + delay,
            0.026,
            -0.28 + 0.56 * ((step % 4) / 3),
        )
        if (index * 17 + step * 11) % 7 in (0, 1, 4):
            pan = -0.65 if (step + index) % 2 else 0.65
            yield Hit(
                "hat",
                (index * 19 + step) % 29,
                at + (step + 0.5) * STEP,
                0.022,
                pan,
                kind=1,
            )
    if index % 2 == 0:
        yield Hit("hat", index % 17, at + 15 * STEP, 0.02, 0.52, kind=2)
    for step in RIMS[index % 2]:
        yield Hit("rim", (index + step) % 7, at + step * STEP, 0.075, 0.18)
    yield Hit("surdo", index % 3, at, 0.11, -0.12)
    yield Hit("surdo", (index + 1) % 3, at + 8 * STEP, 0.075, -0.1)


def score(
    starts: tuple[float, ...], bars: tuple[Bar, ...] = PROGRESSION
) -> Iterator[Event]:
    rng = random.Random(RNG_SEED)
    for index, bar in enumerate(bars):
        at = index * BAR
        for step in STRUMS[index % 2]:
            pitches, _ = CHORDS[current_chord(bar, step)]
            yield from strum(pitches, at + step * STEP, 0.062)
        root = CHORDS[bar[0]][1]
        following = CHORDS[bars[(index + 1) % len(bars)][0]][1]
        line = (
            (root, 0, 0.19),
            (root + 7, 7, 0.13),
            (root + 12, 12, 0.11),
            (following - 1, 15, 0.065),
        )
        for i, (pitch, step, gain) in enumerate(line):
            yield Note(
                "bass",
                pitch,
                at + step * STEP + 0.009,
                0.9 * gain,
                -0.04,
                variation=index * 4 + i,
                bass_send=0.24,
            )
        yield from rhythm(index, at)
        if index >= 2:
            transpose = 2 if 22 <= index < 26 else 0
            for pitch, step in KEYS:
                if rng.random() > 0.32:
                    yield Note("keys", pitch + transpose, at + step * STEP, 0.035, 0.18)
    for index, boundary in enumerate(starts[1:]):
        yield Hit(
            "brush", index, boundary - TRANSITION, 0.045, -0.4 if index % 2 else 0.4
        )
        for glint in range(5):
            yield Hit(
                "hat",
                (index * 5 + glint) % 29,
                boundary - 0.31 + glint * 0.055,
                0.036,
                -0.65 + glint * 0.325,
                kind=1,
            )
