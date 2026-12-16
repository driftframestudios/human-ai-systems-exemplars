"""Frame the same live rack interactions for the widescreen and phone edits."""
import argparse
import json
import math
from pathlib import Path
import subprocess

from reel_video import ROOT, SIZES, staged_video


def camera_box(scene, center_x, frame, portrait, image_size):
    """Interpolate in 1440-wide layout coordinates and return source pixel edges."""
    if scene == "dials":
        opening = (center_x-322, 84, 644) if portrait else (17, 65, 1406)
        landing = (center_x-288, 178, 576) if portrait else (center_x-366, 307, 732)
        arrival = 27
    elif scene == "sprints":
        opening = (center_x-286, 175, 572) if portrait else (243, 145, 1130)
        landing = (center_x-279, 183, 558) if portrait else (center_x-325, 362, 650)
        arrival = 18
    else:
        raise ValueError(f"Choose dials or sprints for the camera move, received {scene}")
    # Widescreen moves from the cassette shelf. Portrait holds the active control.
    t = min(1, frame / arrival)
    t = t*t*(3-2*t)
    x, y, width = [a + (b-a)*t for a, b in zip(opening, landing)]
    out_width, out_height = SIZES["portrait" if portrait else "desktop"]
    scale = image_size[0]/1440
    box = tuple(edge*scale for edge in (x, y, x+width, y+width*out_height/out_width))
    left, top, right, bottom = box
    if (frame < 0 or not all(map(math.isfinite, box)) or not
            (0 <= left < right <= image_size[0] and 0 <= top < bottom <= image_size[1])):
        raise ValueError(f"{scene} frame {frame} crop {box} must fit {image_size}")
    return box


def render(frames, scene, count, center_x, portrait):
    from PIL import Image

    size = SIZES["portrait" if portrait else "desktop"]
    suffix = "-portrait" if portrait else ""
    filename = ROOT/"clips"/f"studio-coordination-{scene}{suffix}.mp4"
    with staged_video(filename, count/30) as stage, subprocess.Popen([
            "ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgb24",
            "-video_size", f"{size[0]}x{size[1]}", "-framerate", "30", "-i", "pipe:0", "-an",
            "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(stage)], stdin=subprocess.PIPE) as encoder:
        for i in range(count):
            with Image.open(frames/f"{scene}-{i:03d}.jpg") as image:
                box = camera_box(scene, center_x, i, portrait, image.size)
                encoder.stdin.write(image.convert("RGB").resize(size, Image.Resampling.LANCZOS, box=box).tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError(f"Encoding failed for {filename}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frames", type=Path)
    frames = parser.parse_args().frames
    boxes = json.loads((frames/"boxes.json").read_text())
    for scene, target, count in [("dials", boxes["dials"], 66), ("sprints", boxes["keys"], 48)]:
        center_x = target["x"] + target["width"]/2
        for portrait in (False, True):
            render(frames, scene, count, center_x, portrait)


if __name__ == "__main__":
    main()
