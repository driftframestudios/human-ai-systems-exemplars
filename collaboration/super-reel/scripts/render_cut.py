"""Conform the 1:52 Super Reel and mux its separate score."""
import argparse
from pathlib import Path
from tempfile import TemporaryDirectory

from reel_video import ROOT
from render_editions import render_edit


def render(manifest: Path, output: Path, *, approved=False):
    with TemporaryDirectory() as temp:
        render_edit(manifest, output, "desktop", Path(temp), approved=approved, long_cut=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--edit", type=Path, default=ROOT/"edit"/"long-cut.json")
    parser.add_argument("--out", type=Path, default=ROOT/"exports"/"super-reel-long.mp4")
    parser.add_argument("--approved", action="store_true", help="Verify selected clips and score against the input inventory.")
    args = parser.parse_args()
    render(args.edit, args.out, approved=args.approved)
