"""Which parts survive a revision change or a missed entry?"""

import doctest
import unittest

import harmony


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(harmony))
    return tests


class Entry(unittest.TestCase):
    def test_same_reply_then_a_new_key_and_a_fresh_entry(self):
        bars = {(b.take, b.number): b for b in harmony.plan()}
        self.assertEqual(bars["A", 3].reply, bars["B", 3].reply)
        self.assertEqual(bars["A", 5].pitches(0), (60, 64))
        self.assertEqual(bars["B", 3].status, "stale")
        self.assertEqual(bars["B", 5].pitches(0), (62, None))
        self.assertEqual(bars["B", 9].status, "late")
        self.assertEqual(bars["B", 12].pitches(0), (66, None))
        self.assertEqual(bars["B", 13].pitches(0), (62, 66))

    def test_approval_expires_if_the_lead_changes_before_entry(self):
        lead = harmony.Lead(7, "C")
        reply = harmony.suggest(lead, 5)
        self.assertIsNone(harmony.cue(lead, reply, 4, approved=False))
        queued = harmony.cue(lead, reply, 4, approved=True)
        self.assertEqual(harmony.enter(harmony.Lead(8, "D"), queued, 5), ())
