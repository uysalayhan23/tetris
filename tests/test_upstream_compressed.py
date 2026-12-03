"""Lossless bounded LZ carrier, source pin and fail-closed publication."""
import base64,hashlib,sys,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
import bulk_lexical_review as Q
try: import upstream_compressed as S
except ImportError: S=None
RAW=b'abcabcabc!'; PACK=bytes([8])+b'abc'+bytes([0,3,3])+b'!'
PIN=hashlib.sha1(b'blob 10\0'+RAW).hexdigest()
def fixture():
 return {'schema':1,'codec':'lzss-v1','key':'aile','gitBlob':PIN,'bytes':len(RAW),'sha256':hashlib.sha256(RAW).hexdigest(),'packedBytes':len(PACK),'packedSha256':hashlib.sha256(PACK).hexdigest()},[{'offset':i,'data':base64.b64encode(PACK[i:i+3]).decode()} for i in range(0,len(PACK),3)]
class Compressed(unittest.TestCase):
 def setUp(self):self.assertIsNotNone(S,'compressed carrier missing');self.pin=patch.dict(Q.B.SOURCES,{'aile':('tr','kenet:'+PIN+':',r'TUR10-\d{7}')});self.pin.start();self.addCleanup(self.pin.stop)
 def test_exact(self):self.assertEqual(S.assemble(*fixture()),RAW)
 def test_offset(self):
  m,c=fixture();c[1]['offset']=0
  with self.assertRaises(ValueError):S.assemble(m,c)
 def test_corruption(self):
  m,c=fixture();c[0]['data']='AAAA'
  with self.assertRaises(ValueError):S.assemble(m,c)
 def test_missing(self):
  m,c=fixture();c.pop()
  with self.assertRaises(ValueError):S.assemble(m,c)
 def test_bad_distance(self):
  with self.assertRaises(ValueError):S.decode(bytes([1,0,1,1]),4)
 def test_overrun(self):
  with self.assertRaises(ValueError):S.decode(PACK,9)
 def test_trailing_or_unused_flag(self):
  for p in (PACK+b'\x00',bytes([128])+b'a'):
   with self.assertRaises(ValueError):S.decode(p,10 if p.startswith(PACK) else 1)
 def test_no_overwrite(self):
  m,c=fixture()
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'out';S.write_verified(m,c,p);self.assertEqual(p.read_bytes(),RAW)
   with self.assertRaises(FileExistsError):S.write_verified(m,c,p)
   c.pop();q=Path(d)/'other'
   with self.assertRaises(ValueError):S.write_verified(m,c,q)
   self.assertFalse(q.exists())
if __name__=='__main__':unittest.main()
