"""Offline source intake for KD-02. Output is a review queue, never a live game catalog."""
import argparse
import hashlib
import json
import re
from pathlib import Path

PATTERNS={'en':r'[A-Z]{3,8}', 'tr':r'[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{3,8}'}

def turkish_words(text):
    words=set()
    for line in text.splitlines():
        word=re.split(r'\s+\[',line,maxsplit=1)[0].strip()
        if re.fullmatch(r'[abcçdefgğhıijklmnoöprsştuüvyz]{3,8}',word):
            words.add(word.translate(str.maketrans({'i':'İ','ı':'I'})).upper())
    return sorted(words)

def english_words(scowl,cmu):
    def stems(text,split):
        words=set()
        for line in text.splitlines():
            word=split(line)
            if re.fullmatch(r'[a-z]{3,8}',word):words.add(word.upper())
        return words
    dictionary=stems(scowl,lambda line:re.split(r'[/\s]',line,maxsplit=1)[0])
    pronunciation=stems(cmu,lambda line:line.split(maxsplit=1)[0] if line.strip() else '')
    return sorted(dictionary&pronunciation)

def candidate_manifest(language,words,sources):
    if language not in PATTERNS or not isinstance(words,list) or words!=sorted(set(words)) or not all(re.fullmatch(PATTERNS[language],w) for w in words):
        raise ValueError('Invalid candidate word list')
    if not sources or any(not isinstance(s.get('name'),str) or not re.fullmatch(r'[0-9a-f]{64}',s.get('sha256','')) for s in sources):
        raise ValueError('Invalid source metadata')
    return {'schema':1,'language':language,'status':'review-required','count':len(words),'sources':sources,'words':words}

def source(path,expected):
    raw=path.read_bytes();actual=hashlib.sha256(raw).hexdigest()
    if actual!=expected:raise ValueError('Source SHA256 mismatch: '+path.name)
    return raw.decode('utf-8'),{'name':path.name,'sha256':actual}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('language',choices=['en','tr']);p.add_argument('source',type=Path);p.add_argument('sha256');p.add_argument('output',type=Path)
    p.add_argument('--cmu',type=Path);p.add_argument('--cmu-sha256')
    a=p.parse_args();first,meta=source(a.source,a.sha256);sources=[meta]
    if a.language=='en':
        if not a.cmu or not a.cmu_sha256:p.error('English intake requires both spelling and pronunciation sources')
        second,meta=source(a.cmu,a.cmu_sha256);sources.append(meta);words=english_words(first,second)
    else:
        if a.cmu or a.cmu_sha256:p.error('CMU is English only')
        words=turkish_words(first)
    result=candidate_manifest(a.language,words,sources)
    a.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f"{result['language']}: {result['count']} review-required candidates")

if __name__=='__main__':main()
