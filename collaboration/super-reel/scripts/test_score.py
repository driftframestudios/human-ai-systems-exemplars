"""Check Super Reel score edits with generated audio."""
import tempfile
import unittest
import wave
from pathlib import Path
from unittest.mock import patch

import numpy as np

import score
import score_editions
from score_cues import Note, encore_cues, phrase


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

    def test_melody_edit_preserves_the_return_and_replays_the_original(self):
        breath = [cue.sound for cue in phrase(20)]
        self.assertTrue(any(isinstance(sound, Note) and sound.voice == "pad" for sound in breath))
        self.assertNotIn("kick", breath)
        accepted = list(phrase(22))
        changed = list(phrase(22, ((0, 63), (0, 69))))
        onset = [cue.sound.pitch for cue in changed if cue.at == 44
                and isinstance(cue.sound, Note) and cue.sound.voice == "pluck"]
        # The separate reveal accent follows the edited notes on the same beat.
        self.assertEqual(onset, [63, 69, 66])
        for cues in (accepted, changed):
            self.assertEqual([cue.at for cue in cues if cue.sound == "kick"], [44, 44.5, 45, 45.5])
        self.assertEqual(list(phrase(22)), accepted)

    def test_encore_cues_use_local_time_after_the_master(self):
        cues = list(encore_cues())
        first_kick = next(cue for cue in cues if cue.sound == "kick")
        chord = next(cue for cue in cues if cue.sound == Note("bass", 42, 1.75))
        self.assertEqual(112 + first_kick.at, 120)
        self.assertEqual(112 + chord.at, 158)

    def test_jump_fades_keep_the_social_reveal_and_master_intact(self):
        master = np.zeros((112 * 48000, 2), np.float32)
        master[44 * 48000] = (.75, -.5)
        master[36 * 48000] = 1
        short = score_editions.social(master)
        np.testing.assert_array_equal(short[960000], [.75, -.5])
        np.testing.assert_array_equal(short[12 * 48000], [0, 0])
        np.testing.assert_array_equal(master[36 * 48000], [1, 1])
        with self.assertRaisesRegex(ValueError, "master"):
            score_editions.social(master[:-1])
