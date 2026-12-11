"""Conform the Super Reel shot list and mux its separate score. Needs FFmpeg."""
import argparse
import json
import math
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 30


def probe(path, selector):
    result = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", selector,
        "-show_entries", "stream=duration,width,height", "-of", "json", str(path)], text=True)
    return json.loads(result)["streams"][0]


def sec(frame):
    return f"{frame/FPS:.9f}"


def render(manifest, output):
    shots = json.loads(manifest.read_text())["shots"]
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        work = Path(temp)
        frames = 0
        files = []
        for index, shot in enumerate(shots):
            end = round(shot["end"] * FPS)
            count = end - frames
            if count < 1 or not math.isclose(end/FPS, shot["end"], abs_tol=.00001):
                raise ValueError(f"Invalid cut point in {shot}")
            source = ROOT / "clips" / (shot["clip"] + ".mp4")
            info = probe(source, "v:0")
            entry, exit_time = shot["source"]
            if not (0 <= entry < exit_time <= float(info["duration"])+.002):
                raise ValueError(f"Source range outside {source.name}: {entry}–{exit_time}")
            duration = count / FPS
            filters = [f"trim=start={entry}:end={exit_time}",
                       f"setpts=(PTS-STARTPTS)*{duration/(exit_time-entry):.12f}"]
            if "crop" in shot:
                w, h, x, y = shot["crop"]
                if x+w > info["width"] or y+h > info["height"]:
                    raise ValueError(f"Crop exceeds frame of {source.name}")
                filters.append(f"crop={w}:{h}:{x}:{y}")
            filters.extend(["scale=1920:1080:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos:out_color_matrix=bt709",
                "pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x101822", "setsar=1", "fps=30",
                # Compensate for at most a source-frame interval at a fractional cut.
                "tpad=stop_mode=clone:stop_duration=0.15", "format=yuv420p"])
            segment = work / f"{index:02}.mp4"
            subprocess.run(["ffmpeg","-v","error","-y","-i",str(source),"-an","-vf",",".join(filters),
                "-frames:v",str(count),"-c:v","libx264","-preset","fast","-crf","17",
                "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
                "-video_track_timescale","30000",str(segment)],check=True)
            actual = float(probe(segment, "v:0")["duration"])
            if abs(actual-duration) > .002:
                raise ValueError(f"{source.name} rendered {actual}s for a {duration}s edit")
            files.append("file '"+segment.name+"'")
            frames=end
        score = ROOT / "exports" / "super-reel-score.flac"
        if abs(float(probe(score,"a:0")["duration"])-frames/FPS) > .001:
            raise ValueError("Edit duration and score duration differ")
        playlist = work / "shots.txt"
        playlist.write_text("\n".join(files)+"\n")
        staged = output.with_name(output.stem + ".partial.mp4")
        subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","1","-i",str(playlist),
            "-i",str(score),"-map","0:v:0","-map","1:a:0","-c:v","copy","-af","volume=-2dB",
            "-c:a","aac","-b:a","256k",
            "-movflags","+faststart","-metadata","title=Super Reel","-metadata","artist=Driftframe Studios",
            str(staged)],check=True)
        staged.replace(output)


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--edit",type=Path,default=ROOT/"edit"/"long-cut.json")
    parser.add_argument("--out",type=Path,default=ROOT/"exports"/"super-reel-long.mp4")
    args=parser.parse_args()
    render(args.edit,args.out)
