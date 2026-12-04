import hashlib
import io
import json
import sys
import unittest
import zipfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import v1_full_intake as I

XML=b'''<?xml version="1.0"?><LexicalResource><Lexicon language="tr"><LexicalEntry id="e"><Lemma writtenForm="armut" partOfSpeech="n"/><Sense id="s" synset="kenet-TUR10_0000001-n"/></LexicalEntry><LexicalEntry id="f"><Lemma writtenForm="ayva" partOfSpeech="n"/><Sense id="t" synset="kenet-TUR10_0000002-n"/></LexicalEntry><Synset id="kenet-TUR10_0000001-n" partOfSpeech="n" members="e"><Definition>Sulu ve tatli bir meyve</Definition></Synset><Synset id="kenet-TUR10_0000002-n" partOfSpeech="n" members="f"><Definition>Sari renkli sert bir meyve</Definition></Synset></Lexicon></LexicalResource>'''
YAML=b'''00000001-n:\n  definition:\n  - a household tool used to prepare food\n  members:\n  - grater\n  partOfSpeech: n\n00000002-a:\n  definition:\n  - having the quality of being very quiet\n  members:\n  - silent\n  partOfSpeech: a\n'''
class Intake(unittest.TestCase):
    def test_lmf_join(self):
        rows,stats=I.lmf_rows(XML,'k');self.assertEqual([r[3] for r in rows],['armut','ayva']);self.assertEqual(rows[0][2],'kenet-TUR10_0000001-n');self.assertEqual(stats['synsets'],2)
    def test_lmf_wrong_member(self):
        rows,stats=I.lmf_rows(XML.replace(b'members="e"',b'members="f"'),'k');self.assertEqual([r[3] for r in rows],['ayva']);self.assertEqual(stats['unconfirmed_senses'],1)
    def test_lmf_entity_rejected(self):
        with self.assertRaises(ValueError):I.lmf_rows(b'<!DOCTYPE a [<!ENTITY x "bad">]>'+XML,'k')
    def test_yaml_all_pos(self):
        rows,stats=I.yaml_rows(YAML,'o');self.assertEqual([r[3] for r in rows],['grater','silent']);self.assertEqual(stats['synsets'],2)
    def test_yaml_duplicate(self):
        with self.assertRaises(ValueError):I.yaml_rows(YAML+YAML,'o')
    def test_yaml_wrong_pos(self):
        with self.assertRaises(ValueError):I.yaml_rows(YAML.replace(b'partOfSpeech: a',b'partOfSpeech: n'),'o')
    def test_yaml_invalid_definition(self):
        rows,stats=I.yaml_rows(YAML.replace(b'a household tool used to prepare food',b'42'),'o');self.assertEqual(len(rows),1)
    def test_exact_hash_and_tree_pin(self):
        raw=b'abc'; pin=I.git_blob(raw);d={'bytes':3,'sha256':hashlib.sha256(raw).hexdigest(),'git_blob_sha1':pin,'expected_git_blob_sha1':pin,'expected_bytes':3,'upstream_path':'x'}
        I.check_member(raw,d,{'x':{'sha':pin,'size':3,'type':'blob'}})
        with self.assertRaises(ValueError):I.check_member(b'abd',d,{'x':{'sha':pin,'size':3,'type':'blob'}})
        with self.assertRaises(ValueError):I.check_member(raw,d,{'x':{'sha':'0'*40,'size':3,'type':'blob'}})
    def test_oewn_manifest_tree_fields(self):
        raw=b'abc';pin=I.git_blob(raw);d={'bytes':3,'sha256':hashlib.sha256(raw).hexdigest(),'git_blob_sha1':pin,'upstream_path':'x'}
        self.assertTrue(I.check_member(raw,d,{'x':{'sha':pin,'size':3,'type':'blob'}}))
    def test_prior_exact(self):
        old=[{'id':'a','row':['tr','x','r','foo','clue'],'decision':'deferred','editorialReason':'reason'}];new=[{'id':'b'}];self.assertEqual(I.extend_ledger(old,new)[:1],old)
        with self.assertRaises(ValueError):I.extend_ledger(old,[{'id':'a'}])
    def test_license_gate(self):
        self.assertEqual(I.license_state('tr'),'license-hold');self.assertEqual(I.license_state('en'),'notice-required')
        self.assertFalse(I.can_export({'row':['tr'],'gate':'review-required','decision':'approved-general','licenseState':'license-hold'}))
        self.assertFalse(I.can_export({'row':['en'],'gate':'review-required','decision':'pending','licenseState':'notice-required'}))
    def test_synset_equivalence(self):
        self.assertEqual(I.sense_identity('tr','kenet-TUR10_0000001-n'),I.sense_identity('tr','TUR10-0000001'))
if __name__=='__main__':unittest.main()
