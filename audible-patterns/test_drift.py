"""Distinguish accumulated work from an isolated missed deadline."""

import doctest
import unittest

import drift


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(drift))
    return tests


class ClockTest(unittest.TestCase):
    def test_an_overrun_delays_the_hit_until_ready_then_recovers(self):
        takes = {scene.name: scene.hits for scene in drift.plan()}
        self.assertEqual(takes["before"][-1], 4550)
        self.assertEqual(takes["after"][-1], 4375)
        self.assertEqual(takes["stall"][2:5], (1250, 2050, 2500))
        self.assertEqual(drift.fixed([800, 600, 25]), [0, 800, 1400, 1875])
