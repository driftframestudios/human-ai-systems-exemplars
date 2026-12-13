"""Write the stereo 120 BPM score. Requires Python 3, NumPy and FFmpeg."""
import argparse
import json
import math
import subprocess
import tempfile
import wave
from collections.abc import Iterable, Mapping
from functools import lru_cache
from pathlib import Path

import numpy as np

from reel_video import probe, staged_file
from score_cues import BAR, BEAT, BARS, MASTER_SECONDS, Cue, Note, Phrase, phrase, section

RATE = 48000
TAU = math.tau


def clock(duration):
    return np.arange(round(duration * RATE), dtype=np.float64) / RATE


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def release(t, seconds):
    return np.minimum(1, np.maximum(0, (len(t) / RATE - t) / seconds))


def spectrum(reference: Path) -> np.ndarray:
    """Measure the first 180 ms of a pluck against the C4 harmonic series."""
    name = Path(reference).name
    fundamental = hz(60)
    try:
        with wave.open(str(reference)) as source:
            if (source.getsampwidth(), source.getnchannels()) != (2, 1):
                raise ValueError(f"{name} needs a mono 16-bit PCM reference WAV")
            rate = source.getframerate()
            if rate / 2 < 8 * fundamental + 8 or rate > 192_000:
                raise ValueError(f"Resample {name} to 44.1 or 48 kHz for analysis through the eighth harmonic")
            size = round(.18 * rate)
            samples = source.readframes(size)
    except (OSError, EOFError, wave.Error) as exc:
        raise ValueError(f"Check that {name} is a readable PCM WAV file") from exc
    if len(samples) != size * 2:
        raise ValueError(f"Include at least 180 ms of the pluck in {name}")

    x = np.frombuffer(samples, dtype='<i2').astype(float)
    fft_size = max(32768, size)
    amplitudes = np.abs(np.fft.rfft(x * np.hanning(size), n=fft_size))
    freqs = np.fft.rfftfreq(fft_size, 1 / rate)
    levels = np.array([amplitudes[np.abs(freqs - fundamental * n) < 8].max()
                       for n in range(1, 9)])
    if levels[0] <= 0:
        raise ValueError(f"Start {name} with an audible C4 pluck")
    weights = np.sqrt(levels / levels[0]) * np.exp(-.15 * np.arange(len(levels)))
    if not np.isfinite(weights).all():
        raise ValueError(f"Check the harmonic levels in {name} and record a clear C4 pluck")
    return weights


def pluck(note, length, harmonics):
    t = clock(length)
    f = hz(note)
    phase = TAU*f*t + .12*np.sin(TAU*2.6*t)
    voice = sum(g*np.sin(k*phase)*np.exp(-(4+k*1.7)*t)
                for k, g in enumerate(harmonics, 1))
    return voice*(1-np.exp(-t*330))*release(t, .035)


def string(note, length, open_string=False):
    t = clock(length)
    f = hz(note)
    partials = range(1, 10)
    # Pick position, short mute, and a small double-tracked tuning difference.
    phase = TAU*f*t + .28*np.sin(TAU*.83*t)
    voice = sum(math.sin(k*.72)/k * np.sin(k*phase)
                * np.exp(-(2.5 if open_string else 8)*t-k*1.9*t) for k in partials)
    return voice*(1-np.exp(-240*t))*release(t,.028)


def pad(note, length, side):
    t = clock(length)
    pitch = hz(note) * (1 + side*.0014)
    phase = TAU*pitch*t + .16*np.sin(TAU*(.31+side*.02)*t)
    voice = np.sin(phase) + .20*np.sin(2*phase) + .09*np.sin(3*phase)
    return voice*np.minimum(1,t/.24)*release(t,.26)


def bass(note, length):
    t = clock(length)
    phase = TAU*hz(note)*t + .30*(1-np.exp(-t*36))
    return (np.sin(phase)+.20*np.sin(2*phase)+.11*np.sin(3*phase)*np.exp(-5*t)
            )*(1-np.exp(-180*t))*np.exp(-1.8*t)*release(t,.048)


def drums(rng, tail):
    """Draw the kit before the hats so the seeded noise stays in performance order."""
    if tail:
        t = clock(.38)
        kick = np.sin(TAU*(49*t + 2.7*(1-np.exp(-t*52))))*np.exp(-12*t)*(1-np.exp(-800*t))
        t = clock(.25)
        noise = rng.normal(size=t.size)
        clap = (.24*np.sin(TAU*187*t)*np.exp(-32*t) + .28*np.diff(noise, prepend=0) *
                (np.exp(-t*27) + .56*np.exp(-np.abs(t-.022)*190)
                 + .30*np.exp(-np.abs(t-.039)*170))) * release(t, .04)
        return {"kick": kick, "clap": clap}

    k = clock(.28)
    kick = (np.sin(TAU*(48*k + 3.7*(1-np.exp(-k*36))))*np.exp(-16*k)
            + .10*rng.normal(size=k.size)*np.exp(-220*k))*(1-np.exp(-650*k))*release(k,.03)
    t = clock(.2)
    noise = rng.normal(size=t.size)
    rim = (.28*np.sin(TAU*194*t)*np.exp(-32*t)+.22*np.sin(TAU*1780*t)*np.exp(-100*t)
           + .30*np.diff(noise,prepend=0)*np.exp(-30*t))*(1-np.exp(-400*t))*release(t,.02)
    return {"kick": kick, "rim": rim}


def hat(rng, opened, tail):
    if tail:
        t = clock(.19 if opened else .06)
        envelope = np.exp(-t * (28 if opened else 95))
    else:
        length = .12 if opened else .055
        t = clock(length)
        envelope = np.exp(-t * 6 / length)
    return np.diff(rng.normal(size=t.size), prepend=0) * envelope


def synthesize(note: Note, weights: np.ndarray) -> np.ndarray:
    pitch, length = note.pitch, note.duration
    match note.voice:
        case "pluck":
            return pluck(pitch, length, weights)
        case "open" | "muted":
            return string(pitch, length, note.voice == "open")
        case "bass":
            return bass(pitch, length)
        case "pad":
            return pad(pitch, length, note.detune)
        case "pulsing pad":
            line = pad(pitch, length, note.detune)
            # The pad recovers between kicks.
            phase = (np.arange(len(line)) / RATE) % BEAT
            return line * (.30 + .70 * (1 - np.exp(-phase * 12)))
    raise ValueError(f"Unknown instrument {note.voice}")


def mix_cues(cues: Iterable[Cue], weights: np.ndarray, duration: int, *, tail=False) -> np.ndarray:
    mix = np.zeros((duration * RATE, 2), np.float32)
    rng = np.random.default_rng(3481 if tail else 910)
    kit = drums(rng, tail)

    # An echo can reuse the preceding note. Each mix owns its reference and cache.
    @lru_cache(maxsize=1)
    def tone(note):
        return synthesize(note, weights)

    for cue in cues:
        if isinstance(cue.sound, Note):
            voice = tone(cue.sound)
        elif cue.sound in ("open hat", "closed hat"):
            voice = hat(rng, cue.sound == "open hat", tail)
        else:
            voice = kit[cue.sound]
        start = round(cue.at * RATE)
        if not 0 <= start < len(mix):
            raise ValueError(f"Cue at {cue.at} s is outside the {duration} s score")
        n = min(len(voice), len(mix) - start)
        angle = (cue.pan + 1) * math.pi / 4
        for channel, gain in enumerate((math.cos(angle), math.sin(angle))):
            mix[start:start+n, channel] += voice[:n] * (cue.level * gain)
    mix = np.tanh((1.23 if tail else 1.22) * mix)
    mix[-RATE:] *= np.linspace(1, 0, RATE)[:, None]
    return mix


def compose(reference: Path, melodies: Mapping[int, Phrase] | None = None) -> np.ndarray:
    """Override individual verse or chorus bars by zero-based index."""
    overrides = melodies or {}
    for bar in overrides:
        if bar not in range(BARS) or section(bar) not in ("verse", "chorus"):
            raise ValueError(f"Choose a verse or chorus bar for the melody at bar {bar}")
    cues = (cue for bar in range(BARS) for cue in phrase(bar, overrides.get(bar)))
    return mix_cues(cues, spectrum(reference), MASTER_SECONDS)


def check_score(path: Path, samples: int):
    stream = probe(path, "a:0")
    if (stream["channels"] != 2 or int(stream["sample_rate"]) != RATE
            or round(float(stream["duration"]) * RATE) != samples):
        raise ValueError(f"Use {samples / RATE:g} s of stereo audio at {RATE} Hz for {path.name}")


def measured_gain(carrier: Path) -> float:
    """A constant gain preserves the breath and the final cadence."""
    meter = subprocess.run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(carrier),
        "-af", "loudnorm=I=-12:TP=-1.3:LRA=9:print_format=json", "-f", "null", "-"
    ], capture_output=True, text=True, check=True).stderr
    try:
        stats, _ = json.JSONDecoder().raw_decode(meter[meter.rfind("{"):])
        loudness = float(stats["input_i"])
        peak = float(stats["input_tp"])
    except (KeyError, TypeError, ValueError) as exc:
        raise ValueError("Check the FFmpeg loudnorm measurements for the score") from exc
    if not (math.isfinite(loudness) and math.isfinite(peak)):
        raise ValueError("Check the score level before applying loudness gain")
    return min(-12 - loudness, -1.3 - peak)


def export(mix: np.ndarray, output: Path, preview_bar: int | None = None):
    """Trim after measuring the full score so a preview keeps its original gain."""
    trim = []
    samples = len(mix)
    if preview_bar is not None:
        if preview_bar not in range(BARS):
            raise ValueError(f"Choose a bar from 0 through {BARS - 1}")
        output = output.with_stem(f"{output.stem}-bar-{preview_bar}")
        trim = ["-ss", str(preview_bar * BAR), "-t", str(BAR)]
        samples = round(BAR * RATE)
    with tempfile.TemporaryDirectory() as tmp:
        carrier = Path(tmp) / "mix.wav"
        with wave.open(str(carrier), "wb") as f:
            f.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
            f.writeframes((mix * 32767).astype("<i2").tobytes())
        gain = measured_gain(carrier)
        with staged_file(output) as stage:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(carrier), *trim,
                            "-af", f"volume={gain}dB", "-c:a", "flac", str(stage)], check=True)
            check_score(stage, samples)
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--preview-bar", type=int, choices=range(BARS), metavar="INDEX",
                        help="Write a separate clip for a zero-based bar index")
    args = parser.parse_args()
    print(export(compose(args.reference), args.output, args.preview_bar))
