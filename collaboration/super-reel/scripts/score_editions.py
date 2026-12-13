"""Cut the 30-second arrangement and score the 48-second encore in F-sharp."""
import argparse
from pathlib import Path
import subprocess
import numpy as np
from score import BAR, RATE, TAU, bass, clock, hz, pad, pluck, release, spectrum, string

ROOT=Path(__file__).resolve().parents[1]


def encore(reference):
    weights = spectrum(reference)
    out=np.zeros((48*RATE,2),np.float32)
    rng=np.random.default_rng(3481)
    def add(at, voice, level, pan=0):
        i=round(at*RATE); n=min(len(voice),len(out)-i)
        if n>0:
            a=(pan+1)*np.pi/4
            out[i:i+n]+=voice[:n,None]*level*np.array([np.cos(a),np.sin(a)])
    for at,n in [(0.85,78),(2.2,73),(3.5,80),(6.55,82)]:
        bell=pluck(n,1,weights)
        add(at,bell,.145,.1);add(at+.27,bell,.04,-.65)
    for note in [54,61,65,70]:
        for side in [-1,1]:
            add(5.8,pad(note,2.25,side),.032,side*.65)
    t=clock(.38)
    kick=np.sin(TAU*(49*t+2.7*(1-np.exp(-t*52))))*np.exp(-12*t)*(1-np.exp(-800*t))
    t=clock(.25);noise=rng.normal(size=t.size)
    clap=(.24*np.sin(TAU*187*t)*np.exp(-32*t)+.28*np.diff(noise,prepend=0)*
          (np.exp(-t*27)+.56*np.exp(-np.abs(t-.022)*190)+.30*np.exp(-np.abs(t-.039)*170)))*release(t,.04)
    for bar in range(19):
        at=8+bar*BAR
        vi=bar%4 in (2,3)
        root=39 if vi else 42
        notes=([63,70,73,78] if vi else [66,70,73,77])
        for beat in range(4):
            add(at+beat*.5,kick,.91)
            if beat in (1,3):
                add(at+beat*.5+.008,clap,.58,.06)
                add(at+beat*.5+.033,clap,.14,-.43)
        # Open hats answer the kick. The last eighth of alternating bars has a snare pickup.
        for step in range(16):
            if step%4==0 or (step%2 and (step+bar)%3):
                continue
            t=clock(.19 if step%4==2 else .06)
            hat=np.diff(rng.normal(size=t.size),prepend=0)*np.exp(-t*(28 if step%4==2 else 95))
            add(at+step*.125,hat,.087 if step%4==2 else .035,(-1)**(step//2)*.45)
        if bar%4==3:
            add(at+1.875,clap,.26,-.2)
        for beat,interval in [(.5,0),(1.375,12),(1.75,0),(2.5,0),(3.25,7),(3.75,12)]:
            add(at+beat*.5,bass(root+interval,.23),.66)
        for j,note in enumerate(notes):
            for side in [-1,1]:
                line=pad(note-12 if j else note,BAR+.08,side)
                # Recover between kicks for a soft, rhythmic pad under the arpeggio.
                phase=(np.arange(len(line))/RATE)%.5
                add(at,line*(.30+.70*(1-np.exp(-phase*12))),.053,side*.72)
        for i in range(16):
            degree=(0,1,2,1,3,2,1,2)[i%8]
            note=notes[degree]+(12 if (i//4+bar)%4==3 else 0)
            arp=pluck(note,.32,weights)
            add(at+i*.125,arp,.145 if i%4 else .22, .50*np.sin(i*.7))
            add(at+i*.125+.188,arp,.046,-.48*np.sin(i*.7))
        if bar%2==0:
            for i in [1,3,6]:
                add(at+i*.25,string(notes[(bar+i)%4],.36,True),.20,-.62)
    for j,note in enumerate([54,61,66,70,73,80]):
        add(46+.037*j,pad(note,1.9,1 if j%2 else -1),.086,(j-2.5)/4)
    add(46,bass(42,1.75),.51)
    out=np.tanh(1.23*out)
    out[-RATE:]*=np.linspace(1,0,RATE)[:,None]
    return out


def write(file,data):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(RATE),'-ac','2',
        '-i','pipe:0','-c:a','flac','-sample_fmt','s32',str(file)],input=data.astype('<f4').tobytes(),check=True)


def main(reference):
    tail = encore(reference)
    peak = np.max(np.abs(tail))
    if not np.isfinite(peak) or peak <= 0:
        raise ValueError("Check the Encore peak before adjusting its gain")
    tail *= .87 / peak
    output=ROOT/'exports'
    master=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(output/'super-reel-score.flac'),
        '-f','f32le','-ac','2','-ar',str(RATE),'-']),dtype='<f4').reshape(-1,2)
    parts=[]
    for start,end in [(0,12),(36,44),(44,52),(110,112)]:
        part=master[start*RATE:end*RATE].copy()
        # Four milliseconds on the outgoing clip remove clicks at the two jump edits.
        if end in (12,52):
            part[-192:]*=np.linspace(1,0,192)[:,None]
        if start in (36,110):
            part[:192]*=np.linspace(0,1,192)[:,None]
        parts.append(part)
    write(output/'score-social.flac',np.concatenate(parts))
    write(output/'score-encore.flac',np.concatenate([master,tail]))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('pluck_reference',type=Path)
    main(p.parse_args().pluck_reference)
