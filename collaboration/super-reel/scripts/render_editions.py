"""Plan the selected composition before encoding any shots."""
import argparse
from dataclasses import dataclass
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import tempfile

from reel_video import Crop, FPS, ROOT, SIZES, check_video, encode, probe, sha256


@dataclass(frozen=True)
class Segment:
    source: Path
    digest: str
    graph: str
    frames: int
    keep: int
    size: tuple[int, int]


def frame_graph(shot, layout, info, width, height, duration, *, long_cut=False):
    interval = shot.get("source")
    if not isinstance(interval, list) or len(interval) != 2:
        raise ValueError("source needs a start and end in seconds")
    a, b = interval
    if (any(type(v) not in (int, float) or not math.isfinite(v) for v in interval)
            or not 0 <= a < b <= float(info["duration"]) + (.002 if long_cut else .003)):
        raise ValueError(f"source {interval} must fit the {info['duration']} s clip")
    graph = f"[0:v]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{duration/(b-a):.12f}"
    background = layout.get("background", "0x101822")
    if not isinstance(background, str) or not re.fullmatch(r"0x[0-9a-fA-F]{6}", background):
        raise ValueError("background needs an RGB color like 0x101822")

    def fit(h):
        scale = (f"scale={width}:{h}:force_original_aspect_ratio=decrease:force_divisible_by=2:"
                 "flags=lanczos:out_color_matrix=bt709")
        pad = f"pad={width}:{h}:(ow-iw)/2:(oh-ih)/2:color={background}"
        # Preserve the original long cut's filter order and fractional-frame padding.
        if long_cut:
            return f"{scale},{pad},setsar=1,fps={FPS}"
        return f"{scale},setsar=1,{pad}"

    def crop(box):
        if not isinstance(box, list) or len(box) != 4:
            raise ValueError("crop needs width, height, x and y in source pixels")
        return Crop(*box).filter(info) + ","

    if not long_cut:
        graph += f",fps={FPS}"
    if "panels" in layout:
        panels = layout["panels"]
        heights = layout.get("heights", [height//2, height-height//2])
        if not isinstance(panels, list) or len(panels) != 2:
            raise ValueError("panels must be a pair of crops")
        if (not isinstance(heights, list) or len(heights) != 2
                or any(type(h) is not int or h <= 0 for h in heights) or sum(heights) != height):
            raise ValueError(f"heights needs two positive pixel heights totaling {height}")
        # yuv420p rounds each odd panel down. Align the seam, then allocate the remaining rows.
        seam = max(2, heights[0] - heights[0] % 2)
        heights = (seam, height - seam)
        graph += ",split=2[a][b];"
        for tag, box, h in zip("ab", panels, heights, strict=True):
            graph += f"[{tag}]" + crop(box) + fit(h) + f"[{tag}1];"
        graph += "[a1][b1]vstack=inputs=2"
    else:
        if "heights" in layout:
            raise ValueError("heights requires panels")
        graph += "," + (crop(layout["crop"]) if "crop" in layout else "") + fit(height)
    pad = .15 if long_cut else .16
    return graph + f",tpad=stop_mode=clone:stop_duration={pad},format=yuv420p[out]"


def frame(seconds, field) -> int:
    if (type(seconds) not in (int, float) or not math.isfinite(seconds)
            or not math.isfinite(seconds * FPS) or abs(round(seconds*FPS)/FPS-seconds) > 1e-6):
        raise ValueError(f"{field} must fall on a {FPS} fps frame boundary")
    return round(seconds * FPS)


def filename(name) -> str:
    if not isinstance(name, str) or not name or Path(name).name != name:
        raise ValueError("choose a local clip or score filename")
    return name


def plan(edit, framing, format_name, *, approved=False, long_cut=False):
    if not isinstance(edit, dict) or edit.get("fps") != FPS:
        raise ValueError(f"edit fps must be {FPS}")
    if not isinstance(edit.get("shots"), list) or not edit["shots"]:
        raise ValueError("shots needs a nonempty sequence")
    inventory = json.loads((ROOT/"edit"/"render-inputs.json").read_text())["inputs"] if approved else {}
    inputs = {}

    def inspect(path, stream):
        if path not in inputs:
            info = probe(path, stream)
            digest = sha256(path)
            if approved and inventory.get(path.relative_to(ROOT).as_posix(), {}).get("sha256") != digest:
                raise ValueError(f"Restore {path.name} from the inventory or preview the replacement take")
            inputs[path] = info, digest
        return inputs[path]

    start = 0
    segments = []
    for index, shot in enumerate(edit["shots"], 1):
        if not isinstance(shot, dict):
            raise ValueError(f"Shot {index} must be an object")
        key = shot.get("clip")
        try:
            layout = framing.get(filename(key), {}).get(format_name, {})
            if not isinstance(layout, dict):
                raise ValueError("framing must be an object")
            if format_name == "desktop" and "crop" in shot:
                layout = {**layout, "crop": shot["crop"]}
            if format_name == "portrait" and "portrait" in shot:
                override = shot["portrait"]
                if not isinstance(override, dict):
                    raise ValueError("portrait must be an object")
                if "crop" in override:
                    layout = {k: v for k, v in layout.items() if k not in ("panels", "heights")}
                layout = {**layout, **override}
            path = ROOT/"clips"/(filename(layout.get("clip", key)) + ".mp4")
            stop = frame(shot.get("end"), "end")
            if stop <= start:
                raise ValueError("end must advance the edit")
            whole = stop
            if "cutOpeningFrom" in shot:
                whole = frame(shot["cutOpeningFrom"], "cutOpeningFrom")
                if whole <= stop:
                    raise ValueError("cutOpeningFrom must end after the excerpt")
            info, digest = inspect(path, "v:0")
            graph = frame_graph(shot, layout, info, *SIZES[format_name], (whole-start)/FPS, long_cut=long_cut)
        except (ValueError, TypeError, AttributeError, OverflowError) as exc:
            raise ValueError(f"Shot {index} ({key}) in {format_name}: {exc}") from exc
        segments.append(Segment(path, digest, graph, whole-start, stop-start, SIZES[format_name]))
        start = stop
    score = ROOT/"exports"/filename("super-reel-score.flac" if long_cut else edit.get("score"))
    if abs(float(inspect(score, "a:0")[0]["duration"]) - start/FPS) > .001:
        raise ValueError(f"{score.name} must match the {start/FPS:g} s cut")
    return segments, score, start/FPS


def cached(cache, source, identity, frames, size, options):
    key = hashlib.sha256(repr((identity, frames, options)).encode()).hexdigest()
    target = cache / f"{key}.mp4"
    if target.is_file():
        try:
            check_video(target, frames/FPS, size=size)
            subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(target),
                            "-map", "0:v:0", "-f", "null", "-"], check=True)
            return target
        except (ValueError, subprocess.CalledProcessError):
            pass  # Regenerate a damaged segment from its checked source.
    encode(target, "-i", source, *options, seconds=frames/FPS, size=size)
    return target


def conform(segment: Segment, cache: Path, *, long_cut=False) -> Path:
    threads = () if long_cut else ("-threads", "3")
    options = ("-filter_complex", segment.graph, "-map", "[out]", "-an", "-frames:v", segment.frames,
               "-c:v", "libx264", *threads, "-preset", "fast", "-crf", 17, "-colorspace", "bt709",
               "-color_primaries", "bt709", "-color_trc", "bt709", "-video_track_timescale", 30000)
    whole = cached(cache, segment.source, segment.digest, segment.frames, segment.size, options)
    if segment.keep == segment.frames:
        return whole
    return cached(cache, whole, whole.stem, segment.keep, segment.size, ("-frames:v", segment.keep, "-c:v", "copy", "-an"))


def render_edit(manifest, dest, format_name, cache, *, approved=False, long_cut=False):
    edit = json.loads(manifest.read_text())
    framing = {} if long_cut else json.loads((ROOT/"edit"/"framing.json").read_text())
    segments, score, seconds = plan(edit, framing, format_name, approved=approved, long_cut=long_cut)
    title = "Super Reel" if long_cut else edit.get("title")
    if not isinstance(title, str) or not title.strip():
        raise ValueError("Provide a title for the movie")
    cache.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=cache, mode="w", suffix=".txt") as playlist:
        for segment in segments:
            clip = conform(segment, cache, long_cut=long_cut)
            playlist.write(f"file '{clip.name}'\n")
        playlist.flush()
        encode(dest, "-f", "concat", "-safe", 1, "-i", playlist.name, "-i", score,
               "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-af", "volume=-2dB",
               "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart",
               "-metadata", f"title={title}", "-metadata", "artist=Driftframe Studios",
               seconds=seconds, audio=True, size=SIZES[format_name])
    print(dest)


def render(edition, format_name, cache, *, approved=False):
    render_edit(ROOT/"edit"/f"{edition}.json", ROOT/"exports"/f"super-reel-{edition}-{format_name}.mp4",
                format_name, cache, approved=approved)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("edition", choices=["social", "encore"])
    parser.add_argument("format", choices=SIZES)
    parser.add_argument("--cache", type=Path)
    parser.add_argument("--approved", action="store_true", help="Verify selected clips and score against the input inventory.")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temp:
        render(args.edition, args.format, args.cache or Path(temp), approved=args.approved)
