"""Listen to the candidate that survives each cut."""

import doctest
import unittest

import ending


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(ending))
    return tests


class Retrieval(unittest.TestCase):
    def test_source_order_breaks_a_tie_until_position_matters(self):
        self.assertNotIn("GBDE", ending.cut(4))
        ranked = ending.rank(ending.cut(2))
        self.assertEqual(ranked[:2], ["GBED", "GBDE"])
        self.assertEqual(ending.shared("GBED"), ending.shared("GBDE"))
        self.assertEqual(ending.aligned("GBED"), 2)
        self.assertEqual(ending.aligned("GBDE"), 4)
        heard = {p.label: p.bars for p in ending.plan()}
        self.assertEqual(heard["one"][-1], "GBED")
        self.assertEqual(heard["two"][0], "GBDE")
        self.assertEqual(heard["compare"], ("GBED", "GBDE"))
