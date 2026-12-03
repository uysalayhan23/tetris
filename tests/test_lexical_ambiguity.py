"""KD-05O conservative short clue review; not semantic disambiguation."""
import hashlib,sys,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
import build_lexical_pack as B
class AmbiguityTests(unittest.TestCase):
 def test_generic(self):
  self.assertTrue(B.short_clue_risk('tr','Bir tür araç'))
  self.assertTrue(B.short_clue_risk('en','A kind of object'))
 def test_specific(self):
  self.assertFalse(B.short_clue_risk('tr','Deniz yüzeyinden olan yükseklik'))
  self.assertFalse(B.short_clue_risk('en','A slowly moving mass of ice'))
 def test_repetition(self):
  self.assertTrue(B.short_clue_risk('en','A tool, tool, tool'))
 def test_conflict(self):
  old=[['en','old','clay','A fine mineral powder']]
  new=[['en','new','dust','Fine mineral powder']]
  self.assertEqual(len(B.short_clue_conflicts(new,old)),1)
 def test_no_conflict_different_length_or_language(self):
  old=[['en','old','clay','A fine mineral powder'],['tr','old2','toz','Fine mineral powder']]
  self.assertEqual(B.short_clue_conflicts([['en','new','chalk','Fine mineral powder']],old),[])
 def test_distinct_clues(self):
  self.assertEqual(B.short_clue_conflicts([['en','new','snow','Frozen water crystals']],[['en','old','hail','Frozen water pellets']]),[])
 def test_frozen(self):
  for v in 'KLMN':
   raw=(ROOT/f'tools/kd05{v.lower()}-reviewed.tsv').read_bytes()
   self.assertEqual(B.build(raw,hashlib.sha256(raw).hexdigest(),v).encode(),(ROOT/f'app/src/main/assets/js/clue-data-kd05{v.lower()}.js').read_bytes())
 def test_o_selection_and_baseline(self):
  import subprocess,json
  raw=(ROOT/'tools/kd05o-reviewed.tsv').read_bytes()
  self.assertEqual(B.build(raw,hashlib.sha256(raw).hexdigest(),'O').encode(),(ROOT/'app/src/main/assets/js/clue-data-kd05o.js').read_bytes())
  rows=B.validated_rows(raw.decode(),'O')
  prior=json.loads(subprocess.check_output(['node','-e',"const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v13').map(e=>[l,e.sourceId,e.answer,e.clue]))));"],cwd=ROOT,text=True))
  self.assertEqual(B.short_clue_conflicts(rows,prior),[])
  self.assertEqual(B.near_clue_conflicts(rows,prior),[])
  self.assertTrue(all(not B.short_clue_risk(l,c) for l,_,w,c in rows))
  self.assertEqual([sum(r[0]==l for r in rows) for l in ['tr','en']],[64,29])
 def test_build_rejects_generic(self):
  raw=(ROOT/'tools/kd05o-reviewed.tsv').read_text().replace('Bir maddenin en küçük tanesi','Bir tür araç gereç',1).encode()
  self.assertTrue(B.short_clue_risk('tr','Bir tür araç gereç'))
  with self.assertRaisesRegex(ValueError,'Short clue ambiguity'):B.build(raw,hashlib.sha256(raw).hexdigest(),'O')
if __name__=='__main__': unittest.main()
