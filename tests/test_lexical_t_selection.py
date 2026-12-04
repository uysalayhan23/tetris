"""Recovered T selection; verifies offline gates, not editorial correctness."""
import hashlib, json, subprocess, sys, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; sys.path.insert(0,str(ROOT/'tools'))
import build_lexical_pack as B
import bulk_lexical_review as R
class Selection(unittest.TestCase):
 def test_recovered_selection(self):
  raw=(ROOT/'tools/kd05t-reviewed.tsv').read_bytes()
  digest='7d9ae30a865f5b614b7e784d5afeb421f70ff421a79074419976e7cea5f90b48'
  self.assertEqual(hashlib.sha256(raw).hexdigest(),digest)
  rows=B.validated_rows(raw.decode(),'T')
  self.assertEqual(len(rows),267)
  self.assertEqual(sum(r[0]=='tr' for r in rows),129)
  self.assertIn('CrystalClueDataKD05T',B.build(raw,digest,'T'))
 def test_baseline(self):
  raw=(ROOT/'tools/kd05t-reviewed.tsv').read_text()
  js="const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v18').map(e=>[l,e.sourceId,e.answer,e.clue]))))"
  old=json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT))
  accepted,rejected=R.screen([l.split('\t') for l in raw.splitlines()],old)
  self.assertEqual(len(old),4123)
  self.assertEqual(rejected,[])
  self.assertEqual(len(accepted),267)
