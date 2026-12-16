#!/usr/bin/env python3
"""Compose the working edit timeline with one reference still per scene."""
import argparse
import json
from pathlib import Path
import textwrap

from PIL import Image, ImageDraw, ImageFont, ImageOps


def clock(seconds):
    minutes, remainder = divmod(seconds, 60)
    return f"{minutes}:{remainder:02d}"


def add_text(draw, xy, value, size, color):
    draw.text(xy, value, font=ImageFont.load_default(size), fill=color)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("timeline", type=Path)
    parser.add_argument("references", type=Path, help="Folder of numbered 01.png, 02.png, … stills")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    timeline = json.loads(args.timeline.read_text())
    scenes = timeline["scenes"]
    previous_end = 0
    for scene in scenes:
        if scene["inSeconds"] != previous_end or scene["outSeconds"] <= previous_end:
            raise ValueError(f"Scene {scene['id']} is outside the contiguous edit.")
        previous_end = scene["outSeconds"]

    duration = timeline["workingCutSeconds"]
    drop = timeline["dropSeconds"]
    if previous_end != duration or not 0 <= drop < duration:
        raise ValueError("Check workingCutSeconds and dropSeconds against the planned scenes.")

    columns, width, height, gap = 3, 412, 286, 18
    rows = (len(scenes) + columns - 1) // columns
    canvas = Image.new("RGB", (2 * gap + columns * width + (columns - 1) * gap, 118 + rows * (height + gap)), "#101827")
    draw = ImageDraw.Draw(canvas)
    add_text(draw, (gap, 14), "Super Reel", 38, "#f4efe3")
    add_text(draw, (gap + 2, 67), f"{duration:g}-second working cut   /   Reference stills for planned shots", 21, "#9be4d6")

    for index, scene in enumerate(scenes):
        col, row = index % columns, index // columns
        left, top = gap + col * (width + gap), 112 + row * (height + gap)
        marked = scene["inSeconds"] <= drop < scene["outSeconds"]
        accent = "#f4dc86" if marked else "#9be4d6"
        draw.rounded_rectangle((left, top, left + width, top + height), radius=12, fill="#1b2840")
        heading = clock(scene["inSeconds"]) + " to " + clock(scene["outSeconds"])
        add_text(draw, (left + 14, top + 10), heading, 17, accent)
        if marked:
            add_text(draw, (left + 245, top + 10), "DRUMS RETURN", 15, accent)
        ref = args.references / (scene["id"] + ".png")
        with Image.open(ref) as original:
            still = ImageOps.contain(original.convert("RGB"), (width - 28, 158))
        pic_x, pic_y = left + 14, top + 38
        draw.rectangle((pic_x, pic_y, pic_x + width - 29, pic_y + 157), fill="#111a2a")
        canvas.paste(still, (pic_x + (width - 28 - still.width) // 2, pic_y + (158 - still.height) // 2))
        add_text(draw, (left + 14, top + 206), scene["name"], 23, "#f4efe3")
        note = textwrap.fill(scene["action"], width=51)
        add_text(draw, (left + 14, top + 239), note, 14, "#c9d4e4")

    args.output.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(args.output, quality=90, method=6)


if __name__ == "__main__":
    main()
