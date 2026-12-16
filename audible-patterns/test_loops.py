"""Check the pickup into the return, where a bar reset would lose the ninth note."""

import doctest
import unittest

import loops


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(loops))
    return tests


class LoopReturn(unittest.TestCase):
    def test_the_opening_note_splits_then_the_players_reset(self):
        film = loops.plan()
        race = film[96:]
        self.assertEqual(race[63].notes, (1, 1))
        self.assertEqual(race[64].notes, (1, 2))
        self.assertEqual(race[72].notes, (8, 1))
        self.assertEqual(race[80].notes, (1, 1))
        self.assertEqual(film[0].notes, (1, 1))
