"""Pair a plate overview with a simultaneous, tracked close-up for 4:5 playback."""
from pathlib import Path
import argparse
import subprocess


def smooth(start, duration):
    x = f"clip((t-{start})/{duration},0,1)"
    return f"({x})*({x})*(3-2*({x}))"


def render(clips, name, x, y):
    # 508 px of overview and 842 px of detail. Both are the same source frame.
    graph = (
        "[0:v]split=2[wide][detail];"
        "[wide]scale=896:504,pad=1080:504:92:0:color=0x0A1120[overview];"
        f"[detail]crop=652:508:x='{x}':y='{y}',scale=1080:842[macro];"
        "[overview]pad=1080:508:0:0:color=0x233653[head];"
        "[head][macro]vstack=inputs=2,setsar=1[v]"
    )
    target = clips / f"life-plate-encore-{name}-portrait.mp4"
    partial = target.with_suffix(".partial.mp4")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",str(clips / f"life-plate-encore-{name}.mp4"),
                    "-filter_complex",graph,"-map","[v]","-an","-c:v","libx264","-preset","fast",
                    "-crf","16","-pix_fmt","yuv420p","-movflags","+faststart",str(partial)],check=True)
    partial.replace(target)


def render_reading_choices(clips):
    # Pull both native controls from the same frame and keep their selected states legible.
    graph = (
        "[0:v]split=3[lens][filter][plate];"
        "[lens]crop=266:54:656:78,scale=532:108,pad=590:108:29:0:color=0x0a1423[a];"
        "[filter]crop=198:54:1400:78,scale=396:108,pad=490:108:47:0:color=0x0a1423[b];"
        "[a][b]hstack=inputs=2[controls];"
        "[plate]crop=596:670:684:171,scale=1080:1214,pad=1080:1242:0:14:color=0x0a1423[detail];"
        "[controls][detail]vstack=inputs=2,setsar=1[v]"
    )
    source = clips / "life-plate-encore-reading-choices.mp4"
    output = source.with_stem(source.stem + "-portrait")
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(source),"-filter_complex",graph,
                    "-map","[v]","-an","-c:v","libx264","-preset","fast","-crf","16",
                    "-pix_fmt","yuv420p","-movflags","+faststart",str(output)],check=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clips",type=Path)
    parser.add_argument("--spring-themes", action="store_true", help="Frame the alternate encore opening.")
    parser.add_argument("--reading-choices", action="store_true", help="Frame the late history close-up.")
    args=parser.parse_args()
    clips=args.clips
    if args.reading_choices:
        render_reading_choices(clips)
        return
    if args.spring_themes:
        rise=smooth(.8,1.25)
        render(clips,"spring-themes",f"612-210*({rise})",f"298-254*({rise})")
        return
    # The cursor and projected wells are in the 1920px master coordinates. Pan at the
    # timing of each actual mouse move. The detail frame includes the native tooltip.
    lead, across, back = smooth(0,1), smooth(2.25,1.1), smooth(4.52,1.13)
    hover_x=f"355+174*({lead})+703*({across})-620*({back})"
    hover_y=f"442-84*({lead})+70*({across})-130*({back})"
    render(clips,"hover",hover_x,hover_y)
    # The first frame matches the B4 card from hover. Reveal the raised stack and
    # native camera controls as the actual platform springs up.
    rise=smooth(.8,1.25)
    render(clips,"spring",f"612-210*({rise})",f"298-254*({rise})")


if __name__=="__main__":
    main()
