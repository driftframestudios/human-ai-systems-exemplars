"""Changing a draft revision alone would silently undo the bass edit."""

import doctest
import unittest
from dataclasses import replace

import revisions
from revisions import Deck, Take, plan, save


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(revisions))
    return tests


class RevisionCheck(unittest.TestCase):
    def test_reapply_only_the_intended_track(self):
        cuts = {s.name: s for s in plan()}
        self.assertEqual(cuts["lost"].live.bass, (1,))
        self.assertEqual(cuts["reject"].live, Take(2, (1, 4, 6), (2, 5)))
        self.assertEqual(cuts["again"].live, Take(3, (1, 4, 6), (2, 3, 5)))

        # A third editor saves in the gap between preparing and submitting the retry.
        retry = cuts["reapply"]
        deck = Deck(retry.live)
        self.assertTrue(save(deck, replace(deck.live, lead=(3, 6))))
        self.assertFalse(save(deck, retry.draft))
        self.assertEqual(deck.live, Take(3, (1, 4, 6), (3, 6)))

        with self.assertRaises(ValueError):
            revisions.reapply(cuts["open"].live, deck.live, cuts["reject"].draft)
