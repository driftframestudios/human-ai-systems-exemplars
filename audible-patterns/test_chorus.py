"""Check that saving a scene preserves the edit the audience should hear."""

import doctest
import unittest
from itertools import pairwise

import chorus


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(chorus))
    return tests


class MixerTest(unittest.TestCase):
    def test_returning_from_the_same_solo_exposes_the_shared_edit(self):
        scenes = chorus.plan()
        returns = [
            (a.audible_lead, b.audible_lead, b.bass)
            for a, b in pairwise(scenes)
            if a.playing == "solo" and b.playing == "chorus"
        ]
        self.assertEqual(returns, [(0, 0, 1), (0, 1, 1), (0, 1, 1)])
