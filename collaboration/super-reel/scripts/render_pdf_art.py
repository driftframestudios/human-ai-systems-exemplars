"""Render the supplied PDF artwork's actual vector appearances into editorial inserts."""
import argparse
import io
import re
from PIL import Image, ImageDraw
import subprocess
from pathlib import Path

import numpy as np
import pypdfium2 as pdfium
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject

from reel_video import ROOT, staged_video


def fields(path, page=0):
    p = PdfReader(path).pages[page]
    return {a["/T"]: (tuple(map(float,a["/Rect"])), a["/AP"]["/N"].get_data())
            for ref in p["/Annots"] if "/AP" in (a:=ref.get_object()) and "/T" in a
            and hasattr(a["/AP"]["/N"], "get_data")}


def render_frame(appearances, keys, camera):
    """The camera origin and extent are PDF page units before rasterization."""
    x,y,w,h = camera
    writer = PdfWriter()
    p = writer.add_blank_page(width=w,height=h)
    data = [f"q 1 0 0 1 {-x} {-y} cm\n".encode()]
    for key in keys:
        (left,bottom,right,top), body = appearances[key]
        data.extend([f"q 1 0 0 1 {left} {bottom} cm 0 0 {right-left} {top-bottom} re W n\n".encode(),
                     body, b"\nQ\n"])
    data.append(b"Q")
    stream = DecodedStreamObject()
    stream.set_data(b"".join(data))
    p[NameObject("/Contents")] = writer._add_object(stream)
    carrier=io.BytesIO()
    writer.write(carrier)
    with pdfium.PdfDocument(carrier.getvalue()) as doc:
        im=doc[0].render(scale=1440/w,fill_color=(249,245,229,255)).to_pil()
        return im.convert("RGB").resize((1440,810)).tobytes()


def world_states():
    seed=24201
    grid=np.zeros((16,16),bool)
    for y,x in np.ndindex(grid.shape):
        seed=(16807*seed)%2147483647
        grid[y,x] = seed/2147483647 < .28
    # The native Step control treats cells beyond the boundary as empty.
    while True:
        yield [f"{'cell' if grid[y,x] else 'off'}_{x}_{y}" for y,x in np.ndindex(grid.shape)]
        edge=np.pad(grid.astype(int),1)
        neighbors=sum(edge[j:j+16,i:i+16] for j,i in np.ndindex((3,3)) if (i,j)!=(1,1))
        grid=(neighbors==3)|(grid & (neighbors==2))


def encode(name, data, program, camera):
    dest=ROOT/'clips'/f'art-{name}.mp4'
    with staged_video(dest) as stage, subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
        '-s','1440x810','-r','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast',
        '-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(stage)],stdin=subprocess.PIPE) as proc:
        for keys,repeats in program:
            pixels=render_frame(data,keys,camera)
            for _ in range(repeats):
                proc.stdin.write(pixels)
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError(f'Encoder stopped on {name}')


def process_map(appearances, portrait):
    """Put a start, decision and two outcomes over the original moving texture."""
    size = (1080, 1350) if portrait else (1920, 1080)
    width, height = size
    mask = Image.new('L', size)
    ink = Image.new('RGBA', size)
    shapes, outline = ImageDraw.Draw(mask), ImageDraw.Draw(ink)
    center = height // 2
    if portrait:
        entry = (95, center - 316, 390, center - 160)
        decision = (536, center)
        outcomes = (382, center + 187, 655, center + 342), (708, center + 187, 980, center + 342)
        routes = [
            [(390, center - 238), (536, center - 238), (536, center - 103)],
            [(536, center + 107), (536, center + 187)],
            [(674, center), (842, center), (842, center + 187)],
        ]
    else:
        entry = (163, center - 124, 531, center + 124)
        decision = (922, center)
        outcomes = (1370, center - 304, 1757, center - 86), (1370, center + 86, 1757, center + 304)
        routes = [
            [(531, center), (742, center)],
            [(1102, center), (1230, center), (1230, center - 195), (1370, center - 195)],
            [(1102, center), (1230, center), (1230, center + 195), (1370, center + 195)],
        ]
    pale = '#d5f8e8'
    for route in routes:
        outline.line(route, fill=pale, width=9, joint='curve')
        x, y = route[-1]
        if route[-2][0] == x:
            outline.polygon([(x, y), (x - 20, y - 32), (x + 20, y - 32)], fill=pale)
        else:
            outline.polygon([(x, y), (x - 32, y - 20), (x - 32, y + 20)], fill=pale)
    for box in (entry, *outcomes):
        shapes.rounded_rectangle(box,radius=32,fill=255)
        outline.rounded_rectangle(box,radius=32,outline=pale,width=9)
    x, y = decision
    rx, ry = (139, 105) if portrait else (180, 156)
    diamond = [(x - rx, y), (x, y - ry), (x + rx, y), (x, y + ry)]
    shapes.polygon(diamond, fill=255)
    outline.line(diamond + diamond[:1], fill=pale, width=9, joint='curve')

    source = ROOT/'clips'/f"art-process-map-{'portrait' if portrait else 'wide'}.mp4"
    backdrop = Image.new('RGB', size, '#0b1929')
    with staged_video(source, 80/30) as stage, subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24',
        '-s',f'{width}x{height}','-r','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast',
        '-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(stage)],stdin=subprocess.PIPE) as proc:
        for n in range(40):
            key=f'f_0_{n}'
            rect,body=appearances[key]
            start=re.search(rb'W n\s*[-.0-9 ]+ cm\s*',body)
            if not start:
                raise ValueError(f'Unexpected artwork transform in {key}')
            texture={key:(rect,b'q\n'+body[start.end():])}
            pixels=render_frame(texture,[key],(0,0,1152,648))
            pattern=Image.frombytes('RGB',(1440,810),pixels)
            if portrait:
                pattern=pattern.crop((396,0,1044,810))
            pattern=pattern.resize(size,Image.Resampling.BICUBIC)
            background=Image.blend(backdrop,pattern,.22)
            art=Image.composite(pattern,background,mask).convert('RGBA')
            art.alpha_composite(ink)
            frame=art.convert('RGB').tobytes()
            proc.stdin.write(frame)
            proc.stdin.write(frame)
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError('Process map encode failed')


def main(src, process_map_only):
    cities=fields(src/'Cities in motion - animated.pdf')
    for portrait in (False,True):
        process_map(cities,portrait)
    if process_map_only:
        return
    chamber=fields(src/'Cloud chamber - animated candidate.pdf')
    backdrop=[f'b_{i}_{(1+i*7)%4}' for i in range(12)]
    encode('chamber',chamber,[(backdrop+[f'f_3_{i}'],2) for i in range(60)],(0,0,1152,648))
    worlds=fields(src/'Small Worlds - Chromium candidate.pdf',1)
    states=world_states()
    encode('cells',worlds,[(next(states),8) for _ in range(12)],(45,294,320,180))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf_directory',type=Path)
    parser.add_argument("--process-map-only",action="store_true")
    args=parser.parse_args()
    main(args.pdf_directory,args.process_map_only)
