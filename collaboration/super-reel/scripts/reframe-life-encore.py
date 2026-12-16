"""Pair a plate overview with a simultaneous, tracked close-up for 4:5 playback."""
from pathlib import Path
import argparse

from reel_video import Crop, encode, probe


def smooth(start, duration):
    x = f"clip((t-{start})/{duration},0,1)"
    return f"({x})*({x})*(3-2*({x}))"


def render(clips, name, opening, moves):
    source = clips / f"life-plate-encore-{name}.mp4"
    info = probe(source)
    # Each smooth move is monotonic between the checked source pixel windows.
    left, top = opening
    x, y = str(left), str(top)
    Crop(652, 508, left, top).filter(info)
    for start, duration, dx, dy in moves:
        left += dx
        top += dy
        Crop(652, 508, left, top).filter(info)
        ease = smooth(start, duration)
        x += f"{dx:+}*({ease})"
        y += f"{dy:+}*({ease})"
    graph = (
        "[0:v]split=2[wide][detail];"
        "[wide]scale=896:504,pad=1080:504:92:0:color=0x0A1120[overview];"
        f"[detail]crop=652:508:x='{x}':y='{y}',scale=1080:842[macro];"
        "[overview]pad=1080:508:0:0:color=0x233653[head];"
        "[head][macro]vstack=inputs=2,setsar=1[v]"
    )
    portrait(source, graph)


def render_reading_choices(clips):
    source = clips / "life-plate-encore-reading-choices.mp4"
    info = probe(source)
    # Pull both native controls from the same frame and keep their selected states legible.
    graph = (
        "[0:v]split=3[lens][filter][plate];"
        f"[lens]{Crop(266,54,656,78).filter(info)},scale=532:108,pad=590:108:29:0:color=0x0a1423[a];"
        f"[filter]{Crop(198,54,1400,78).filter(info)},scale=396:108,pad=490:108:47:0:color=0x0a1423[b];"
        "[a][b]hstack=inputs=2[controls];"
        f"[plate]{Crop(596,670,684,171).filter(info)},scale=1080:1214,pad=1080:1242:0:14:color=0x0a1423[detail];"
        "[controls][detail]vstack=inputs=2,setsar=1[v]"
    )
    portrait(source, graph)


def portrait(source, graph):
    encode(source.with_stem(source.stem + "-portrait"), "-i", source, "-filter_complex", graph,
           "-map", "[v]", "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "16",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clips", type=Path)
    parser.add_argument("--spring-themes", action="store_true", help="Frame the alternate encore opening.")
    parser.add_argument("--reading-choices", action="store_true", help="Frame the late history close-up.")
    args = parser.parse_args()
    if args.reading_choices:
        render_reading_choices(args.clips)
        return
    if not args.spring_themes:
        render(args.clips, "hover", (355, 442), [(0, 1, 174, -84), (2.25, 1.1, 703, 70), (4.52, 1.13, -620, -130)])
    name = "spring-themes" if args.spring_themes else "spring"
    render(args.clips, name, (612, 298), [(.8, 1.25, -210, -254)])


if __name__ == "__main__":
    main()
