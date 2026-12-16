"""Replay the two edits a listener can distinguish."""

import doctest
import unittest

import chords


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(chords))
    return tests


class ChordOwnership(unittest.TestCase):
    def test_a_private_first_chord_and_a_shared_ending(self):
        scenes = {s.name: s for s in chords.plan()}

        def notes(name, ms):
            scene = scenes[name]
            return tuple(
                [n for at, _, _, n in chords.phrase(track) if at == ms]
                for track in (scene.base, scene.take)
            )

        self.assertEqual(notes("lower", 500), ([63], [63]))
        self.assertEqual(notes("split", 500), ([64], [64]))
        self.assertEqual(scenes["split"].shared, (False, True))
        self.assertEqual(notes("edit", 500), ([64], [63]))
        self.assertEqual(notes("edit", 2250), ([], []))
        self.assertEqual(notes("append", 2250), ([65], [65]))
