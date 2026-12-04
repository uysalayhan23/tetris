"""Single-release intake tests; synthetic data here is test-only, never published."""
import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
try:
    import release_lexical_batch as R
except ImportError:
    R = None

TR = ['tr','aile','TUR10-1234567','keder','Yoğun üzüntü veren duygu']
EN = ['en','artifact','02670009-n','abbey','a monastery ruled by an abbot']
ALT = ['tr','aile','TUR10-1234568','keder','Derin ruhsal sıkıntı yaşama']
BASE = {'questions': [], 'general': {'tr': [], 'en': []}}

class ReleaseBatch(unittest.TestCase):
    def setUp(self):
        self.assertIsNotNone(R, 'single-release intake is missing')

    def test_canonical_multiset(self):
        self.assertEqual(R.canonical_digest([TR, EN]), R.canonical_digest([EN, TR]))
        self.assertNotEqual(R.canonical_digest([TR, EN]), R.canonical_digest([TR, EN, TR]))
        expected = hashlib.sha256(('\t'.join(EN)+'\n'+'\t'.join(TR)+'\n').encode()).hexdigest()
        self.assertEqual(R.canonical_digest([TR, EN]), expected)

    def test_id_stable_and_content_bound(self):
        self.assertEqual(R.row_id(TR), R.row_id(list(TR)))
        self.assertNotEqual(R.row_id(TR), R.row_id(ALT))
        with self.assertRaises(ValueError): R.row_id(TR[:-1])

    def test_proof_matches_multiset(self):
        proof = {'rows': 2, 'canonicalSha256': R.canonical_digest([TR, TR]), 'unique': 1}
        self.assertEqual(R.check_extraction([TR, TR], proof), proof['canonicalSha256'])
        with self.assertRaisesRegex(ValueError, 'extraction'): R.check_extraction([TR], proof)
        with self.assertRaisesRegex(ValueError, 'extraction'): R.check_extraction([TR, ALT], proof)

    def test_dedupe_preserves_historical_occurrences(self):
        led = R.make_ledger([(TR,'old-review'),(TR,'old-reject:existing-answer'),(EN,'local-raw')], BASE)
        self.assertEqual(len(led), 2)
        self.assertEqual(led[0]['origins'], ['old-review','old-reject:existing-answer'])
        self.assertEqual(led[0]['gate'], 'review-required')
        self.assertEqual(led[1]['gate'], 'review-required')
        self.assertEqual(led[0]['decision'], 'pending')

    def test_baseline_and_conflicting_candidates(self):
        led = R.make_ledger([(TR,'old-review'),(ALT,'old-review'),(EN,'local-raw')], BASE)
        self.assertEqual([x['gate'] for x in led], ['review-required','rejected','review-required'])
        self.assertEqual(led[1]['reason'], 'existing-answer')
        base = {'questions': [['tr','old','KEDER','Ruhsal sıkıntı']], 'general': {'tr':[], 'en':[]}}
        led = R.make_ledger([(TR,'old-review'),(EN,'local-raw')], base)
        self.assertEqual(led[0]['gate'], 'rejected')

    def test_decisions_explicit_and_immutable(self):
        led = R.make_ledger([(TR,'old-review'),(EN,'local-raw')], BASE)
        d = {'id':led[0]['id'], 'decision':'approved-general', 'reason':'Distinct, everyday meaning'}
        revised = R.apply_decisions(led,[d])
        self.assertEqual(led[0]['decision'],'pending')
        self.assertEqual(revised[0]['decision'],'approved-general')
        self.assertEqual(R.apply_decisions(revised,[d]),revised)
        with self.assertRaises(ValueError): R.apply_decisions(revised,[dict(d,decision='rejected')])
        with self.assertRaises(ValueError): R.apply_decisions(led,[dict(d,id='0'*64)])
        with self.assertRaises(ValueError): R.apply_decisions(led,[dict(d,reason='')])

    def test_cannot_approve_rejected(self):
        led = R.make_ledger([(TR,'old-review'),(ALT,'old-review')], BASE)
        with self.assertRaises(ValueError): R.apply_decisions(led,[{'id':led[1]['id'],'decision':'approved-general','reason':'test'}])

    def test_no_automatic_release_and_general_overlap(self):
        base={'questions': [], 'general': {'tr':['KEDER'], 'en':[]}}
        led=R.make_ledger([(TR,'old-review'),(EN,'local-raw')],base)
        self.assertEqual(R.release_report(led,base)['projectedApproved']['tr']['questions'],0)
        led=R.apply_decisions(led,[{'id':x['id'],'decision':'approved-general','reason':'test'} for x in led])
        report=R.release_report(led,base)
        self.assertEqual(report['projectedApproved']['tr'],{'general':1,'questions':1})
        self.assertEqual(report['projectedApproved']['en'],{'general':1,'questions':1})
        self.assertEqual(report['active']['tr'],{'general':1,'questions':0})
        self.assertFalse(report['exportAllowed'])

    def test_registry_and_raw_pin_fail_closed(self):
        with self.assertRaises(ValueError): R.read_raw('aile', b'wrong blob')
        with self.assertRaises(ValueError): R.read_raw('nonexistent', b'test')

    def test_ledger_replay_cannot_change_row_or_gate(self):
        led=R.make_ledger([(TR,'old-review'),(EN,'local-raw')],BASE)
        decision={'id':led[0]['id'],'decision':'approved-general','reason':'test'}
        old=R.apply_decisions(led,[decision]);self.assertEqual(R.replay_decisions(led,old),old)
        bad=[dict(old[0],row=ALT),old[1]]
        with self.assertRaises(ValueError): R.replay_decisions(led,bad)
        with self.assertRaises(ValueError): R.replay_decisions(led[1:],old)

if __name__ == '__main__': unittest.main()
