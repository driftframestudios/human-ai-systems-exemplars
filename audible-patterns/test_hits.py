"""Check the stored pattern after a lost reply and an ID conflict."""

import doctest
import unittest

import hits


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(hits))
    return tests


class Retry(unittest.TestCase):
    def test_a_conflict_keeps_room_for_the_second_command(self):
        takes = {t.scene: t for t in hits.plan()}
        self.assertEqual(takes[hits.Scene.DOUBLE].beats, (2, 4))
        self.assertEqual(takes[hits.Scene.REPLAY].beats, (2,))
        self.assertEqual(takes[hits.Scene.CONFLICT].records, (("K7", ("snare", 2)),))
        self.assertEqual(takes[hits.Scene.SECOND].reply, 4)
        self.assertEqual(takes[hits.Scene.FULL].reply, 2)
        self.assertEqual(takes[hits.Scene.FULL].beats, (2, 4))
