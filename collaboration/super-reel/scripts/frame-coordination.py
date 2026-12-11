"""Frame the same live rack interactions for the widescreen and phone edits."""
import argparse
import json
from pathlib import Path
import subprocess

from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('frames', type=Path)
args = parser.parse_args()
out = Path(__file__).resolve().parents[1] / 'clips'
boxes = json.loads((args.frames/'boxes.json').read_text())

for scene, count in [('dials', 66), ('sprints', 48)]:
    target = boxes['dials' if scene == 'dials' else 'keys']
    cx = target['x'] + target['width']/2
    for portrait in [False, True]:
        size = (1080, 1350) if portrait else (1920, 1080)
        suffix = '-portrait' if portrait else ''
        filename = out/f'studio-coordination-{scene}{suffix}.mp4'
        # In the wide frame, move from the cassette shelf to the changing control.
        # The phone holds the full pair of dials or the selected sprint at reading size.
        if scene == 'dials':
            opening = (cx-322, 84, 644) if portrait else (17, 65, 1406)
            landing = (cx-288, 178, 576) if portrait else (cx-366, 307, 732)
        else:
            opening = (cx-286, 175, 572) if portrait else (243, 145, 1130)
            landing = (cx-279, 183, 558) if portrait else (cx-325, 362, 650)
        with subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgb24',
            '-video_size',f'{size[0]}x{size[1]}','-framerate','30','-i','pipe:0','-an',
            '-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',
            str(filename)],stdin=subprocess.PIPE) as enc:
            for i in range(count):
                with Image.open(args.frames/f'{scene}-{i:03d}.jpg') as im:
                    t=min(1,i/(27 if scene=='dials' else 18))
                    t=t*t*(3-2*t)
                    x,y,w=[a+(b-a)*t for a,b in zip(opening,landing)]
                    factor=im.width/1440
                    box=tuple(z*factor for z in (x,y,x+w,y+w*size[1]/size[0]))
                    assert box[0]>=0 and box[1]>=0 and box[2]<=im.width and box[3]<=im.height
                    enc.stdin.write(im.resize(size,Image.Resampling.LANCZOS,box=box).tobytes())
            enc.stdin.close()
            if enc.wait(): raise RuntimeError(f'Encoding failed for {filename}')
