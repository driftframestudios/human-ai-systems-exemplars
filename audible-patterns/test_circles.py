"""A repeated edit can reach the goal, repeat a state or use its last call."""

import doctest
import unittest

import circles


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(circles))
    return tests


class Stops(unittest.TestCase):
    def test_last_call_can_still_match(self):
        takes = {t.scene: t for t in circles.plan()}
        short = takes["limit"].path
        long = takes["land"].path
        self.assertEqual([s.notes for s in short], [s.notes for s in long[:-1]])
        self.assertEqual(short[-1], circles.Check("AEDF", "limit", 0))
        self.assertEqual(long[-1], circles.Check("EDFA", "match", 0))
        self.assertEqual(takes["finale"].path, long)

    def test_stop_before_starting_another_rotation(self):
        self.assertEqual(
            circles.revise("EDFA", 1, 0), (circles.Check("EDFA", "match", 0),)
        )
        self.assertEqual(
            circles.revise("DFAE", 1, 0), (circles.Check("DFAE", "limit", 0),)
        )
