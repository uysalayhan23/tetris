"""Reconstruct GitHub connector UTF-8 blob responses streamed as JSON lines.

Each chunk is {"offset": UTF-8 byte offset, "content": text}; null terminates
a single transfer. Require a trusted Git blob pin before publishing the file.
This adapter does not select vocabulary or change the game catalog.
"""
import argparse
import codecs
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import tempfile
import urllib.request

MAX_BYTES=64*1024*1024
MAX_RECORD=200_000

def receive(stream, path, git_blob, *, max_bytes=MAX_BYTES):
    if not re.fullmatch(r'[0-9a-f]{40}',git_blob):
        raise ValueError('invalid Git blob pin')
    target=Path(path)
    if not 0 <= max_bytes <= MAX_BYTES:
        raise ValueError('invalid size limit')
    size=0
    sha256=hashlib.sha256()
    temporary=None
    try:
        with tempfile.NamedTemporaryFile(dir=target.parent, prefix='.connector-', delete=False) as output:
            temporary=output.name
            while True:
                line=stream.readline(MAX_RECORD+1)
                if not line or len(line)>MAX_RECORD or not line.endswith('\n'):
                    raise ValueError('missing or oversized connector record')
                row=json.loads(line)
                if row is None:
                    break
                if (not isinstance(row,dict) or row.keys()!={'offset','content'} or
                    type(row['offset']) is not int or row['offset']!=size or
                    not isinstance(row['content'],str) or not row['content']):
                    raise ValueError('invalid connector chunk')
                raw=row['content'].encode('utf-8',errors='strict')
                size+=len(raw)
                if size>max_bytes:
                    raise ValueError('connector blob exceeds size limit')
                output.write(raw)
                sha256.update(raw)
            output.flush()
            os.fsync(output.fileno())
        git_sha=hashlib.sha1(b'blob %d\0'%size)
        with open(temporary,'rb') as source:
            for block in iter(lambda:source.read(65536),b''):
                git_sha.update(block)
        if git_sha.hexdigest()!=git_blob:
            raise ValueError('Git blob pin mismatch; output not published')
        os.link(temporary,target)
        return {'gitBlob':git_blob,'bytes':size,'sha256':sha256.hexdigest()}
    finally:
        if temporary is not None:
            os.unlink(temporary)

class _JsonRecords:
    def __init__(self, records):
        self.records=iter(records)

    def readline(self, _limit):
        return next(self.records,'')

def receive_github_blob(repository, path, git_blob, *, opener=urllib.request.urlopen, block_size=16_384):
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*/[A-Za-z0-9_.-]+',repository) or repository.split('/')[1] in {'.','..'}:
        raise ValueError('invalid GitHub repository')
    if not re.fullmatch(r'[0-9a-f]{40}',git_blob):
        raise ValueError('invalid Git blob pin')
    if not 1 <= block_size <= 16_384:
        raise ValueError('invalid download chunk size')
    request=urllib.request.Request(
        f'https://api.github.com/repos/{repository}/git/blobs/{git_blob}',
        headers={'Accept':'application/vnd.github.raw+json','User-Agent':'KristalKralligi-upstream-import/1'},
    )

    def records(response):
        decoder=codecs.getincrementaldecoder('utf-8')()
        offset=0
        for raw in iter(lambda:response.read(block_size),b''):
            content=decoder.decode(raw,final=False)
            if content:
                yield json.dumps({'offset':offset,'content':content},ensure_ascii=True)+'\n'
                offset+=len(content.encode('utf-8'))
        decoder.decode(b'',final=True)
        yield 'null\n'

    with opener(request,timeout=30) as response:
        return receive(_JsonRecords(records(response)),path,git_blob)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('git_blob')
    parser.add_argument('destination',type=Path)
    parser.add_argument('--github-repository',help='read the pinned public repository Git blob directly instead of stdin')
    args=parser.parse_args()
    try:
        if args.github_repository:
            result=receive_github_blob(args.github_repository,args.destination,args.git_blob)
        else:
            result=receive(sys.stdin,args.destination,args.git_blob)
        print(json.dumps(result,sort_keys=True))
    except (OSError, ValueError) as error:
        parser.exit(1,f'connector transfer failed: {error}\n')

if __name__=='__main__':
    main()

