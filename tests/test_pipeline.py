import json
import unittest
from pipeline.build import ROOT, GOAL, cell, orient, build


class ReplayTests(unittest.TestCase):
    def test_edges(self):
        self.assertEqual(cell(0, 0), 0)
        self.assertEqual(cell(10, 10), 13)
        self.assertEqual(cell(120, 80), 95)
        self.assertIsNone(cell(-0.1, 39))
        self.assertEqual(orient([4, 20], False), [116, 60])

    def test_duplicate_or_unknown_link(self):
        with self.assertRaises(ValueError):
            build([], [{'event_uuid': 'unknown'}])
        with self.assertRaises(ValueError):
            build([{'id': 1}, {'id': 1}], [])

    def test_equalizer(self):
        match = json.loads((ROOT/'public/replay.json').read_text())
        rows = match['rows']
        shot = next(a for a in rows if a['id'] == GOAL)
        self.assertEqual(shot['score'], [1, 1])
        self.assertEqual(shot['z'], [[34,1,2], [35,1,0], [46,1,1], [47,1,3]])
        self.assertEqual(len(rows), match['report']['actions'])
        self.assertEqual(sum('z' in a for a in rows), match['report']['frames'])
        self.assertEqual(rows[-1]['score'], [1,3])
        self.assertEqual([a['t'] for a in rows if a['i'] in (388,390,391)], [477624,478134,478172])
        for a in rows:
            for zone,b,m in a.get('z',[]):
                self.assertTrue(0<=zone<96 and 0<b+m<=22)
