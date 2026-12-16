"""Inspect the Super Reel in mixing order. Cue times are seconds within each score."""
import math
from collections.abc import Iterator
from dataclasses import dataclass
from typing import Literal

BEAT = 0.5
BAR = 4 * BEAT
BARS = 56
MASTER_SECONDS = int(BARS * BAR)
REVEAL = 44
RETURN = 8
FINAL_CHORD = 46
TAIL_SECONDS = 48

# A phrase pairs each beat offset with a MIDI note. MIDI 66 is F-sharp above middle C.
Phrase = tuple[tuple[float, int], ...]
MELODIES = (
    ((0, 66), (.75, 70), (1.5, 73), (2.75, 68)),
    ((.5, 70), (1.25, 73), (2.5, 75), (3.25, 73)),
    ((0, 78), (1.5, 73), (2.25, 70), (3, 68)),
    ((.5, 66), (1.75, 63), (3, 68)),
)


@dataclass(frozen=True)
class Note:
    voice: Literal["bass", "pluck", "muted", "open", "pad", "pulsing pad"]
    pitch: int
    duration: float
    detune: int = 0


@dataclass(frozen=True)
class Cue:
    at: float
    sound: Note | Literal["kick", "rim", "clap", "open hat", "closed hat"]
    level: float
    pan: float = 0


def section(bar: int) -> Literal["breath", "closing", "chorus", "verse"]:
    if 20 <= bar < 22:
        return "breath"
    if bar >= BARS - 2:
        return "closing"
    return "chorus" if 22 <= bar < 52 else "verse"


def groove(bar: int, root: int, chord: tuple[int, ...], chorus: bool) -> Iterator[Cue]:
    base = bar * BAR
    drums = .92 if chorus else (.74 if bar > 3 else .52)
    for beat in range(4):
        at = base + BEAT * beat
        yield Cue(at, "kick", drums)
        if beat in (1, 3):
            yield Cue(at, "rim", .63 if chorus else .46, -.09)
    for step in range(8):
        hat = "open hat" if step == 7 and bar % 4 == 3 else "closed hat"
        yield Cue(base + step * BEAT / 2, hat, (.092 if step % 2 else .060) * drums, .27)
    for beat, interval, length in ((0, 0, .43), (1.5, 12, .18), (2, 0, .39), (3.5, 7, .21)):
        yield Cue(base + beat * BEAT + .014, Note("bass", root + interval, length), .53 if chorus else .43)
    for step, degree in enumerate((1, 2, 0, 3, 1, 2, 3, 0)):
        if step % 2 or chorus:
            pitch = chord[degree] + (12 if step % 2 else 0)
            guitar = Note("open" if chorus else "muted", pitch, .40)
            at = base + step * BEAT / 2 + .012
            yield Cue(at, guitar, .23 if step % 2 else .13, -.46)
            yield Cue(at + .015, guitar, .12, .54)
            yield Cue(at + .155, guitar, .042, .72)


def phrase(bar: int, melody: Phrase | None = None) -> Iterator[Cue]:
    """Change the lead for this bar while preserving its rhythmic backing."""
    if bar not in range(BARS):
        raise ValueError(f"Choose a bar from 0 through {BARS - 1}")
    base = BAR * bar
    part = section(bar)
    minor = (bar // 2) % 2 == 1 and part != "closing"
    chord = (54, 58, 61, 63 if minor else 65)
    for index, pitch in enumerate(chord):
        for side in (-1, 1):
            pad = Note("pad", pitch + (12 if index == 0 and minor else 0), BAR + .13, side)
            yield Cue(base, pad, .047 if part in ("breath", "closing") else .037,
                      side * (.32 + .14 * index))
    if part == "closing":
        if bar == BARS - 2:
            for beat, pitch in ((0, 73), (.75, 70), (2, 66)):
                yield Cue(base + beat * BEAT, Note("pluck", pitch, 1.5), .23)
            yield Cue(base, Note("bass", 42, 1.9), .49)
        else:
            yield Cue(base, Note("bass", 42, 1.9), .31)
            yield Cue(base + .03, Note("open", 61, 1.7), .16, .2)
        return
    if part == "breath":
        if bar == 20:
            for beat, pitch in ((0, 70), (1, 73), (1.75, 78)):
                yield Cue(base + beat * BEAT, Note("pluck", pitch, .6), .15, .12)
        return

    chorus = part == "chorus"
    yield from groove(bar, 39 if minor else 42, chord, chorus)
    if melody is None:
        melody = MELODIES[bar % len(MELODIES)]
    for beat, pitch in melody:
        at = base + beat * BEAT + (.008 if beat % 1 else 0)
        pop = Note("pluck", pitch, .72)
        yield Cue(at, pop, .28 if chorus else .24, .06)
        yield Cue(at + .19, pop, .060, -.51)
        yield Cue(at + .32, pop, .033, .62)
    if chorus and bar % 4 in (2, 3):
        answer = (73, 75, 78, 82) if bar % 4 == 2 else (80, 78, 75, 73)
        for j, pitch in enumerate(answer):
            yield Cue(base + j * BEAT / 2 + 1, Note("pluck", pitch, .45), .13, (-1)**j * .36)
    if base in (REVEAL, REVEAL + BAR):
        for j, pitch in enumerate((66, 70, 73, 77, 78, 82)):
            yield Cue(base + j * BEAT / 4, Note("pluck", pitch, .55), .18 + j * .006, (j - 2.5) * .19)


def encore_cues() -> Iterator[Cue]:
    """The tail starts at the end of the long cut. Its clock begins at zero."""
    for at, pitch in ((.85, 78), (2.2, 73), (3.5, 80), (6.55, 82)):
        bell = Note("pluck", pitch, 1)
        yield Cue(at, bell, .145, .1)
        yield Cue(at + .27, bell, .04, -.65)
    for pitch in (54, 61, 65, 70):
        for side in (-1, 1):
            yield Cue(5.8, Note("pad", pitch, 2.25, side), .032, side * .65)
    for bar in range(round((FINAL_CHORD - RETURN) / BAR)):
        yield from dance_bar(bar)
    for j, pitch in enumerate((54, 61, 66, 70, 73, 80)):
        yield Cue(FINAL_CHORD + .037 * j, Note("pad", pitch, 1.9, 1 if j % 2 else -1), .086, (j - 2.5) / 4)
    yield Cue(FINAL_CHORD, Note("bass", 42, 1.75), .51)


def dance_bar(bar: int) -> Iterator[Cue]:
    at = RETURN + bar * BAR
    minor = bar % 4 in (2, 3)
    root = 39 if minor else 42
    notes = (63, 70, 73, 78) if minor else (66, 70, 73, 77)
    for beat in range(4):
        yield Cue(at + beat * BEAT, "kick", .91)
        if beat in (1, 3):
            yield Cue(at + beat * BEAT + .008, "clap", .58, .06)
            yield Cue(at + beat * BEAT + .033, "clap", .14, -.43)
    for step in range(16):
        if step % 4 == 0 or (step % 2 and (step + bar) % 3):
            continue
        opened = step % 4 == 2
        yield Cue(at + step * BEAT / 4, "open hat" if opened else "closed hat",
                  .087 if opened else .035, (-1)**(step // 2) * .45)
    if bar % 4 == 3:
        yield Cue(at + 1.875, "clap", .26, -.2)
    for beat, interval in ((.5, 0), (1.375, 12), (1.75, 0), (2.5, 0), (3.25, 7), (3.75, 12)):
        yield Cue(at + beat * BEAT, Note("bass", root + interval, .23), .66)
    for j, pitch in enumerate(notes):
        for side in (-1, 1):
            yield Cue(at, Note("pulsing pad", pitch - 12 if j else pitch, BAR + .08, side), .053, side * .72)
    for i in range(16):
        degree = (0, 1, 2, 1, 3, 2, 1, 2)[i % 8]
        pitch = notes[degree] + (12 if (i // 4 + bar) % 4 == 3 else 0)
        arp = Note("pluck", pitch, .32)
        yield Cue(at + i * BEAT / 4, arp, .145 if i % 4 else .22, .50 * math.sin(i * .7))
        yield Cue(at + i * BEAT / 4 + .188, arp, .046, -.48 * math.sin(i * .7))
    if bar % 2 == 0:
        for i in (1, 3, 6):
            yield Cue(at + i * BEAT / 2, Note("open", notes[(bar + i) % 4], .36), .20, -.62)
