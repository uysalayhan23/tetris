"""Bounded, lossless connector LZSS transport; never downloads or publishes game data.

Manifest contains the R raw source pin plus codec, packedBytes and packedSha256.
Ordered chunks carry canonical base64 of the compressed stream. Each group has
one flag byte, LSB first; clear bit is one literal, set bit is 16-bit BE distance
and length-minus-3 (minimum match length 4). Overlapping references are allowed.
The raw file is written only after both byte counts, both SHA256s and Git SHA1
match. This does not approve any lexical record for release.
"""
import argparse,base64,binascii,hashlib,json,re
from pathlib import Path
import upstream_carrier as R
import bulk_lexical_review as Q
LIMIT=64*1024*1024
RAW_FIELDS={'schema','key','gitBlob','bytes','sha256'}

def decode(packed,size):
    if not isinstance(packed,bytes) or type(size) is not int or not 0<size<=LIMIT or not 0<len(packed)<=LIMIT:
        raise ValueError('Invalid compressed stream bounds')
    raw=bytearray(); i=0
    while i<len(packed):
        flags=packed[i];i+=1
        if len(raw)==size or i==len(packed):raise ValueError('Empty or trailing flag group')
        for bit in range(8):
            if len(raw)==size:
                if i!=len(packed) or flags>>bit:raise ValueError('Trailing data or unused flags')
                return bytes(raw)
            if i==len(packed):raise ValueError('Truncated compressed stream')
            if flags&(1<<bit):
                if i+3>len(packed):raise ValueError('Truncated match')
                dist=(packed[i]<<8)|packed[i+1];length=packed[i+2]+3;i+=3
                if not 0<dist<=len(raw) or length<4 or length>size-len(raw):raise ValueError('Invalid match distance or size')
                for _ in range(length):raw.append(raw[-dist])
            else:raw.append(packed[i]);i+=1
    if len(raw)!=size:raise ValueError('Incomplete raw data')
    return bytes(raw)

def assemble(manifest,chunks):
    if not isinstance(manifest,dict) or set(manifest)!=RAW_FIELDS|{'codec','packedBytes','packedSha256'} or manifest['codec']!='lzss-v1' or type(manifest['schema']) is not int or manifest['schema']!=1:
        raise ValueError('Invalid compressed carrier manifest')
    key=manifest['key'];size=manifest['bytes'];packed_size=manifest['packedBytes'];digest=manifest['packedSha256'];raw_digest=manifest['sha256']
    if not isinstance(key,str) or key not in Q.B.SOURCES or manifest['gitBlob']!=Q.B.SOURCES[key][1].split(':')[1] or type(size) is not int or not 0<size<=LIMIT or type(packed_size) is not int or not 0<packed_size<=LIMIT or not isinstance(digest,str) or not re.fullmatch('[0-9a-f]{64}',digest) or not isinstance(raw_digest,str) or not re.fullmatch('[0-9a-f]{64}',raw_digest):
        raise ValueError('Invalid carrier pin or bounds')
    packed=bytearray()
    for row in chunks:
        if not isinstance(row,dict) or set(row)!={'offset','data'} or type(row['offset']) is not int or row['offset']!=len(packed) or not isinstance(row['data'],str):raise ValueError('Invalid chunk offset')
        try:part=base64.b64decode(row['data'],validate=True)
        except (ValueError,binascii.Error) as e:raise ValueError('Invalid base64') from e
        if not part or base64.b64encode(part).decode()!=row['data'] or len(part)>packed_size-len(packed):raise ValueError('Noncanonical or oversized chunk')
        packed.extend(part)
    if len(packed)!=packed_size or hashlib.sha256(packed).hexdigest()!=digest:raise ValueError('Packed byte count or digest mismatch')
    raw=decode(bytes(packed),size)
    if hashlib.sha256(raw).hexdigest()!=raw_digest:raise ValueError('Raw SHA256 mismatch')
    Q.verify_blob(raw,key)
    return raw

def write_verified(manifest,chunks,path):
    raw=assemble(manifest,chunks)
    return R.write_verified({k:manifest[k] for k in RAW_FIELDS},({'offset':i,'data':base64.b64encode(raw[i:i+3072]).decode()} for i in range(0,len(raw),3072)),path)

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('manifest',type=Path);p.add_argument('chunks',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
    with a.chunks.open(encoding='utf-8') as f:print(json.dumps(write_verified(json.loads(a.manifest.read_text()),(json.loads(line) for line in f),a.output)))
if __name__=='__main__':main()
