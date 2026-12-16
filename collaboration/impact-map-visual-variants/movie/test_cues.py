"""Check the music against the edit before generating a movie."""

import doctest
import json
import unittest
from dataclasses import replace
from pathlib import Path

import movie_clock
import narrative_score as narrative
import score_events
import style_score as style


def load_tests(loader, tests, pattern):
    for module in (movie_clock, score_events):
        tests.addTests(doctest.DocTestSuite(module))
    return tests


class CueTest(unittest.TestCase):
    def test_transpose_one_motif_and_replay_the_accepted_score(self):
        scenes = narrative.SCENES
        original = list(narrative.score())
        changed = list(narrative.score((replace(scenes[0], transpose=2), *scenes[1:])))

        def first(events, voice):
            return next(event for event in events if event.voice == voice)

        self.assertEqual(first(original, "brush").at, 3)
        self.assertEqual(first(changed, "keys").pitch, 66)
        self.assertEqual(first(original, "keys").pitch, 64)
        self.assertEqual(
            [e for e in changed if e.voice != "keys"],
            [e for e in original if e.voice != "keys"],
        )
        self.assertEqual(list(narrative.score()), original)

    def test_style_pickup_and_bass_wrap_in_a_short_arrangement(self):
        def replay():
            return list(style.score((0, 5), style.PROGRESSION[:3]))

        cues = replay()
        self.assertEqual(next(e.at for e in cues if e.voice == "brush"), 4.25)
        self.assertEqual(next(e.pitch for e in reversed(cues) if e.voice == "bass"), 30)
        self.assertEqual(
            [e for e in cues if e.voice == "keys"],
            [e for e in replay() if e.voice == "keys"],
        )

    def test_drum_hits_and_cut_points_have_distinct_positions(self):
        edits = Path(__file__).resolve().parents[2] / "super-reel" / "edit"
        social = json.loads((edits / "social.json").read_text())
        encore = json.loads((edits / "encore.json").read_text())

        def opening(edit, clip):
            shots = edit["shots"]
            return next(a["end"] for a, b in zip(shots, shots[1:]) if b["clip"] == clip)

        self.assertEqual(opening(social, "life-plate-encore-spring"), 19.2)
        self.assertEqual(social["historyDownbeats"], [20])
        self.assertEqual(encore["historyDownbeats"], [44, 120])
        cut = opening(encore, "life-plate-encore-spring-themes")
        self.assertAlmostEqual(cut * encore["fps"], 3601)
