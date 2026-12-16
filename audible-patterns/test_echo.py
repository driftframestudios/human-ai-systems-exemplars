"""Check which arrangement the musician hears after a targeted eviction."""

import doctest
import unittest

import echo


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(echo))
    return tests


class Replay(unittest.TestCase):
    def test_removing_one_ending_keeps_the_other_available(self):
        takes = {t.scene: t for t in echo.plan()}
        kept = takes["remove"]
        self.assertTrue(kept.hit)
        self.assertEqual(kept.events()[-1], (12, "Db"))
        self.assertFalse(takes["rebuild"].hit)
        self.assertEqual(takes["rebuild"].events()[-1], (12, "Gb"))
        self.assertTrue(takes["return"].hit)
        self.assertEqual(takes["return"].notes, takes["opening"].notes)
        self.assertEqual(dict(takes["rebuild"].after), dict(takes["second"].after))
