"""Byte-exact carrier verification; never a semantic or release approval."""
import base64, hashlib, json, sys, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import bulk_lexical_review as Q
try:
 import upstream_carrier as R
except ImportError:
 R=None
RAW=b'<SYNSETS>\n<SYNSET><ID>TUR10-1234567</ID><SYNONYM><LITERAL>keder</LITERAL></SYNONYM><DEF>Ruhsal s\xc4\xb1k\xc4\xb1nt\xc4\xb1</DEF></SYNSET>\n</SYNSETS>\n'
SHA=hashlib.sha1(b'blob '+str(len(RAW)).encode()+b'\0'+RAW).hexdigest()
def fixture():
 return {'schema':1,'key':'aile','gitBlob':SHA,'bytes':len(RAW),'sha256':hashlib.sha256(RAW).hexdigest()},[{'offset':i,'data':base64.b64encode(RAW[i:i+13]).decode()} for i in range(0,len(RAW),13)]
class Carrier(unittest.TestCase):
 def setUp(self): self.assertIsNotNone(R,'upstream carrier missing')
 def test_exact(self):
  m,rows=fixture()
  with patch.dict(Q.B.SOURCES,{'aile':('tr','kenet:'+SHA+':',r'TUR10-\d{7}')}): self.assertEqual(R.assemble(m,rows),RAW)
 def test_corruption(self):
  m,rows=fixture();rows[0]['data']=base64.b64encode(b'X'*13).decode()
  with self.assertRaises(ValueError):R.assemble(m,rows)
 def test_reorder(self):
  m,rows=fixture();rows[0],rows[1]=rows[1],rows[0]
  with self.assertRaises(ValueError):R.assemble(m,rows)
 def test_missing(self):
  m,rows=fixture();rows.pop()
  with self.assertRaises(ValueError):R.assemble(m,rows)
 def test_duplicate(self):
  m,rows=fixture();rows.insert(1,rows[0])
  with self.assertRaises(ValueError):R.assemble(m,rows)
 def test_bad_base64(self):
  m,rows=fixture();rows[0]['data']+='!'
  with self.assertRaises(ValueError):R.assemble(m,rows)
 def test_wrong_pin_even_with_consistent_manifest(self):
  m,rows=fixture()
  with self.assertRaises(ValueError):R.assemble(m,rows)
 def test_no_overwrite_or_partial_output(self):
  m,rows=fixture()
  with tempfile.TemporaryDirectory() as d:
   path=Path(d)/'out';path.write_bytes(b'old')
   with patch.dict(Q.B.SOURCES,{'aile':('tr','kenet:'+SHA+':',r'TUR10-\d{7}')}):
    with self.assertRaises(FileExistsError):R.write_verified(m,rows,path)
   self.assertEqual(path.read_bytes(),b'old');path.unlink();rows.pop()
   with self.assertRaises(ValueError):R.write_verified(m,rows,path)
   self.assertFalse(path.exists())
if __name__=='__main__':unittest.main()
