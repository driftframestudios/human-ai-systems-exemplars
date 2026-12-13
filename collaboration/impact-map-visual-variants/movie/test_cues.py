"""Check the music against the edit before generating a movie."""

import doctest
import json
import unittest
from pathlib import Path
from unittest.mock import patch

import movie_clock
import render_movie as narrative
import render_style_cycle_movie as style


def load_tests(loader, tests, pattern):
    for module in (movie_clock, narrative):
        tests.addTests(doctest.DocTestSuite(module))
    return tests


class CueTest(unittest.TestCase):
    def test_brush_leads_the_first_handoff(self):
        for module, mix, brush, compose, pickup in (
            (narrative, "StereoMix", "brush_wave", narrative.generate_soundtrack, 3.0),
            (style, "Mix", "brush", style.generate_score, 4.25),
        ):
            with (
                self.subTest(film=module.__name__),
                patch.object(module, mix),
                patch.object(module, brush) as sound,
            ):
                recording = compose()
                first = next(
                    call
                    for call in recording.add.call_args_list
                    if call.args[0] is sound.return_value
                )
                self.assertEqual(first.args[1], pickup)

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
