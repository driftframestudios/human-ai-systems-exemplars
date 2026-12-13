"""A different order shifts the fill. The downbeat stays put."""

import doctest
import unittest

import breakbeat
from order import plan


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(breakbeat))
    return tests


class Breakbeat(unittest.TestCase):
    def test_last_swap_moves_the_roll_and_preserves_the_groove(self):
        before, after = [breakbeat.hits(s, 0) for s in plan()[-2:]]
        self.assertEqual([h.ms for h in before if h.edited], [600, 700, 800, 900])
        self.assertEqual([h.ms for h in after if h.edited], [500, 600, 700, 800])
        self.assertEqual(
            [h for h in before if not h.edited], [h for h in after if not h.edited]
        )
