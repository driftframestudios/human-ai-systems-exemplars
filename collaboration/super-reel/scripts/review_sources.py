#!/usr/bin/env python3
"""Build a still contact sheet and a JSON inventory from the supplied reel sources."""
import argparse
import io
import json
from pathlib import Path
import subprocess

from PIL import Image, ImageDraw, ImageFont


def run(*args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout


def inspect(path):
    data = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)))
    video = next((stream for stream in data["streams"] if stream["codec_type"] == "video"), None)
    if path.suffix.lower() == ".mp4" and video is None:
        raise ValueError(f"{path.name} needs a video stream for the contact sheet")
    return {
        "name": path.name,
        "seconds": round(float(data["format"]["duration"]), 3),
        "dimensions": [video["width"], video["height"]] if video else None,
        "frameRate": video["avg_frame_rate"] if video else None,
        "audio": any(stream["codec_type"] == "audio" for stream in data["streams"]),
    }


def frame(path, fraction, seconds):
    return Image.open(io.BytesIO(run(
        "ffmpeg", "-loglevel", "error", "-ss", f"{seconds * fraction:.3f}", "-i", str(path),
        "-frames:v", "1", "-vf", "scale=440:250:force_original_aspect_ratio=decrease",
        "-f", "image2pipe", "-vcodec", "png", "-"
    ))).convert("RGB")


def label(draw, position, text, size, color):
    draw.text(position, text, fill=color, font=ImageFont.load_default(size))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    sources = [(p, inspect(p)) for p in sorted(args.source.glob("*.mp4"))]
    audio = [inspect(p) for p in sorted((args.source / "audio_direction").glob("*.wav"))]
    (args.output / "source-inventory.json").write_text(json.dumps(
        {"video": [metadata for _, metadata in sources], "audio": audio}, indent=2
    ) + "\n")
    # Compare identical points in each clip so the choreography is visible.
    canvas = Image.new("RGB", (1440, 82 + 295 * len(sources)), "#101827")
    draw = ImageDraw.Draw(canvas)
    label(draw, (32, 22), "Super Reel  /  Supplied motion studies", 28, "#f0eee4")
    for i, (path, info) in enumerate(sources):
        top = 74 + 295 * i
        label(draw, (32, top), f"{path.stem.replace('-', ' ')}  ·  {info['seconds']:.2f}s", 19, "#92e4d7")
        for j, fraction in enumerate((0.16, 0.50, 0.84)):
            x, y = 32 + 464 * j, top + 35
            thumb = frame(path, fraction, info["seconds"])
            draw.rectangle((x, y, x + 439, y + 227), fill="#18253a")
            thumb.thumbnail((440, 228))
            canvas.paste(thumb, (x + (440 - thumb.width) // 2, y + (228 - thumb.height) // 2))
            label(draw, (x, y + 234), f"{info['seconds'] * fraction:.2f}s", 14, "#becbdc")
    canvas.save(args.output / "bumper-contact-sheet.webp", quality=88, method=6)


if __name__ == "__main__":
    main()
