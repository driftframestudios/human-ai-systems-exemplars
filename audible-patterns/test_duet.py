"""A missed answer can leave the total duration unchanged."""

import doctest
import unittest
from unittest.mock import patch

import duet


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(duet))
    return tests


class Duet(unittest.TestCase):
    def test_moving_the_answer_keeps_both_voices_and_the_kick(self):
        bars = duet.arrange()
        calls = {}
        for step, voice in duet.events(bars):
            calls.setdefault(step, []).append(voice)
        self.assertEqual(calls[96], ["guitar", "kick"])
        self.assertEqual(calls[97], ["pluck"])
        self.assertEqual(calls[128], ["guitar", "pluck", "kick"])
        self.assertNotIn(129, calls)
        self.assertEqual(calls[152], ["guitar", "pluck", "kick"])

    def test_the_picture_follows_a_missing_answer(self):
        def exclusive(slot, guitar, plucks):
            if slot in guitar:
                yield "guitar"
            elif slot in plucks:
                yield "pluck"

        bars = duet.arrange()
        with patch.object(duet, "voices", exclusive):
            self.assertEqual(bars[12].sounding().plucks, (1, 4, 7))
            self.assertEqual(bars[16].sounding().plucks, ())
            self.assertEqual(bars[16].sounding().guitar, (0, 3, 6))
