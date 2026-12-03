"""KD-05Q bulk review queue: differential quality and provenance tests."""
import json,sys,subprocess,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import build_lexical_pack as B
try:
 import bulk_lexical_review as Q
except ImportError:
 Q=None
A='kenet:'+'a'*40+':TUR10-1234567'; Z='kenet:'+'b'*40+':TUR10-1234567'
class Bulk(unittest.TestCase):
 def setUp(self): self.assertIsNotNone(Q,'bulk reviewer missing')
 def test_cross_blob(self):
  q=Q.ReviewIndex([['tr',A,'keder','Ruhsal sıkıntı içinde kalma']]);self.assertEqual(q.conflicts(['tr',Z,'üzgün','Neşesiz ve mutsuz durumda bulunan'])[2],B.sense_conflicts([['tr',Z,'üzgün','Neşesiz ve mutsuz durumda bulunan']],[['tr',A,'keder','Ruhsal sıkıntı içinde kalma']]))
 def test_differential_real(self):
  js="const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v14').map(e=>[l,e.sourceId,e.answer,e.clue]))))"
  old=json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT));rows=B.validated_rows((ROOT/'tools/kd05p-reviewed.tsv').read_text(),'P');q=Q.ReviewIndex(old)
  for r in rows:
   self.assertEqual(q.conflicts(r),(B.near_clue_conflicts([r],old),B.short_clue_conflicts([r],old),B.sense_conflicts([r],old)));q.add(r);old.append(r)
 def test_exact_short_and_reordered(self):
  old=[['en','a','ledge','A narrow shelf'],['en','b','stone','a smooth hard mass of rock'],['tr',A,'keder','Ruhsal sıkıntı içinde kalma']];q=Q.ReviewIndex(old)
  for r in [['en','c','shelf','a narrow shelf'],['en','d','pebble','a hard smooth mass of rock'],['tr',Z,'üzgün','Mutsuz durumda bulunma'],['en','e','ledge','A narrow shelf']]:
   self.assertEqual(q.conflicts(r),(B.near_clue_conflicts([r],old),B.short_clue_conflicts([r],old),B.sense_conflicts([r],old)))
 def test_rejection_does_not_poison(self):
  rows=[['tr','aile','TUR10-1234567','keder','Ruhsal sıkıntı içinde kalma'],['tr','aile','TUR10-1234568','keder','Yoğun üzüntü veren duygu'],['tr','aile','TUR10-1234568','üzgün','Neşesiz ve mutsuz durumda bulunan']];accepted,rejected=Q.screen(rows,[]);self.assertEqual([r[3] for r in accepted],['keder','üzgün']);self.assertEqual(len(rejected),1)
 def test_no_new_leak_exception(self):
  rows=[['en','artifact','02676145-n','ace','A card showing a single face'],['en','artifact','02676146-n','ace','A card showing a single face'],['tr','aile','TUR10-1234567','kitap','Kitabın kapağı']];accepted,rejected=Q.screen(rows,[]);self.assertEqual(len(accepted),1);self.assertEqual(len(rejected),2)
 def test_invalid_rows(self):
  accepted,rejected=Q.screen([['tr','object','09200000-n','kalem','Yazı yazmaya yarayan araç'],['en','object','x','rock','Hard mineral material'],['en','object','09200000-n','stone','a thing of a kind']],[]);self.assertFalse(accepted);self.assertEqual(len(rejected),3)
 def test_blob_pin(self):
  with self.assertRaisesRegex(ValueError,'blob'):Q.verify_blob(b'not a pinned source','aile')
 def test_queue_is_not_publication(self):
  self.assertEqual(Q.review_manifest([],[],[] )['status'],'review-required')
 def test_xml_extract_members(self):
  raw=b'<SYNSETS><SYNSET><ID>TUR10-1234567</ID><SYNONYM><LITERAL>keder<SENSE>1</SENSE></LITERAL><LITERAL>uzuntu<SENSE>2</SENSE></LITERAL></SYNONYM><DEF>Ruhsal   sikinti icinde kalma</DEF></SYNSET><SYNSET><ID>TUR10-1234568</ID><SYNONYM><LITERAL>kalem</LITERAL></SYNONYM></SYNSET></SYNSETS>'
  self.assertEqual(Q.extract_rows(raw,'aile'),[['tr','aile','TUR10-1234567','keder','Ruhsal sikinti icinde kalma'],['tr','aile','TUR10-1234567','uzuntu','Ruhsal sikinti icinde kalma']])
 def test_yaml_extract_members(self):
  raw=b'01234567-n:\n  definition:\n  - a useful tool for\n    gardening\n  members:\n  - rake\n  - garden tool\n'
  self.assertEqual(Q.extract_rows(raw,'artifact'),[['en','artifact','01234567-n','rake','a useful tool for gardening']])
 def test_frozen_all(self):
  import hashlib
  for v in 'KLMNOPQ':
   raw=(ROOT/f'tools/kd05{v.lower()}-reviewed.tsv').read_bytes();self.assertEqual(B.build(raw,hashlib.sha256(raw).hexdigest(),v).encode(),(ROOT/f'app/src/main/assets/js/clue-data-kd05{v.lower()}.js').read_bytes())
if __name__=='__main__':unittest.main()
