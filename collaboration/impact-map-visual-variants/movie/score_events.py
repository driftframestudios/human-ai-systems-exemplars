"""Events in mix order. Each onset is in seconds from the start of the film."""

from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True, slots=True)
class Note:
    voice: Literal["guitar", "bass", "keys", "glass"]
    pitch: int
    at: float
    gain: float
    pan: float
    variation: int = 0
    bass_send: float = 0.0


@dataclass(frozen=True, slots=True)
class Hit:
    voice: Literal["shaker", "rim", "surdo", "brush", "hat"]
    variation: int
    at: float
    gain: float
    pan: float
    kind: int = 0


Event = Note | Hit
Bar = tuple[str, str | None]


def current_chord(bar: Bar, sixteenth_step: int) -> str:
    """Select the second chord at the midpoint of a split bar.

    >>> [current_chord(("C69", "G13sus"), step) for step in (7, 8)]
    ['C69', 'G13sus']
    """
    first, second = bar
    return second if second is not None and sixteenth_step >= 8 else first


def strum(pitches: tuple[int, ...], at: float, gain: float):
    # Stagger attacks by 4.5 ms and spread adjacent strings across the stereo field.
    for index, pitch in enumerate(pitches):
        yield Note("guitar", pitch, at + index * 0.0045, gain, -0.2 + index * 0.035)
