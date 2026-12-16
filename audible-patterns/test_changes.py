"""A merge keeps the uncontested notes and gives beat five a policy."""

import doctest
import unittest

import changes


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(changes))
    return tests


class Merging(unittest.TestCase):
    def test_replace_a_whole_part_or_resolve_one_beat(self):
        scenes = {s.name: s.mix for s in changes.plan()}
        self.assertEqual(scenes["replace"], ((), (), (), (76,), (), (), (74,)))
        for name, fifth in (
            ("merge", (72,)),
            ("conflict", (72,)),
            ("right", (79,)),
            ("left", (72,)),
            ("stack", (72, 79)),
        ):
            with self.subTest(name=name):
                self.assertEqual(scenes[name], ((), (69,), (), (76,), fifth, (), (74,)))
