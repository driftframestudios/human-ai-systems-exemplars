"""Prepare existing source movies for the cut. Filenames match edit/long-cut.json."""
import argparse
import math
import shutil
from pathlib import Path

from reel_video import Crop, FPS, encode, probe, sha256, staged_video

CLIPS = Path(__file__).resolve().parents[1] / "clips"
BUMPERS = (
    "soft-color-blocking-actor-board-adding-one.mp4",
    "ledger-actor-context-board-removing-one.mp4",
    "structured-ledger-shared-context-adding-one.mp4",
)
PLAYER_SHA = "2779052c3ae4db7b2b66739e50d58957784c56f16682acd95cfc1ac476e79d71"


def excerpt(source, name, start, duration, crop, scale=""):
    info = probe(source)
    if not (math.isfinite(start) and math.isfinite(duration) and start >= 0 and duration > 0
            and start + duration <= float(info["duration"]) + .002):
        raise ValueError(f"{source.name} must contain the requested {start:g} s + {duration:g} s excerpt")
    filters = crop.filter(info) + scale
    encode(CLIPS/name, "-ss", start, "-i", source, "-t", duration, "-vf", filters,
           "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-movflags", "+faststart",
           seconds=duration, tolerance=1/FPS)


def copy_clip(source, destination):
    with staged_video(destination) as stage:
        shutil.copyfile(source, stage)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("bumpers", "player", "plate", "cube_orientation"):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    CLIPS.mkdir(exist_ok=True)
    if sha256(args.player) != PLAYER_SHA:
        raise ValueError("Choose Your Player requires the approved v0.1.0 master.")
    copy_clip(args.player, CLIPS/"choose-your-player.mp4")
    for filename in BUMPERS:
        copy_clip(args.bumpers/filename, CLIPS/filename)
    excerpt(args.plate, "systems-plate-orbit.mp4", 8.55, 3.55,
        Crop(2496, 1404, 925, 405), ",scale=1920:1080")
    excerpt(args.cube_orientation, "adjustable-slice.mp4", 5.3, 5,
        Crop(1440, 810, 0, 0))
