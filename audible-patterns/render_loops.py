"""Render When loops split in landscape and portrait."""

import argparse
from array import array
from pathlib import Path

import numpy as np

from duet_picture import FPS, FRAMES_PER_SLOT
from lesson import RATE
from loop_music import mix
from loop_picture import picture
from loops import plan
from render import Profile, write_movie


def render(directory: Path):
    steps = plan()
    audio = mix(steps)
    channels = [array("f", side.tobytes()) for side in audio.T]
    peaks = np.max(np.abs(audio.reshape(-1, RATE // FPS, 2)), axis=1)
    history = np.pad(peaks, ((19, 0), (0, 0)))
    for portrait, size, suffix in (
        (False, (1920, 1080), ""),
        (True, (1080, 1350), "-4x5"),
    ):
        profile = Profile(
            "When loops split", 9_000_000, 256_000, size=size, fps=FPS, sample_rate=RATE
        )
        write_movie(
            directory / f"when-loops-split{suffix}.mp4",
            profile,
            len(steps) * FRAMES_PER_SLOT,
            lambda frame, portrait=portrait: picture(
                steps, frame, portrait, history[frame : frame + 20]
            ),
            *channels,
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    render(parser.parse_args().directory)
