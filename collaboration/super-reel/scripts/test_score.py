"""Check Super Reel score edits with generated audio."""
import tempfile
import unittest
import wave
from pathlib import Path
from unittest.mock import patch

import numpy as np

import score
import score_editions


class ScoreTests(unittest.TestCase):
    def test_reference_must_support_a_pitch_before_replacing_scores(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(score_editions, "ROOT", Path(tmp)):
            ref = Path(tmp) / "pluck.wav"
            output = Path(tmp) / "exports"
            output.mkdir()
            accepted = (output / "score-social.flac", output / "score-encore.flac")
            for file in accepted:
                file.write_bytes(b"previous score")

            def record(samples):
                with wave.open(str(ref), "wb") as wav:
                    wav.setparams((1, 2, 48000, 0, "NONE", ""))
                    wav.writeframes(samples.astype("<i2").tobytes())

            seconds = np.arange(8640) / 48000
            record(16000 * np.sin(2 * np.pi * 261.626 * seconds))
            weights = score.spectrum(ref)
            self.assertTrue(np.isfinite(weights).all())
            self.assertGreater(weights[0], max(weights[1:]))

            record(np.zeros_like(seconds))
            with self.assertRaisesRegex(ValueError, "pluck.wav.*C4"):
                score_editions.main(ref)
            for file in accepted:
                self.assertEqual(file.read_bytes(), b"previous score")
