"""Reassemble connector bytes from ordered JSONL chunks, fail closed.

Manifest: schema, key, gitBlob, bytes, sha256. Chunks: offset, data (strict
base64). Every byte and the independent pinned Git blob must match before
writing a new file. No downloads, network credentials, or publication.
"""
import argparse
import base64
import binascii
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile
import bulk_lexical_review as Q


def assemble(manifest, chunks):
    if not isinstance(manifest, dict) or set(manifest) != {'schema','key','gitBlob','bytes','sha256'} or type(manifest['schema']) is not int or manifest['schema'] != 1:
        raise ValueError('Invalid carrier manifest')
    key=manifest['key']; size=manifest['bytes']; sha=manifest['sha256']; blob=manifest['gitBlob']
    if not isinstance(key,str) or key not in Q.B.SOURCES or type(size) is not int or not 0 < size <= 64*1024*1024 or not isinstance(sha,str) or not re.fullmatch(r'[0-9a-f]{64}',sha) or not isinstance(blob,str) or blob != Q.B.SOURCES[key][1].split(':')[1]:
        raise ValueError('Invalid size, digest or pinned source')
    raw=bytearray()
    for chunk in chunks:
        if not isinstance(chunk,dict) or set(chunk)!={'offset','data'} or type(chunk['offset']) is not int or chunk['offset']!=len(raw) or not isinstance(chunk['data'],str):
            raise ValueError('Invalid or non-contiguous chunk')
        try: data=base64.b64decode(chunk['data'],validate=True)
        except (binascii.Error,ValueError) as exc: raise ValueError('Invalid base64 chunk') from exc
        if not data or base64.b64encode(data).decode('ascii')!=chunk['data'] or len(data)>size-len(raw): raise ValueError('Non-canonical or oversized chunk')
        raw.extend(data)
    if len(raw)!=size or hashlib.sha256(raw).hexdigest()!=sha: raise ValueError('Incomplete or corrupted carrier')
    Q.verify_blob(raw,key)
    return bytes(raw)


def write_verified(manifest,chunks,path):
    raw=assemble(manifest,chunks);path=Path(path)
    # Atomic exclusive publication: link cannot replace an existing target.
    fd,tmp=tempfile.mkstemp(prefix='.carrier-',dir=path.parent)
    try:
        with os.fdopen(fd,'wb') as out: out.write(raw);out.flush();os.fsync(out.fileno())
        os.link(tmp,path)
    finally: os.unlink(tmp)
    return Q.verify_blob(raw,manifest['key'])


def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('manifest',type=Path);p.add_argument('chunks',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
    with a.chunks.open(encoding='utf-8') as f: print(json.dumps(write_verified(json.loads(a.manifest.read_text()),(json.loads(line) for line in f),a.output)))

if __name__=='__main__':main()
