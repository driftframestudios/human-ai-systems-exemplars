"""Run with python -m unittest test_edit from the scripts directory."""
import os
from pathlib import Path
import runpy
import shutil
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from reel_video import staged_video
from render_editions import conform, plan


class EditChecks(unittest.TestCase):
    def test_late_bad_framing_names_the_shot_during_planning(self):
        shots = [{"clip": key, "source": [0, 1], "end": i}
                 for i, key in enumerate(("intro", "axis"), 1)]
        edit = {"fps": 30, "score": "score.flac", "shots": shots}
        box = [120, 56, 0, 0]
        shots[1].update(crop=[120, 56, -1, 0], portrait={"panels": [box, box], "heights": [1350]})
        info = {"width": 128, "height": 72, "duration": 1}
        with patch("render_editions.probe", return_value=info), patch("render_editions.sha256"):
            with self.assertRaisesRegex(ValueError, "axis.*heights"):
                plan(edit, {}, "portrait")
            with self.assertRaisesRegex(ValueError, "axis.*crop"):
                plan(edit, {}, "desktop", long_cut=True)

    def test_dial_move_lands_on_the_same_control_in_both_formats(self):
        camera = runpy.run_path(str(Path(__file__).with_name("frame-coordination.py")))["camera_box"]
        self.assertEqual(camera("dials", 500, 27, False, (1440, 900)), (134, 307, 866, 718.75))
        self.assertEqual(camera("dials", 500, 27, True, (1440, 900)), (212, 178, 788, 898))
        with self.assertRaisesRegex(ValueError, "dials frame"):
            camera("dials", 500, 27, True, (1440, 720))

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "Needs FFmpeg and FFprobe")
    def test_replacement_take_and_interruption(self):
        def pixel(path):
            return subprocess.check_output([
                "ffmpeg", "-v", "error", "-i", str(path), "-frames:v", "1",
                "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"
            ])

        with TemporaryDirectory() as tmp, patch("render_editions.ROOT", Path(tmp)):
            root = Path(tmp)
            (root / "clips").mkdir()
            (root / "exports").mkdir()
            take = root / "clips"/"scene.mp4"
            score = root / "exports"/"tone.flac"
            edit = {"fps": 30, "score": score.name, "shots": [{"clip": "scene", "source": [0, .2], "end": .2}]}

            def render(cache):
                cache.mkdir(exist_ok=True)
                segments, _, _ = plan(edit, {}, "desktop")
                return conform(segments[0], cache)

            for color in ("red", "blue"):
                subprocess.run([
                    "ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                    f"color={color}:size=128x72:rate=30:duration=0.2", "-f", "lavfi", "-i",
                    "sine=duration=0.2", "-map", "0:v", str(take), "-map", "1:a", str(score)
                ], check=True)
                os.utime(take, (1700000000, 1700000000))
                warm = render(root/"cache")
                red, _, blue = pixel(warm)
                self.assertEqual(red > blue, color == "red")

            blue = pixel(render(root/"cold"))
            self.assertEqual(pixel(warm), blue)
            with patch("render_editions.encode", side_effect=AssertionError("cache miss")):
                self.assertEqual(render(root/"cache"), warm)
            with self.assertRaises(KeyboardInterrupt):
                with staged_video(warm) as stage:
                    stage.write_bytes(b"partial")
                    raise KeyboardInterrupt
            self.assertEqual(pixel(warm), blue)
            self.assertFalse(stage.exists())
            warm.write_bytes(b"damaged")
            self.assertEqual(pixel(render(root/"cache")), blue)


if __name__ == "__main__":
    unittest.main()
