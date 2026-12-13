"""Write the stereo 120 BPM score. Requires Python 3, NumPy and FFmpeg."""
import argparse
import json
import math
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

RATE = 48000
BEAT = 0.5
BAR = 4 * BEAT
BARS = 56
REVEAL = 44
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
            if rate / 2 < 8 * fundamental + 8:
                raise ValueError(f"{name} needs a higher sample rate to capture the eighth harmonic")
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


def compose(reference):
    weights = spectrum(reference)
    total = round(BARS*BAR*RATE)
    mix = np.zeros((total,2), np.float32)
    rng = np.random.default_rng(910)

    def put(at, voice, level, pan=0):
        first = round(at*RATE)
        n = min(len(voice), total-first)
        if n <= 0:
            return
        angle = (pan+1)*math.pi/4
        for ch, gain in enumerate((math.cos(angle),math.sin(angle))):
            mix[first:first+n,ch] += voice[:n]*(level*gain)

    k = clock(.28)
    kick = (np.sin(TAU*(48*k + 3.7*(1-np.exp(-k*36))))*np.exp(-16*k)
            + .10*rng.normal(size=k.size)*np.exp(-220*k))*(1-np.exp(-650*k))*release(k,.03)
    t = clock(.2)
    noise = rng.normal(size=t.size)
    rim = (.28*np.sin(TAU*194*t)*np.exp(-32*t)+.22*np.sin(TAU*1780*t)*np.exp(-100*t)
           + .30*np.diff(noise,prepend=0)*np.exp(-30*t))*(1-np.exp(-400*t))*release(t,.02)
    # Short call and answer. MIDI 66 is F-sharp above middle C.
    melodies = (
        [(0,66),(.75,70),(1.5,73),(2.75,68)],
        [(.5,70),(1.25,73),(2.5,75),(3.25,73)],
        [(0,78),(1.5,73),(2.25,70),(3,68)],
        [(.5,66),(1.75,63),(3,68)],
    )
    for bar in range(BARS):
        base = BAR*bar
        vi = (bar//2)%2 == 1
        if bar >= BARS-2:
            vi = False
        root = 39 if vi else 42
        chord = [54,58,61,63] if vi else [54,58,61,65]
        chorus = 22 <= bar < 52
        breath = 20 <= bar < 22
        closing = bar >= 54
        # Shift the register and width across the sections.
        for idx, note in enumerate(chord):
            for side in (-1,1):
                put(base,pad(note+(12 if idx==0 and vi else 0), BAR+.13,side),
                    (.047 if breath or closing else .037), side*(.32+.14*idx))
        if closing:
            if bar == 54:
                for beat, note in [(0,73),(.75,70),(2,66)]:
                    put(base+beat*BEAT,pluck(note,1.5,weights),.23)
                put(base,bass(42,1.9),.49)
            else:
                put(base,bass(42,1.9),.31)
                put(base+.03,string(61,1.7,True),.16,.2)
            continue
        if breath:
            if bar == 20:
                for beat,note in [(0,70),(1,73),(1.75,78)]:
                    put(base+beat*BEAT,pluck(note,.6,weights),.15,.12)
            continue
        drum_gain = .92 if chorus else (.74 if bar > 3 else .52)
        for beat in range(4):
            at = base+BEAT*beat
            put(at,kick,drum_gain)
            if beat in (1,3):
                put(at,rim,.63 if chorus else .46,-.09)
        for step in range(8):
            length = .12 if step == 7 and bar % 4 == 3 else .055
            ht = clock(length)
            hat = np.diff(rng.normal(size=ht.size),prepend=0)*np.exp(-ht*6/length)
            put(base+step*BEAT/2,hat, (.092 if step%2 else .060)*drum_gain,.27)
        for beat,note,length in [(0,root,.43),(1.50,root+12,.18),
                                 (2,root,.39),(3.5,root+7,.21)]:
            put(base+beat*BEAT+.014,bass(note,length),.53 if chorus else .43)
        for j in range(8):
            if j%2==0 and not chorus:
                continue
            note = chord[[1,2,0,3,1,2,3,0][j]]+(12 if j%4 in (1,3) else 0)
            at = base+j*.25+.012
            guitar = string(note,.40,chorus)
            put(at,guitar,.23 if j%2 else .13,-.46)
            put(at+.015,guitar,.12,.54)
            put(at+.155,guitar,.042,.72)
        for beat,note in melodies[bar%4]:
            at = base+beat*BEAT+.008*int(beat%1!=0)
            pop = pluck(note,.72,weights)
            put(at,pop,.28 if chorus else .24,.06)
            put(at+.19,pop,.060,-.51)
            put(at+.32,pop,.033,.62)
        if chorus and bar%4 in (2,3):
            # Wordless, airy upper answer over the muted guitar figure.
            for j,note in enumerate([73,75,78,82] if bar%4==2 else [80,78,75,73]):
                at=base+j*.25+1
                put(at,pluck(note,.45,weights),.13,(-1)**j*.36)
        if base in (REVEAL,REVEAL+2):
            for j,note in enumerate([66,70,73,77,78,82]):
                put(base+j*.125,pluck(note,.55,weights),.18+j*.006,(j-2.5)*.19)
    mix = np.tanh(1.22*mix)
    # Hold a pad on the breath and resolve the last bar to the tonic.
    mix[-RATE:] *= np.linspace(1,0,RATE)[:,None]
    return mix


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reference",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    mix=compose(args.reference)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        carrier=Path(tmp)/"mix.wav"
        with wave.open(str(carrier),"wb") as f:
            f.setparams((2,2,RATE,0,"NONE","not compressed"))
            f.writeframes((mix*32767).astype('<i2').tobytes())
        # A constant measured gain preserves the breath and the final cadence.
        meter=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",str(carrier),
            "-af","loudnorm=I=-12:TP=-1.3:LRA=9:print_format=json","-f","null","-"],
            capture_output=True,text=True,check=True).stderr
        try:
            stats, _ = json.JSONDecoder().raw_decode(meter[meter.rfind("{"):])
            loudness = float(stats["input_i"])
            peak = float(stats["input_tp"])
        except (KeyError, TypeError, ValueError) as exc:
            raise ValueError("Check the FFmpeg loudnorm measurements for the score") from exc
        if not (math.isfinite(loudness) and math.isfinite(peak)):
            raise ValueError("Check the score level before applying loudness gain")
        gain = min(-12 - loudness, -1.3 - peak)
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(carrier),"-af",f"volume={gain}dB",
            "-c:a","flac",str(args.output)],check=True)


if __name__ == "__main__":
    main()
