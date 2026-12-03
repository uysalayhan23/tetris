"""Frozen S selected rows and old-catalogue quality checks, not semantic proof."""
import sys, unittest, json, subprocess, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; sys.path.insert(0,str(ROOT/'tools')); import build_lexical_pack as B
class Selection(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.raw=(ROOT/'tools/kd05s-reviewed.tsv').read_bytes(); cls.rows=B.validated_rows(cls.raw.decode(),'S')
  js="const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v17').map(e=>[l,e.sourceId,e.answer,e.clue]))))"
  cls.old=json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT))
 def test_reproduction(self):
  self.assertEqual(hashlib.sha256(self.raw).hexdigest(),'d3b1ed84533ec495d56f200a762bae85132084b7cd45d844b053c9ab8a270b9d')
  self.assertEqual(B.build(self.raw,hashlib.sha256(self.raw).hexdigest(),'S').encode(),(ROOT/'app/src/main/assets/js/clue-data-kd05s.js').read_bytes())
 def test_against_frozen_mixed(self):
  self.assertEqual(len(self.old),3862);self.assertEqual(len(self.rows),261)
  old={(l,B.upper(w,l)) for l,_,w,_ in self.old};self.assertFalse(old.intersection((l,B.upper(w,l)) for l,_,w,_ in self.rows))
  self.assertFalse(B.sense_conflicts(self.rows,self.old));self.assertFalse(B.near_clue_conflicts(self.rows,self.old));self.assertFalse(B.short_clue_conflicts(self.rows,self.old))
 def test_conflict_negative(self):
  base=[['tr','kenet:'+'a'*40+':TUR10-1234567','keder','Ruhsal sıkıntı']]
  row=['tr','kenet:'+'b'*40+':TUR10-1234567','üzgün','Mutsuz durumda bulunan']
  self.assertEqual(len(B.sense_conflicts([row],base)),1)
if __name__=='__main__':unittest.main()
