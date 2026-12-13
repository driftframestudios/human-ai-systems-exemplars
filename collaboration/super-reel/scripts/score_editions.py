"""Cut the Social arrangement and score the extra passage in Encore."""
import argparse
from pathlib import Path
import subprocess

import numpy as np

from reel_video import staged_file
from score import RATE, check_score, mix_cues, spectrum
from score_cues import MASTER_SECONDS, TAIL_SECONDS, encore_cues

ROOT = Path(__file__).resolve().parents[1]
# Keep the drum hit at 44 s inside a continuous passage.
SOCIAL_RANGES = ((0, 12), (36, 52), (110, 112))
FADE_SAMPLES = round(.004 * RATE)


def encore(reference):
    return mix_cues(encore_cues(), spectrum(reference), TAIL_SECONDS, tail=True)


def social(master: np.ndarray) -> np.ndarray:
    """Cross each jump with a short fade on either side, leaving the source intact."""
    if master.shape != (MASTER_SECONDS * RATE, 2):
        raise ValueError(f"Use the {MASTER_SECONDS} s stereo master at {RATE} Hz")
    parts = []
    for start, end in SOCIAL_RANGES:
        part = master[start * RATE:end * RATE].copy()
        if parts:
            parts[-1][-FADE_SAMPLES:] *= np.linspace(1, 0, FADE_SAMPLES)[:, None]
            part[:FADE_SAMPLES] *= np.linspace(0, 1, FADE_SAMPLES)[:, None]
        parts.append(part)
    return np.concatenate(parts)


def write(file, data):
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(RATE),
        "-ac", "2", "-i", "pipe:0", "-c:a", "flac", "-sample_fmt", "s32", str(file)
    ], input=data.astype("<f4", copy=False).tobytes(), check=True)
    check_score(file, len(data))


def main(reference):
    tail = encore(reference)
    peak = np.max(np.abs(tail))
    if not np.isfinite(peak) or peak <= 0:
        raise ValueError("Check the Encore peak before adjusting its gain")
    tail *= .87 / peak
    output = ROOT / "exports"
    source = output / "super-reel-score.flac"
    check_score(source, MASTER_SECONDS * RATE)
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(source), "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"
    ])
    master = np.frombuffer(raw, dtype="<f4").reshape(-1, 2)
    # Check both encodes before replacing either file. Each replacement is independent.
    encore_installed = False
    try:
        with staged_file(output / "score-social.flac") as short:
            with staged_file(output / "score-encore.flac") as extended:
                write(short, social(master))
                write(extended, np.concatenate((master, tail)))
            encore_installed = True
    except BaseException as exc:
        if encore_installed:
            exc.add_note("Encore was updated. Check the Social destination and rerun both editions.")
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pluck_reference", type=Path)
    main(parser.parse_args().pluck_reference)
