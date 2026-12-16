"""Compare the counterfactual notes against the same drum grid."""

import doctest
import unittest

import lesson


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(lesson))
    return tests


class Lesson(unittest.TestCase):
    def test_same_downbeat_can_hide_a_missing_note(self):
        theme = list(lesson.THEME)
        cues = lesson.plan(theme)
        self.assertEqual(cues[71].pitch, 78)  # 17.75 s, one step early
        self.assertEqual(cues[72].pitch, 73)
        self.assertEqual(cues[120].pitch, 78)  # both cycles meet again
        self.assertEqual(cues[127].pitch, 77)  # restored note at 31.75 s
        theme.pop()
        self.assertEqual(cues, lesson.plan())
        with self.assertRaises(ValueError):
            lesson.plan(set(range(66, 74)))
