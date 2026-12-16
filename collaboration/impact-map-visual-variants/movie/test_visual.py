"""Exercise the About sequence on small, contrasting source images."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from PIL import Image, ImageSequence

import render_about_style_cycle_gif as about


class AboutSequenceTest(unittest.TestCase):
    def test_relay_changes_direction_and_holds_the_last_image(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            spec = json.loads(Path(__file__).with_name("about-style-cycle-sequence.json").read_text())
            spec["output"].update(width=40, height=24)
            spec["progressive_video"].update(width=80, height=48)
            spec["frames"] = spec["frames"][:3]
            for frame, color in zip(spec["frames"], ("black", "white", "red"), strict=True):
                source = root / (color + ".png")
                Image.new("RGB", (80, 48), color).save(source)
                frame.update(source_path=source.name, sha256=about.sha256(source))
            manifest = root / "sequence.json"
            manifest.write_text(json.dumps(spec))
            gif, poster = root / "test.gif", root / "poster.jpg"
            about.build(manifest, root, gif, poster)

            with Image.open(poster) as image:
                self.assertEqual(image.size, (80, 48))
                self.assertEqual(image.getpixel((0, 0)), (0, 0, 0))
            with Image.open(gif) as image:
                self.assertNotIn("loop", image.info)
                states = [
                    (state.convert("RGB"), state.info["duration"])
                    for state in ImageSequence.Iterator(image)
                ]
            left, right = (0, 0), (39, 0)
            self.assertEqual(states[1][0].getpixel(left), (255, 255, 255))
            self.assertEqual(states[1][0].getpixel(right), (0, 0, 0))
            self.assertEqual(states[4][0].getpixel(left), (255, 255, 255))
            self.assertEqual(states[4][0].getpixel(right), (255, 0, 0))
            self.assertEqual(states[-1][0].getpixel(left), (255, 0, 0))
            self.assertEqual(states[-1][1], 1200)

            source.write_bytes(b"changed take")
            with self.assertRaisesRegex(ValueError, "digest"):
                about.build(manifest, root, gif, poster)

    def test_failed_replacement_restores_the_accepted_set(self):
        with tempfile.TemporaryDirectory() as temp:
            gif, poster = Path(temp) / "movie.gif", Path(temp) / "poster.jpg"
            gif.write_bytes(b"accepted GIF")
            poster.write_bytes(b"accepted poster")
            rename = Path.replace

            def interrupt(source, destination):
                if destination == poster:
                    raise PermissionError("poster in use")
                return rename(source, destination)

            with patch.object(Path, "replace", interrupt), self.assertRaises(PermissionError):
                with about.stage_outputs([gif, poster]) as staged:
                    staged[gif].write_bytes(b"candidate GIF")
                    staged[poster].write_bytes(b"candidate poster")
            self.assertEqual(gif.read_bytes(), b"accepted GIF")
            self.assertEqual(poster.read_bytes(), b"accepted poster")
