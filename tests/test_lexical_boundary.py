"""N policy: short embedded collisions require exact reviewed exceptions."""
import hashlib, sys, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
import build_lexical_pack as B

class BoundaryTests(unittest.TestCase):
    def test_unreviewed_embedded_still_rejected(self):
        self.assertTrue(B.boundary_answer_leak('city','Electricity in a wire','en'))
        self.assertTrue(B.boundary_answer_leak('kat','Dikkat gerektiren bir iş','tr'))
    def test_explicit_short_collision(self):
        self.assertFalse(B.boundary_answer_leak('city','Electricity in a wire','en',{'ELECTRICITY'}))
        self.assertFalse(B.boundary_answer_leak('kat','Dikkat gerektiren bir iş','tr',{'DİKKAT'}))
    def test_no_approval_for_direct_or_inflected(self):
        for w,c,l,approved in [('city','City and cities','en',{'CITY','CITIES'}),('kitap','Kitabı açmak','tr',{'KİTABI'}),('hak','Hakların korunması','tr',{'HAKLARIN'}),('leaf','Leaves on a branch','en',{'LEAVES'}),('oda','Odaya girmek','tr',{'ODAYA'})]:
            with self.subTest(w=w): self.assertTrue(B.boundary_answer_leak(w,c,l,approved))
    def test_no_unrelated_or_long_approval(self):
        self.assertTrue(B.boundary_answer_leak('city','Electricity in a wire','en',{'ELECTRIC'}))
        self.assertTrue(B.boundary_answer_leak('table','A vegetable on display','en',{'VEGETABLE'}))
        self.assertTrue(B.boundary_answer_leak('book','A bookcase full of stories','en',{'BOOKCASE'}))
    def test_turkish_inflection_plural_and_buffer(self):
        for w,c in [('gül','Güllerin kokusu'),('oda','Odaya giriş'),('su','Suyun akışı'),('hak','Hakkını almak'),('ağız','Ağzından çıkan söz')]:
            with self.subTest(w=w): self.assertTrue(B.boundary_answer_leak(w,c,'tr'))
    def test_unicode_and_punctuation(self):
        self.assertTrue(B.boundary_answer_leak('gül','GU\u0308L!','tr',{'GÜL'}))
        self.assertTrue(B.boundary_answer_leak('city','CITIES’ streets','en',{'CITIES'}))
    def test_approved_token_does_not_hide_another(self):
        self.assertTrue(B.boundary_answer_leak('city','Electricity and Cityscape','en',{'ELECTRICITY'}))
        self.assertTrue(B.boundary_answer_leak('kat','Dikkat, kat!','tr',{'DİKKAT'}))
    def test_frozen_outputs(self):
        for v in 'KLM':
            raw=(ROOT/f'tools/kd05{v.lower()}-reviewed.tsv').read_bytes()
            self.assertEqual(B.build(raw,hashlib.sha256(raw).hexdigest(),v).encode(),(ROOT/f'app/src/main/assets/js/clue-data-kd05{v.lower()}.js').read_bytes())
    def test_reviewed_source_bound_approval(self):
        raw=(ROOT/'tools/kd05n-reviewed.tsv').read_bytes()
        sha='7d1740e3b911e5fc5f76766eb289b280172d6a6b9c411bf5c627e732e7f790fc'
        self.assertEqual(B.build(raw,sha,'N').encode(),(ROOT/'app/src/main/assets/js/clue-data-kd05n.js').read_bytes())
        rows=B.validated_rows(raw.decode(),'N')
        self.assertEqual([sum(r[0]==l for r in rows) for l in ['tr','en']],[122,47])
        self.assertEqual(sum(B.upper(w,l) in B.upper(c,l) for l,_,w,c in rows),4)
        with self.assertRaises(ValueError): B.validated_rows(raw.decode().replace('02676145-n','02676146-n'),'N')
        with self.assertRaises(ValueError): B.validated_rows(raw.decode().replace('on its face','on its face, ace'),'N')
    def test_n_prior_quality_gate(self):
        import json,subprocess
        rows=B.validated_rows((ROOT/'tools/kd05n-reviewed.tsv').read_text(),'N')
        script="const C=require('./app/src/main/assets/js/clue-crossword.js');console.log(JSON.stringify(['tr','en'].flatMap(l=>C.catalog(l,'mixed-v12').map(e=>[l,e.sourceId,e.answer,e.clue]))));"
        prior=json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT,text=True))
        self.assertEqual(B.near_clue_conflicts(rows,prior),[])
        existing={(l,B.upper(w,l)) for l,_,w,_ in prior}
        self.assertFalse(any((l,B.upper(w,l)) in existing for l,_,w,_ in rows))
if __name__=='__main__': unittest.main()
