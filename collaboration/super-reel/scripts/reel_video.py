"""Checked source pixels and video output for the Super Reel commands."""
from contextlib import contextmanager
from dataclasses import dataclass
import hashlib
import json
import math
from pathlib import Path
import subprocess
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
SIZES = {"portrait": (1080, 1350), "desktop": (1920, 1080)}


def sha256(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def probe(path: Path, selector: str = "v:0") -> dict:
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", selector,
         "-show_entries", "stream=duration,width,height,channels,sample_rate", "-of", "json", str(path)],
        capture_output=True, text=True,
    )
    try:
        stream = json.loads(result.stdout)["streams"][0]
        duration = float(stream["duration"])
        if result.returncode or not math.isfinite(duration) or duration <= 0:
            raise ValueError
        if selector.startswith("v") and min(stream["width"], stream["height"]) <= 0:
            raise ValueError
    except (KeyError, IndexError, ValueError, TypeError) as exc:
        raise ValueError(f"{path.name} needs a readable {selector} stream and duration") from exc
    return stream


@dataclass(frozen=True)
class Crop:
    """Source pixels, in edit manifest order."""
    width: int
    height: int
    x: int
    y: int

    def filter(self, info: dict) -> str:
        if (any(type(v) is not int for v in (self.width, self.height, self.x, self.y))
                or min(self.x, self.y) < 0 or min(self.width, self.height) <= 0
                or self.width + self.x > info["width"] or self.height + self.y > info["height"]):
            raise ValueError(f"crop {self} must fit {info['width']} × {info['height']} source pixels")
        return f"crop={self.width}:{self.height}:{self.x}:{self.y}"


def check_video(path: Path, seconds=None, audio=False, *, size=None, tolerance=.002):
    info = probe(path)
    if size and (info["width"], info["height"]) != size:
        raise ValueError(f"{path.name} expected {size[0]} × {size[1]} pixels")
    if seconds is not None and abs(float(info["duration"]) - seconds) > tolerance:
        raise ValueError(f"{path.name} expected {seconds:g} s of video")
    if audio and abs(float(probe(path, "a:0")["duration"]) - seconds) > 1/FPS:
        raise ValueError(f"{path.name} needs a score matching the picture duration")


@contextmanager
def staged_file(target: Path):
    """Replace the file after the caller closes and validates the staged output."""
    target.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=target.parent, suffix=target.suffix, delete=False) as tmp:
        stage = Path(tmp.name)
    try:
        yield stage
        stage.replace(target)
    except BaseException as error:
        try:
            stage.unlink(missing_ok=True)
        except OSError as cleanup:
            error.add_note(f"Temporary file remains at {stage}: {cleanup}")
        raise


@contextmanager
def staged_video(target: Path, seconds=None, *, audio=False, size=None, tolerance=.002):
    with staged_file(target) as stage:
        yield stage
        check_video(stage, seconds, audio, size=size, tolerance=tolerance)


def encode(target, *args, seconds=None, audio=False, size=None, tolerance=.002):
    with staged_video(target, seconds, audio=audio, size=size, tolerance=tolerance) as stage:
        subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args), str(stage)], check=True)
