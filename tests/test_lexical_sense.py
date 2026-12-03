"""Source identity screen: no claim of general semantic equivalence."""
import sys, unittest, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
import build_lexical_pack as B
A='kenet:'+ 'a'*40+':TUR10-1234567'
Z='kenet:'+ 'b'*40+':TUR10-1234567'
class SenseTests(unittest.TestCase):
 def test_cross_blob(self):
  self.assertEqual(len(B.sense_conflicts([['tr',Z,'yürek','Kan dolaşım organı']],[['tr',A,'kalp','Vücutta kan pompalayan organ']])),0) # different lengths
  self.assertEqual(len(B.sense_conflicts([['tr',Z,'keder','Derin ruhsal sıkıntı']],[['tr',A,'üzünt','Acı veren duygu']])),1)
 def test_same_answer(self):
  self.assertEqual(B.sense_conflicts([['tr',Z,'kalp','Yeni tanım']],[['tr',A,'KALP','Eski tanım']]),[])
 def test_unknown_namespace(self):
  self.assertEqual(B.sense_conflicts([['tr','other:'+ 'b'*40+':TUR10-1234567','keder','Yeni tanım']],[['tr',A,'üzünt','Eski tanım']]),[])
 def test_different_record(self):
  self.assertEqual(B.sense_conflicts([['tr',Z[:-1]+'8','keder','Yeni tanım']],[['tr',A,'üzünt','Eski tanım']]),[])
 def test_frozen(self):
  for v in 'KLMNO':
   raw=(ROOT/f'tools/kd05{v.lower()}-reviewed.tsv').read_bytes()
   self.assertEqual(B.build(raw,hashlib.sha256(raw).hexdigest(),v).encode(),(ROOT/f'app/src/main/assets/js/clue-data-kd05{v.lower()}.js').read_bytes())
 def test_p_rejects_cross_blob(self):
  raw=('tr\taile\tTUR10-1234567\tkeder\tDerin ruhsal sıkıntı\ntr\tbilim\tTUR10-1234567\tüzgün\tAcı veren duygusal hal\nen\tplant\t12345678-n\tfern\tGreen leafy woodland growth\n').encode()
  with self.assertRaisesRegex(ValueError,'Source sense conflict'): B.build(raw,hashlib.sha256(raw).hexdigest(),'P')
if __name__=='__main__': unittest.main()
