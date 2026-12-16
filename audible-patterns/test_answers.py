"""Follow the actual waiting items through the edit and the empty rests."""

import doctest
import unittest

import answers


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(answers))
    return tests


class Answers(unittest.TestCase):
    def test_replacing_the_middle_call_keeps_the_outer_phrases(self):
        film = answers.plan()
        self.assertEqual([t.left for t in film[4:8]], ["A", "B", "C", None])
        self.assertEqual([t.right for t in film[8:12]], ["C", "B", "A", None])
        self.assertEqual(film[7].stack, ("A", "B", "C"))
        self.assertEqual(
            [(t.left, t.right) for t in film[13:16]],
            [("A", "C"), ("D", "D"), ("C", "A")],
        )
        self.assertEqual(film[18].queue, ("B", "C", "D"))
        self.assertEqual(film[18].stack, ("A", "B", "D"))
