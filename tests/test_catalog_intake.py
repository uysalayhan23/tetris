"""KD-02 source intake tests. These test lexical form, not clue accuracy."""
import importlib.util
import unittest
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'tools/catalog_intake.py'
class CatalogIntakeTests(unittest.TestCase):
    def setUp(self):
        spec=importlib.util.spec_from_file_location('catalog_intake',p)
        self.m=importlib.util.module_from_spec(spec);spec.loader.exec_module(self.m)
    def test_turkish_letters_and_duplicates(self):
        self.assertEqual(self.m.turkish_words('ışık [P:Noun]\niş [P:Noun]\nişçi\nışık\nIŞIK\nâlem\nçok uzun\nçığ\nçığ [P:Adj]\n123\n'),['IŞIK','ÇIĞ','İŞÇİ'])
    def test_english_two_sources_required(self):
        self.assertEqual(self.m.english_words('6\ncat/A\nCat\ndog\nbook\nbook/S\nother\n','cat K AE1 T\ndog D AO1 G\nbook(2) B UH1 K\nbook B UH1 K\nother(2) AH1 DH ER0\n'),['BOOK','CAT','DOG'])
    def test_unapproved_words_never_marked_playable(self):
        out=self.m.candidate_manifest('tr',['IŞIK'],[{'sha256':'0'*64,'name':'fixture'}]);self.assertEqual(out['status'],'review-required');self.assertEqual(out['words'],['IŞIK']);self.assertNotIn('translation',out);self.assertEqual(out['count'],1)
    def test_reject_invalid_candidate_manifest(self):
        for words in [['IŞIK','IŞIK'],['BAD WORD'],['İŞ']]:
            with self.assertRaises(ValueError):self.m.candidate_manifest('tr',words,[])
if __name__=='__main__':unittest.main()
