"""Listen for the reversal when a delay crosses the midpoint."""

import doctest
import unittest

import order


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(order))
    return tests


class EditOrder(unittest.TestCase):
    def test_the_same_swap_can_advance_or_postpone_a_note(self):
        scenes = {s.name: s for s in order.plan()}
        self.assertEqual(scenes["first"].times, (460, 500, 600))
        self.assertEqual(scenes["reverse"].times, (460, 560, 500))
        self.assertEqual(scenes["second"].times, (560, 500, 600))
        self.assertEqual(scenes["cross"].times, (560, 660, 750))
        self.assertEqual(scenes["finish"].times, scenes["reverse"].times)
