"""Listen for the first missing note and the ending that changed."""

import doctest
import unittest

import verses


def load_tests(loader, tests, pattern):
    tests.addTests(doctest.DocTestSuite(verses))
    return tests


class VerseTest(unittest.TestCase):
    def test_a_new_generator_also_needs_a_replayable_source(self):
        self.assertEqual(verses.spent_source("ACD"), ("ACD", ""))
        self.assertEqual(verses.fresh("ACD"), ("ACD", "ACD"))

    def test_the_saved_take_keeps_the_preview_when_the_source_changes(self):
        line = list("DCA")
        self.assertEqual(verses.saved_edit(line), ("DCA", "DCA"))
        self.assertEqual(line, list("DCF"))
        self.assertEqual(verses.live_edit(list("DCA")), ("DCA", "DCF"))
