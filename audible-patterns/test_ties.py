"""Listen for the tied hit and the next one after the switch."""

import doctest
import unittest

import ties


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(ties))
    return tests


class QueueTest(unittest.TestCase):
    def test_beat_precedes_arrival_and_each_hit_keeps_its_sound(self):
        self.assertEqual(ties.LATER.order, ((3, "switch"), (3, "hit"), (7, "hit")))
        self.assertEqual(ties.LATER.hits, ((3, "echo"), (7, "echo")))
        self.assertEqual(ties.REVERSE.hits, ((3, "dry"), (7, "echo")))
        self.assertEqual(ties.NAME.hits, ties.REVERSE.hits)
