"""Render a timed cut in either composition. All coordinates refer to source pixels."""
import argparse
import hashlib
import json
import os
import subprocess
import tempfile
from pathlib import Path
from render_cut import ROOT, FPS, probe


def ff(*args):
    subprocess.run(["ffmpeg","-v","error","-y",*map(str,args)],check=True)


def bounds(box,info):
    w,h,x,y=box
    if min(x,y)<0 or min(w,h)<=0 or w+x>info["width"] or h+y>info["height"]:
        raise ValueError(f"Box {box} outside source {info}")
    return f"crop={w}:{h}:{x}:{y},"


def frame_graph(shot, layout, info, width, height, duration):
    a,b=shot["source"]
    if not (0<=a<b<=float(info['duration'])+.003):
        raise ValueError(f"Source interval {a}–{b} outside {info}")
    graph=f"[0:v]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{duration/(b-a):.12f},fps=30"
    panels=layout.get('panels')
    bg=layout.get("background","0x101822")
    def fit(w,h):
        return (f'scale={w}:{h}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos:'
                f'out_color_matrix=bt709,setsar=1,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color={bg}')
    if panels:
        heights=layout.get('heights',[height//2,height-height//2])
        if len(panels)!=2 or sum(heights)!=height:
            raise ValueError('Each paired detail needs two complementary heights')
        graph+=' ,split=2[a][b];'
        for tag,box,h in zip('ab',panels,heights):
            graph+=f'[{tag}]'+bounds(box,info)+fit(width,h)+f'[{tag}1];'
        graph+='[a1][b1]vstack=inputs=2'
    else:
        graph+=','
        if layout.get('crop'):
            graph+=bounds(layout['crop'],info)
        graph+=fit(width,height)
    return graph+',tpad=stop_mode=clone:stop_duration=0.16,format=yuv420p[out]'


def conform(shot, start_frame, format_name, frames, cache):
    w,h=(1080,1350) if format_name=='portrait' else (1920,1080)
    key=shot['clip']
    layout=frames.get(key,{}).get(format_name,{})
    if 'crop' in shot and format_name=='desktop':
        layout={**layout,'crop':shot['crop']}
    if format_name=='portrait' and 'portrait' in shot:
        layout={**layout,**shot['portrait']}
    path=ROOT/'clips'/(layout.get('clip',key)+'.mp4')
    stop=round(shot['end']*FPS); count=stop-start_frame
    if count<=0 or abs(stop/FPS-shot['end'])>1e-6:
        raise ValueError(f'Invalid end {shot}')
    if 'cutOpeningFrom' in shot:
        # Copy the existing encoded lead, including its exact pixels at the drum hit.
        whole=shot.copy()
        whole['end']=whole.pop('cutOpeningFrom')
        original,original_end=conform(whole,start_frame,format_name,frames,cache)
        if stop>=original_end:
            raise ValueError('An opening excerpt must end inside its source shot')
        seg=cache/f'{original.stem}-head-{count}.mp4'
        if not seg.exists():
            partial=cache/f'{seg.stem}.{os.getpid()}.mp4'
            ff('-i',original,'-frames:v',count,'-c:v','copy','-an',partial)
            if abs(float(probe(partial,'v:0')['duration'])-count/FPS)>.002:
                raise ValueError('Choose a frame boundary that preserves decode order')
            partial.replace(seg)
        return seg,stop
    graph=frame_graph(shot,layout,probe(path,'v:0'),w,h,count/FPS)
    digest=hashlib.sha256(repr((path.name,path.stat().st_mtime_ns,graph,count)).encode()).hexdigest()
    seg=cache/(digest+'.mp4')
    if not seg.exists():
        partial=cache/f'{digest}.{os.getpid()}.mp4'
        ff('-i',path,'-filter_complex',graph,'-map','[out]','-an','-frames:v',count,
            '-c:v','libx264','-threads','3','-preset','fast','-crf',17,
            '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
            '-video_track_timescale',30000,partial)
        if abs(float(probe(partial,'v:0')['duration'])-count/FPS)>.002:
            raise ValueError(f'{key} failed frame conformance')
        partial.replace(seg)
    return seg,stop


def render(edition,format_name,cache):
    edit=json.loads((ROOT/'edit'/f'{edition}.json').read_text())
    frames=json.loads((ROOT/'edit'/'framing.json').read_text())
    cache.mkdir(parents=True,exist_ok=True)
    clock=0; entries=[]
    for shot in edit['shots']:
        seg,clock=conform(shot,clock,format_name,frames,cache)
        entries.append("file '"+seg.name+"'")
    score=ROOT/'exports'/edit['score']
    if abs(float(probe(score,'a:0')['duration'])-clock/FPS)>.001:
        raise ValueError('Score and picture differ in duration')
    with tempfile.NamedTemporaryFile(dir=cache,mode='w',suffix='.txt') as playlist:
        playlist.write('\n'.join(entries)+'\n');playlist.flush()
        dest=ROOT/'exports'/f'super-reel-{edition}-{format_name}.mp4'
        stage=dest.with_suffix('.partial.mp4')
        ff('-f','concat','-safe',1,'-i',playlist.name,'-i',score,'-map','0:v','-map','1:a',
           '-c:v','copy','-af','volume=-2dB','-c:a','aac','-b:a','256k','-movflags','+faststart',
           '-metadata',f'title={edit["title"]}','-metadata','artist=Driftframe Studios',stage)
        stage.replace(dest)
        print(dest)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('edition',choices=['social','encore'])
    p.add_argument('format',choices=['portrait','desktop'])
    p.add_argument('--cache',type=Path)
    args=p.parse_args()
    with tempfile.TemporaryDirectory() as temp:
        render(args.edition,args.format,args.cache or Path(temp))
