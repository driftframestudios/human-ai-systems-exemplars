"""Check the last playable file across an interruption and retry."""

import tempfile
import unittest
from array import array
from pathlib import Path

import av
from PIL import Image

from movie_writer import Profile, write_movie


class MovieTest(unittest.TestCase):
    def test_interrupted_export_keeps_the_playable_movie(self):
        profile = Profile("Preview", 100_000, 96_000, size=(64, 48))
        audio = array("f", [0.0]) * 4800

        def interrupted(index):
            if index == 1:
                raise KeyboardInterrupt
            return Image.new("RGB", profile.size, "green")

        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "preview.mp4"

            def render(picture):
                write_movie(output, profile, 3, picture, audio, audio)

            def pixel():
                with av.open(str(output)) as source:
                    return next(source.decode(video=0)).to_image().getpixel((0, 0))

            render(lambda _: Image.new("RGB", profile.size, "red"))
            with self.assertRaises(KeyboardInterrupt):
                render(interrupted)
            self.assertGreater(pixel()[0], 240)
            render(lambda _: Image.new("RGB", profile.size, "blue"))
            self.assertGreater(pixel()[2], 240)
