"""Cut the supplied drawings in motion. Pass their directory as the first argument."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from reel_video import Crop, encode, probe

# A portrait camera picks out one participant, one handoff, or one graph region.
# The wide camera keeps the relationship between neighboring columns.
# Each tuple is the original time, duration, and two source-pixel camera windows.
BUMPS = (
    ('actor-color','actor-context-board-color-swap',3.2,3.0,(12,28,2048,1152),(10,4,544,680)),
    ('shared-color','shared-context-color-swap',4.7,3.0,(80,10,2432,1368),(1105,4,896,1120)),
    ('assembly-filter','bold-blueprint-context-assembly-filtering',.5,3.0,(12,20,2560,1440),(728,337,680,850)),
    ('recorded-graph','directed-component-graph',2.65,3.5,(915,25,2048,1152),(1648,24,1216,1520)),
    ('actor-plus','soft-color-blocking-actor-board-adding-one',.1,3.0,(16,16,2304,1296),(12,70,1056,1320)),
    ('ledger-minus','ledger-actor-context-board-removing-one',.05,2.2,(16,24,2432,1368),(12,85,1060,1325)),
)

def prepare(source_dir, output_dir, spec, portrait):
    key, source, start, duration, wide_crop, tall_crop = spec
    x, y, w, h = tall_crop if portrait else wide_crop
    width, height = (1080, 1350) if portrait else (1920, 1080)
    fmt = 'portrait' if portrait else 'wide'
    destination = output_dir / f'bumper-{key}-{fmt}.mp4'
    path = source_dir / (source + ".mp4")
    crop = Crop(width=w, height=h, x=x, y=y).filter(probe(path))
    camera = f'{crop},scale={width}:{height}:flags=lanczos,setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=0.08'
    encode(destination, '-ss', start, '-i', path,
                    '-frames:v',str(round(duration*30)),'-vf',camera,'-an','-c:v','libx264','-threads','2','-preset','fast','-crf','16',
                    '-pix_fmt','yuv420p','-movflags','+faststart',seconds=duration)
    return destination.name

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source_dir',type=Path)
    parser.add_argument('--output',type=Path,default=Path(__file__).resolve().parents[1]/'clips')
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=3) as workers:
        jobs=[workers.submit(prepare,args.source_dir,args.output,spec,tall) for spec in BUMPS for tall in (False,True)]
        for job in jobs:
            print(job.result())
