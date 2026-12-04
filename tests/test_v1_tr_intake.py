import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import v1_tr_intake as T
class Intake(unittest.TestCase):
    def test_turkish_case(self):self.assertEqual(T.norm('Iİ'),'ıi');self.assertFalse(T.valid('Ankara'))
    def test_rank(self):self.assertEqual(T.ranks(b'rank\tlemma\n1\telma\n'),({'elma':1},1))
    def test_bad_rank(self):
        with self.assertRaises(ValueError):T.ranks(b'rank\tlemma\n2\telma\n')
    def test_extract(self):
        x={'word':'elma','lang_code':'tr','pos':'noun','senses':[{'glosses':['bir meyve türü']},{'glosses':['başka bir meyve'],'tags':['form-of']}]};self.assertEqual(len(T.extract(x,{'elma':1})),1);x['lang_code']='en';self.assertEqual(T.extract(x,{'elma':1}),[])
    def test_leak(self):self.assertEqual(T.screen('elma','elmalı bir yemek'),'possible-answer-leak')
