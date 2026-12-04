import hashlib, io, json, tempfile, unittest
from pathlib import Path
from tools.upstream_connector_stream import receive, receive_github_blob

RAW = 'ö\nA😀\r\n'.encode()
SHA = hashlib.sha1(b'blob %d\0' % len(RAW) + RAW).hexdigest()

def protocol(chunks, finish=True):
    lines = [json.dumps({'offset': off, 'content': data}, ensure_ascii=True) for off, data in chunks]
    return io.StringIO('\n'.join(lines + (['null'] if finish else [])) + '\n')

class ReceiverTests(unittest.TestCase):
    def test_exact_utf8_and_git_hash(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / 'blob'
            result = receive(protocol([(0,'ö\n'), (3,'A😀\r\n')]), path, SHA)
            self.assertEqual(path.read_bytes(), RAW)
            self.assertEqual(result, {'gitBlob': SHA, 'bytes':len(RAW), 'sha256':hashlib.sha256(RAW).hexdigest()})

    def test_corrupt_incomplete_and_out_of_order_not_published(self):
        variants = [
            protocol([(0,'ö\n'),(4,'A😀\r\n')]),
            protocol([(0,'ö\nA😀\r\n')], False),
            protocol([(0,'o\nA😀\r\n')]),
            protocol([(0,'\ud800')]),
            io.StringIO('{"offset":0,"content":1}\nnull\n'),
            io.StringIO('{"offset":false,"content":"a"}\nnull\n'),
            io.StringIO('{"offset":0,"content":"a","unknown":0}\nnull\n'),
        ]
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'blob'
            for stream in variants:
                with self.subTest(stream=stream.getvalue()), self.assertRaises(ValueError):
                    receive(stream,path,SHA)
                self.assertEqual(list(Path(d).iterdir()),[])

    def test_no_overwrite(self):
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'blob'
            path.write_bytes(b'keep')
            with self.assertRaises(FileExistsError):
                receive(protocol([(0, RAW.decode())]),path,SHA)
            self.assertEqual(path.read_bytes(),b'keep')

    def test_limit_exclusive_and_missing_last_record(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(ValueError):
                receive(protocol([(0, RAW.decode())]),Path(d)/'blob',SHA,max_bytes=len(RAW)-1)
            self.assertEqual(list(Path(d).iterdir()),[])
    def test_github_api_raw_request_and_utf8_split(self):
        calls=[]
        def fake(request,timeout):
            calls.append((request.full_url,request.get_header('Accept'),timeout))
            return io.BytesIO(RAW)
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'blob'
            receive_github_blob('author/repo',path,SHA,opener=fake,block_size=1)
            self.assertEqual(path.read_bytes(),RAW)
            self.assertEqual(calls,[('https://api.github.com/repos/author/repo/git/blobs/'+SHA,
                                     'application/vnd.github.raw+json',30)])
            for repo in ('https://evil.example/r','author/..','user/x?z=1'):
                with self.assertRaises(ValueError):
                    receive_github_blob(repo,path,SHA,opener=fake)
            self.assertEqual(len(calls),1)

    def test_github_truncated_utf8_not_published(self):
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'blob'
            with self.assertRaises(UnicodeDecodeError):
                receive_github_blob('author/repo',path,SHA,opener=lambda *_a,**_k:io.BytesIO(b'\xf0'))
            self.assertFalse(path.exists())

if __name__=='__main__': unittest.main()

