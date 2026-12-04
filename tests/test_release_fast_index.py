"""Exact differential checks for the release pool's rare-token index."""
import json, random, subprocess, sys, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import bulk_lexical_review as Q
import build_lexical_pack as B

class FastIndex(unittest.TestCase):
    def setUp(self):
        self.assertTrue(hasattr(Q,'FastReviewIndex'),'release fast index missing')

    def test_exact_short_and_length_boundaries(self):
        old=[['en','a','ledge','a narrow shelf'],['en','b','shelf','a narrow shelf'],['en','c','stone','a smooth hard mass of rock'],['en','d','rock','a hard mass of rock'],['en','e','cliff','a very very very high rock face'],['tr','kenet:'+'a'*40+':TUR10-1234567','keder','Ruhsal sıkıntı içinde kalma']]
        fast=Q.FastReviewIndex(old);slow=Q.ReviewIndex(old)
        for r in [['en','z','sill','a narrow shelf'],['en','z','pebble','a smooth hard mass of rock'],['en','z','boulder','a very very high rock face'],['en','z','crag','a smooth hard rock'],['tr','kenet:'+'b'*40+':TUR10-1234567','üzgün','Ruhsal sıkıntı içinde bulunma'],['en','z','thing','']]:
            self.assertEqual(fast.conflicts(r),slow.conflicts(r));fast.add(r);slow.add(r)

    def test_random_repetitions_and_order(self):
        rng=random.Random(741);rows=[];fast=Q.FastReviewIndex();slow=Q.ReviewIndex()
        vocab='the a and stone smooth hard rock glass narrow long small'.split()
        for i in range(220):
            n=rng.randrange(1,15);tokens=rng.choices(vocab,k=n)
            if i%5==0 and rows:
                tokens=rows[rng.randrange(len(rows))][3].split();tokens.insert(rng.randrange(len(tokens)+1),'stone')
            r=['en',str(i),'answer'+str(i%19),' '.join(tokens)]
            self.assertEqual(fast.conflicts(r),slow.conflicts(r),r);rows.append(r);fast.add(r);slow.add(r)

    def test_real_baseline_and_selection(self):
        js="const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v18').map(e=>[l,e.sourceId,e.answer,e.clue]))))"
        old=json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT));raw=(ROOT/'tools/kd05t-reviewed.tsv').read_text();rows=B.validated_rows(raw,'T')[::13]
        slow=Q.ReviewIndex(old);fast=Q.FastReviewIndex(old)
        for row in rows:
            self.assertEqual(fast.conflicts(row),slow.conflicts(row),row);slow.add(row);fast.add(row)

    def test_screen_rejects_exactly(self):
        rows=[['tr','aile','TUR10-1234567','keder','Yoğun üzüntü veren duygu'],['tr','aile','TUR10-1234568','keder','Ruhsal sıkıntı içinde kalma'],['en','artifact','02670009-n','abbey','a monastery ruled by an abbot'],['en','artifact','02670010-n','church','a monastery ruled by an abbot']]
        self.assertEqual(Q.screen(rows,[],index_factory=Q.FastReviewIndex),Q.screen(rows,[]))

if __name__=='__main__':unittest.main()
