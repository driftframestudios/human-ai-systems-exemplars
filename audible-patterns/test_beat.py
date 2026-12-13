"""Listen for a change of order and for the moment a voice runs out."""

import doctest
import unittest

import beat


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(beat))
    return tests


class Scheduling(unittest.TestCase):
    def test_same_requests_reach_different_beats(self):
        takes = {t.scene: t.strikes for t in beat.plan()}
        first, second = takes["before"], takes["after"]
        self.assertEqual([s.player for s in first], ["Keys"] * 6 + ["Horn"] * 2)
        self.assertEqual([s.player for s in second[:4]], ["Keys", "Horn"] * 2)
        self.assertEqual(second[3].ready, ("Keys",))
        for name, expected in (("Keys", "DBAGAD"), ("Horn", "ED")):
            self.assertEqual(
                "".join(s.note for s in second if s.player == name), expected
            )

    def test_empty_and_exhausted_players_yield_their_turn(self):
        parts = {"Rest": "", "Keys": "DA", "Horn": "E", "Bell": "B"}
        turns = list(beat.rotate(parts))
        self.assertEqual(turns[0].ready, ("Horn", "Bell", "Keys"))
        self.assertEqual(turns[2].ready, ("Keys",))
        self.assertEqual(turns[-1], beat.Strike("Keys", "A", ()))
