"""Capture the prepared Impact Map pages with the repository's Playwright install."""

import json
import subprocess
from dataclasses import asdict, dataclass
from pathlib import Path

from PIL import Image


@dataclass(frozen=True)
class Scene:
    view: str
    variant: str
    frame: int | None = None
    pattern: str | None = None


def capture_stills(
    build: Path, scenes: dict[str, Scene], size: tuple[int, int]
) -> dict[str, Path]:
    width, height = size
    job = {
        "width": width,
        "height": height,
        "scenes": {name: asdict(scene) for name, scene in scenes.items()},
    }
    driver = Path(__file__).with_name("capture_movie_stills.mjs")
    with subprocess.Popen(["node", driver, build.resolve(), json.dumps(job)]) as browser:
        try:
            status = browser.wait(timeout=45 + 30 * len(scenes))
        except BaseException:
            browser.terminate()
            try:
                browser.wait(timeout=10)
            except subprocess.TimeoutExpired:
                browser.kill()
                browser.wait()
            raise
    if status:
        raise RuntimeError("Check the scene diagnostic above and retry the capture.")

    paths = {}
    for name in scenes:
        png = build / f"{name}.png"
        with Image.open(png) as image:
            image.load()
            if image.format != "PNG" or image.size != size:
                raise ValueError(f"{name} needs a {width}×{height} PNG. Check the viewport.")
        paths[name] = png
    return paths
