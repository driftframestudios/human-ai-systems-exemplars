"""Who waits outside a full queue and who answers on the last tick?"""

import asyncio
import doctest
import unittest

import space


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(space))
    return tests


class FullBuffer(unittest.TestCase):
    def test_a_freed_slot_admits_only_a_waiting_producer(self):
        film = asyncio.run(space.plan())
        self.assertEqual((film[5].waiting, film[5].slots), ("C", ("A", "B")))
        self.assertEqual((film[6].play, film[6].slots), ("A", ("B", "C")))
        self.assertEqual(film[10].dropped, "C")
        self.assertEqual([t.play for t in film[11:14]], ["A", "B", None])
        self.assertEqual(film[15].dropped, "A")
        self.assertEqual([t.play for t in film[16:19]], ["B", "C", None])
        self.assertEqual([t.play for t in film[21:]], ["C", "A", None])
