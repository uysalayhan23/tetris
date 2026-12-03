"""Offline generator regression and malformed selection rejection."""
import hashlib
import sys
import unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'tools'))
from build_lexical_pack import build, validated_rows

class LexicalPackTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.raw = (ROOT/'tools/kd05k-reviewed.tsv').read_bytes()
        cls.sha = 'b2b70a24eff3efb2bd313d15bc71a46db16dae2e9aafe85eaede7275e9aa6cec'
        cls.text = cls.raw.decode('utf-8')

    def test_reproducible_js(self):
        self.assertEqual(build(self.raw, self.sha).encode(), (ROOT/'app/src/main/assets/js/clue-data-kd05k.js').read_bytes())

    def test_bad_hash(self):
        with self.assertRaises(ValueError): build(self.raw+b' ', self.sha)

    def test_count_and_source(self):
        rows = validated_rows(self.text)
        self.assertEqual(sum(r[0]=='tr' for r in rows),157)
        self.assertEqual(sum(r[0]=='en' for r in rows),34)
        self.assertEqual(len({r[1] for r in rows}),191)

    def test_duplicate_record(self):
        with self.assertRaises(ValueError): validated_rows(self.text+self.text.splitlines()[0]+'\n')

    def test_leak_turkish(self):
        with self.assertRaises(ValueError): validated_rows(self.text.replace('Bir kimsenin kendinden büyük olan kız kardeşi','ABLA sözcüğü doğrudan cevap olarak bulunuyor',1))

    def test_invalid_source(self):
        with self.assertRaises(ValueError): validated_rows(self.text.replace('tr\taile\t','en\taile\t',1))

    def test_markup(self):
        with self.assertRaises(ValueError): validated_rows(self.text.replace('Bir kimsenin kendinden büyük olan kız kardeşi','<script>untrusted markup</script>',1))

    def test_control_character(self):
        with self.assertRaises(ValueError): validated_rows(self.text.replace('Bir kimsenin','Bir\u202ekimsenin',1))

    def test_empty_or_missing_language(self):
        with self.assertRaises(ValueError): validated_rows('\n'.join(l for l in self.text.splitlines() if l.startswith('tr\t')))

if __name__=='__main__': unittest.main()
