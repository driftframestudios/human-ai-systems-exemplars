"""Replay the comparisons and check which inputs change the decision."""

import doctest
import unittest

import takes


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(takes))
    return tests


class Comparison(unittest.TestCase):
    def test_weight_change_and_single_onset_edit(self):
        scenes = {scene.name: scene for scene in takes.plan()}
        before, after = scenes["before"], scenes["after"]
        self.assertEqual(scenes["pitch"].a, before.a)
        self.assertEqual(takes.leaders(scenes["pitch"].results()), ["A"])
        self.assertEqual(before.results(), {"A": 10, "B": 11})
        self.assertEqual(before.weights, after.weights)
        self.assertEqual(before.phrase[0], after.phrase[0])
        self.assertEqual(
            [
                (x, y)
                for x, y in zip(before.phrase[1], after.phrase[1], strict=True)
                if x != y
            ],
            [(5, 4)],
        )
        self.assertEqual(after.results(), {"A": 12, "B": 11})

    def test_missing_ending_cannot_earn_a_perfect_match(self):
        with self.assertRaises(ValueError):
            takes.score(("FAC", (0, 2, 4)), 1, 2)
