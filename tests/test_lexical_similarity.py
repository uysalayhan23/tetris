"""KD-05L: deterministic, language-aware near-clue quality gate."""
import sys, unittest, json, subprocess, hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import build_lexical_pack as B

class SimilarityTests(unittest.TestCase):
    def test_punctuation_case(self):
        self.assertEqual(B.clue_tokens('  İki, ayrı kelime! ', 'tr'), ('İKİ','AYRI','KELİME'))
    def test_exact_normalized(self):
        self.assertEqual(B.clue_similarity('A wooden object.', 'A wooden object!', 'en'),1)
    def test_near_long(self):
        self.assertGreaterEqual(B.clue_similarity('A person who creates objects from wood', 'A person who creates things from wood', 'en'), .75)
    def test_different(self):
        self.assertLess(B.clue_similarity('A person who creates objects from wood', 'A ship carrying goods across water', 'en'), .75)
    def test_short_not_fuzzy(self):
        self.assertEqual(B.clue_similarity('a red fruit', 'a green fruit','en'),0)
    def test_gate_prior_and_language(self):
        new=[['en','new','carver','A person who creates objects from wood'],['tr','new2','oyma','A person who creates objects from wood']]
        old=[['en','old','maker','A person who creates things from wood']]
        self.assertEqual([(x['answer'],x['otherAnswer']) for x in B.near_clue_conflicts(new,old)],[('carver','maker')])
    def test_same_answer_not_ambiguity(self):
        self.assertEqual(B.near_clue_conflicts([['en','new','maker','A person who creates things from wood']],[['en','old','maker','A person who creates things from wood']]),[])
    def test_within_new(self):
        self.assertEqual(len(B.near_clue_conflicts([['en','one','pear','A sweet fruit.'],['en','two','plum','A sweet fruit!']])),1)

    def test_l_reproducible_and_no_prior_conflicts(self):
        root=Path(__file__).resolve().parents[1]
        raw=(root/'tools/kd05l-reviewed.tsv').read_bytes()
        sha='b2adbfcda1e12e20d2a1d4bedb963d3887adfd51037983ed29a88c1d715063fb'
        self.assertEqual(hashlib.sha256(raw).hexdigest(),sha)
        rows=B.validated_rows(raw.decode())
        self.assertEqual(B.build(raw,sha,'L').encode(),(root/'app/src/main/assets/js/clue-data-kd05l.js').read_bytes())
        script="const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v10').map(e=>[l,e.sourceId,e.answer,e.clue]))));"
        prior=json.loads(subprocess.check_output(['node','-e',script],cwd=root,text=True))
        self.assertEqual(B.near_clue_conflicts(rows,prior),[])
        self.assertEqual(len(rows),180)

    def test_l_rejects_near_clues_but_k_stays_compatible(self):
        raw=('tr\tbilim\tTUR10-1234567\tçamur\tTopraktan yapılan özel bir yapı malzemesi.\n'
             'tr\tbilim\tTUR10-1234568\ttoprak\tTopraktan yapılan özel bir yapı malzemesi!\n'
             'en\tperson\t12345678-n\tcarver\tA person who creates objects from wood\n').replace('toprak\t','beton\t').encode()
        sha=hashlib.sha256(raw).hexdigest()
        with self.assertRaisesRegex(ValueError,'Near-duplicate'): B.build(raw,sha,'L')

if __name__=='__main__': unittest.main()
