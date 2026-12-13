"""Render both formats of The late harmony."""

import argparse
from functools import partial
from pathlib import Path

from harmony import plan
from harmony_music import mix
from harmony_picture import picture
from render_pair import render_pair


def render(directory: Path):
    bars = plan()
    render_pair(
        directory,
        "The late harmony",
        "the-late-harmony",
        mix(bars),
        partial(picture, bars),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    render(parser.parse_args().directory)
