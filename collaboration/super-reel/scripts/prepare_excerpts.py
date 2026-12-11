"""Prepare existing source movies for the cut. Filenames match edit/long-cut.json."""
import argparse
import hashlib
import shutil
import subprocess
from pathlib import Path

CLIPS = Path(__file__).resolve().parents[1] / "clips"
BUMPERS = (
    "soft-color-blocking-actor-board-adding-one.mp4",
    "ledger-actor-context-board-removing-one.mp4",
    "structured-ledger-shared-context-adding-one.mp4",
)
PLAYER_SHA = "2779052c3ae4db7b2b66739e50d58957784c56f16682acd95cfc1ac476e79d71"


def excerpt(source, name, start, duration, crop):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-i", str(source),
        "-t", str(duration), "-vf", crop, "-an", "-c:v", "libx264", "-preset", "fast",
        "-crf", "16", "-movflags", "+faststart", str(CLIPS/name)], check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("bumpers", "player", "plate", "cube_orientation"):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    CLIPS.mkdir(exist_ok=True)
    if hashlib.sha256(args.player.read_bytes()).hexdigest() != PLAYER_SHA:
        raise ValueError("Choose Your Player requires the approved v0.1.0 master.")
    shutil.copyfile(args.player, CLIPS/"choose-your-player.mp4")
    for filename in BUMPERS:
        shutil.copyfile(args.bumpers/filename, CLIPS/filename)
    excerpt(args.plate, "systems-plate-orbit.mp4", 8.55, 3.55,
        "crop=2496:1404:925:405,scale=1920:1080")
    excerpt(args.cube_orientation, "adjustable-slice.mp4", 5.3, 5,
        "crop=1440:810:0:0")
