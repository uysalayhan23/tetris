"""KD-05M: conservative answer-form leak detection, not a stemmer."""
import sys, unittest, hashlib, json, subprocess
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import build_lexical_pack as B
class InflectionTests(unittest.TestCase):
    def test_turkish_softening(self):
        for w,c in [('kitap','Bir kitabı okumak'),('ağaç','Ağacın dalları'),('kanat','Kanadı olan'),('renk','Rengin tonu'),('çocuk','Çocuğun oyuncağı')]:
            with self.subTest(w=w): self.assertTrue(B.answer_form_leak(w,c,'tr'))
    def test_vowel_drop(self):
        for w,c in [('burun','Burnunun ucu'),('ağız','Ağzına kadar'),('şehir','Şehrin merkezi'),('oğul','Oğluyla birlikte')]:
            with self.subTest(w=w): self.assertTrue(B.answer_form_leak(w,c,'tr'))
    def test_english(self):
        for w,c in [('city','Cities on a map'),('knife','Knives in a drawer'),('leaf','Leaves of a plant'),('child','Children in a group'),('mouse','Mice in a field'),('run','Running on a track')]:
            with self.subTest(w=w): self.assertTrue(B.answer_form_leak(w,c,'en'))
    def test_false_positive_controls(self):
        for w,c,l in [('kitap','Kitabeyle süslenmiş taş','tr'),('ağaç','Ağacık türü','tr'),('renk','Renga adlı şiir biçimi','tr'),('city','Electricity in a wire','en'),('leaf','A gleaming surface','en'),('run','A runway at an airport','en')]:
            with self.subTest(w=w): self.assertFalse(B.answer_form_leak(w,c,l))
    def test_normalization(self):
        self.assertTrue(B.answer_form_leak('ağaç','AĞACIN gölgesi','tr'))
        self.assertTrue(B.answer_form_leak('city',"CITIES’ streets",'en'))
    def test_build_rejects_new_leak_only(self):
        raw=('tr\tbilim\tTUR10-1234567\tkitap\tBir kitabı okumak için kullanılan yer\n'+'en\tperson\t12345678-n\tcarver\tA person who creates objects from wood\n').encode()
        sha=hashlib.sha256(raw).hexdigest()
        self.assertTrue(B.build(raw,sha,'L'))
        with self.assertRaisesRegex(ValueError,'Inflected answer'): B.build(raw,sha,'M')
    def test_frozen_m_reproducible(self):
        root=Path(__file__).resolve().parents[1]
        raw=(root/'tools/kd05m-reviewed.tsv').read_bytes()
        sha='407cd94abf47719c385b3847286f076353d724b7b34d067264bd2d8acd8b9f79'
        self.assertEqual(hashlib.sha256(raw).hexdigest(),sha)
        self.assertEqual(B.build(raw,sha,'M').encode(),(root/'app/src/main/assets/js/clue-data-kd05m.js').read_bytes())
        rows=B.validated_rows(raw.decode())
        self.assertEqual([sum(r[0]==l for r in rows) for l in ['tr','en']],[118,39])
        self.assertFalse(any(B.answer_form_leak(w,c,l) for l,_,w,c in rows))
    def test_m_prior_quality_gate(self):
        root=Path(__file__).resolve().parents[1]
        rows=B.validated_rows((root/'tools/kd05m-reviewed.tsv').read_text())
        script="const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v11').map(e=>[l,e.sourceId,e.answer,e.clue]))));"
        prior=json.loads(subprocess.check_output(['node','-e',script],cwd=root,text=True))
        self.assertEqual(B.near_clue_conflicts(rows,prior),[])
        existing={(l,B.upper(w,l)) for l,_,w,_ in prior}
        self.assertFalse(any((l,B.upper(w,l)) in existing for l,_,w,_ in rows))
if __name__=='__main__': unittest.main()
