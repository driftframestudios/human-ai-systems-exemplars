"""The same mismatch has different consequences for the receiver."""

import doctest
import unittest

import pairing as p


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(p))
    return tests


class PairingTest(unittest.TestCase):
    def test_when_the_first_four_calls_reach_the_instrument(self):
        for method, notes, error in (
            (p.shortest, "FACE", False),
            (p.stream, "FACE", True),
            (p.checked, "", True),
        ):
            with self.subTest(method=method):
                take = p.record(method, "FACED", (2, 1, 1, 2))
                self.assertEqual((take.notes, take.mismatch), (notes, error))

    def test_default_only_fills_missing_accents_and_preserves_note_count(self):
        expected = (("C", 2), ("D", 1))
        self.assertEqual(p.record(p.defaults, "CD", (2,)).events, expected)
        self.assertEqual(p.record(p.defaults, "CD", (2, 1, 2)).events, expected)
        self.assertEqual(p.record(p.checked, "CD", (2, 1)).events, expected)
