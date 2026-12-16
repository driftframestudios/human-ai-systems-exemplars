"""A headline number can survive an audible edit."""

import doctest
import unittest

import delays


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(delays))
    return tests


class Timing(unittest.TestCase):
    def test_the_same_mean_can_hide_a_different_entrance(self):
        scenes = {s.name: s.delays for s in delays.plan()}
        even, late = scenes["steady"], scenes["spike"]
        self.assertEqual(delays.mean(even), delays.mean(late))
        self.assertEqual(delays.starts(even), (60, 685, 1310, 1935))
        self.assertEqual(delays.starts(late), (0, 625, 1490, 1875))
        self.assertEqual(delays.starts(scenes["move"]), (0, 865, 1250, 1875))

    def test_a_first_match_would_drop_the_last_beat(self):
        final = delays.plan()[-1].delays
        self.assertEqual(delays.peaks(final), [2, 4])
        self.assertEqual(delays.starts(final), (0, 745, 1250, 1995))
