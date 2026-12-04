"""KD-05Q offline, deterministic review queue. Never publishes to game assets.

Reuse one baseline index throughout the intake; preserve the P quality gates.
Input rows are candidates, not editorial approvals or verified translations.
Raw source parsing is deliberately separate from screening; the CLI verifies
pinned Git blobs before extracting definitions. YAML requires PyYAML.
"""
import argparse
from collections import Counter, defaultdict
import hashlib
import json
from pathlib import Path
import re
import unicodedata
import xml.etree.ElementTree as ET
import build_lexical_pack as B


def sense_key(row):
    lang, src, word, _ = row
    pattern = {'tr':r'kenet:[0-9a-f]{40}:(TUR10-\d{7})', 'en':r'oewn:[0-9a-f]{40}:(\d{8}-n)'}
    match = re.fullmatch(pattern.get(lang, r'(?!)'), src)
    return (lang, match[1], len(B.upper(word, lang))) if match else None


class ReviewIndex:
    def __init__(self, baseline=()):
        self.rows=[]; self.tokens=defaultdict(set); self.short=defaultdict(set); self.senses=defaultdict(list)
        self.answers=set(); self.source_ids=set(); self.clues=set()
        for row in baseline: self.add(row)

    def add(self, row):
        lang, src, word, clue=row; word=B.upper(word,lang); i=len(self.rows)
        counts=Counter(B.clue_tokens(clue,lang)); terms=B.short_clue_terms(lang,clue)
        self.rows.append((list(row),counts,terms))
        self.answers.add((lang,word)); self.source_ids.add(src); self.clues.add((lang,B.upper(clue,lang)))
        for token in counts: self.tokens[lang,token].add(i)
        if 2<=len(terms)<=4:
            for term in terms: self.short[lang,len(word),term].add(i)
        k=sense_key(row)
        if k is not None: self.senses[k].append(i)

    def conflicts(self,row):
        lang,src,word,clue=row; w=B.upper(word,lang); counts=Counter(B.clue_tokens(clue,lang)); terms=B.short_clue_terms(lang,clue)
        candidates=set().union(*(self.tokens.get((lang,t),()) for t in counts))
        near=[]
        for i in sorted(candidates):
            other,oc,_=self.rows[i]
            if B.upper(other[2],lang)==w: continue
            if 2*sum((counts&oc).values()) < .75*(sum(counts.values())+sum(oc.values())): continue
            near.append(other)
        short=[]
        if 2<=len(terms)<=4:
            for i in sorted(set().union(*(self.short.get((lang,len(w),t),()) for t in terms))):
                other,_,ot=self.rows[i]
                if len(terms&ot)>=2: short.append(other)
        k=sense_key(row)
        senses=[self.rows[i][0] for i in self.senses.get(k,())] if k is not None else []
        return (B.near_clue_conflicts([row],near), B.short_clue_conflicts([row],short), B.sense_conflicts([row],senses))



class FastReviewIndex:
    """Same P conflict rules; rare-token necessary condition avoids all-pair scans.

    For nonexact near clues n,m >=5 and min(n,m)/max(n,m)>=.75.
    The multiset overlap is at least ceil(3*(n+m)/8). Choose tokens
    until the total multiplicity of unselected tokens falls below the
    smallest required overlap. Every possible conflicting clue must then
    contain at least one selected token. Exact short clues have their own index.
    """
    def __init__(self, baseline=()):
        self.rows=[]; self.tokens=defaultdict(set); self.exact=defaultdict(list)
        self.short=defaultdict(set); self.senses=defaultdict(list)
        self.answers=set(); self.source_ids=set(); self.clues=set()
        for row in baseline: self.add(row)

    def add(self,row):
        lang,src,w,c=row; w=B.upper(w,lang); i=len(self.rows)
        tokens=B.clue_tokens(c,lang); counts=Counter(tokens)
        terms=frozenset(t for t in tokens if t not in B.SHORT_GENERIC[lang] and any(ch.isalpha() for ch in t))
        self.rows.append((list(row),tokens,counts,terms,w))
        self.answers.add((lang,w));self.source_ids.add(src);self.clues.add((lang,B.upper(c,lang)))
        if tokens:self.exact[lang,tokens].append(i)
        for token in counts:self.tokens[lang,token].add(i)
        if 2<=len(terms)<=4:
            for term in terms:self.short[lang,len(w),term].add(i)
        k=sense_key(row)
        if k is not None:self.senses[k].append(i)

    def conflicts(self,row):
        lang,src,word,clue=row; w=B.upper(word,lang);tokens=B.clue_tokens(clue,lang);n=len(tokens);counts=Counter(tokens)
        terms=frozenset(t for t in tokens if t not in B.SHORT_GENERIC[lang] and any(ch.isalpha() for ch in t))
        exact=set(self.exact.get((lang,tokens),())) if n else set()
        candidates=set(exact)
        if n>=5:
            lo=max(5,(3*n+3)//4);hi=4*n//3
            need=(3*(n+lo)+7)//8;remaining=n
            for t in sorted(counts,key=lambda t:(len(self.tokens.get((lang,t),())),t)):
                if remaining<need:break
                candidates.update(self.tokens.get((lang,t),()))
                remaining-=counts[t]
        near=[]
        for i in sorted(candidates):
            other,ot,oc,_,ow=self.rows[i]
            if ow==w:continue
            if i in exact:score=1.0
            else:
                m=len(ot)
                if n<5 or not lo<=m<=hi:continue
                if 8*sum(min(v,oc.get(t,0)) for t,v in counts.items())<3*(n+m):continue
                score=B.clue_similarity(clue,other[3],lang)
            if score>=.75:near.append({'language':lang,'answer':word,'sourceId':src,'otherAnswer':other[2],'otherSourceId':other[1],'score':round(score,6)})
        short=[]
        if 2<=len(terms)<=4:
            ids=set().union(*(self.short.get((lang,len(w),t),()) for t in terms))
            for i in sorted(ids):
                other,_,_,ot,ow=self.rows[i]
                if ow==w:continue
                shared=len(terms&ot);union=len(terms|ot)
                if shared>=2 and shared/union>=.75:short.append({'language':lang,'answer':word,'sourceId':src,'otherAnswer':other[2],'otherSourceId':other[1],'score':shared/union})
        k=sense_key(row)
        senses=[self.rows[i][0] for i in self.senses.get(k,())] if k is not None else []
        return near,short,B.sense_conflicts([row],senses)

def candidate(row):
    """Single-row version of P syntax rules; no bilingual batch requirement."""
    if len(row)!=5 or not all(isinstance(x,str) for x in row): raise ValueError('field-count')
    lang,key,record,word,clue=row
    if key not in B.SOURCES or B.SOURCES[key][0]!=lang: raise ValueError('source')
    prefix,pattern=B.SOURCES[key][1:]
    if not re.fullmatch(pattern,record) or not re.fullmatch(B.ALPHABET[lang],word): raise ValueError('record-or-answer')
    if not 15<=len(clue)<=240 or clue!=clue.strip() or any(unicodedata.category(c).startswith('C') or c in '<>|`\\' for c in clue): raise ValueError('clue-format')
    if any(unicodedata.normalize('NFC',s)!=s for s in row): raise ValueError('non-nfc')
    src=prefix+record
    if B.boundary_answer_leak(word,clue,lang,B.N_EMBEDDED.get((src,B.upper(word,lang)),())): raise ValueError('answer-leak')
    if B.short_clue_risk(lang,clue): raise ValueError('generic-clue')
    return [lang,src,word,clue]


def screen(rows,baseline,index_factory=ReviewIndex):
    idx=index_factory(baseline); accepted=[]; rejected=[]
    for row in rows:
        try: item=candidate(row)
        except ValueError as e:
            rejected.append({'row':row,'reason':str(e)}); continue
        lang,src,w,c=item
        reason=None; detail=None
        if (lang,B.upper(w,lang)) in idx.answers: reason='existing-answer'
        elif src in idx.source_ids: reason='existing-source-id'
        elif (lang,B.upper(c,lang)) in idx.clues: reason='existing-clue'
        else:
            matches=idx.conflicts(item)
            for name,conflicts in zip(('near-clue','short-clue','source-sense'),matches):
                if conflicts: reason=name; detail=conflicts; break
        if reason:
            rejected.append({'row':row,'reason':reason,'conflicts':detail});continue
        accepted.append(row);idx.add(item)
    return accepted,rejected


def verify_blob(raw,key):
    expected=B.SOURCES[key][1].split(':')[1]
    actual=hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
    if actual!=expected: raise ValueError('Pinned Git blob mismatch: '+key)
    return {'key':key,'gitBlob':actual,'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw)}


def extract_rows(raw,key):
    """All eligible single-word members, definitions unchanged except whitespace.

    All extraction results remain candidates. Missing definitions are excluded.
    """
    lang=B.SOURCES[key][0];rows=[]
    if lang=='tr':
        for syn in ET.fromstring(raw).iter('SYNSET'):
            record=syn.findtext('ID'); clue=syn.findtext('DEF')
            if not record or not clue: continue
            for lit in syn.findall('./SYNONYM/LITERAL'):
                word=(lit.text or '').strip()
                if re.fullmatch(B.ALPHABET[lang],word): rows.append([lang,key,record,word,' '.join(clue.split())])
    else:
        import yaml
        data=yaml.safe_load(raw)
        for record,syn in data.items():
            for clue in syn.get('definition',[]):
                if not isinstance(clue,str): continue
                for word in syn.get('members',[]):
                    if isinstance(word,str) and re.fullmatch(B.ALPHABET[lang],word): rows.append([lang,key,record,word,' '.join(clue.split())])
    return rows


def review_manifest(accepted,rejected,sources):
    return {'schema':1,'status':'review-required','sources':sources,'acceptedForReview':len(accepted),'rejected':len(rejected),'byLanguage':dict(Counter(r[0] for r in accepted)),'rejectionReasons':dict(Counter(r['reason'] for r in rejected))}


def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('baseline',type=Path);p.add_argument('output',type=Path);p.add_argument('--source',nargs=2,action='append',metavar=('KEY','FILE'),required=True)
    a=p.parse_args();old=json.loads(a.baseline.read_text());rows=[];sources=[]
    for key,path in a.source:
        raw=Path(path).read_bytes();sources.append(verify_blob(raw,key));rows.extend(extract_rows(raw,key))
    accepted,rejected=screen(rows,old);a.output.mkdir(parents=True,exist_ok=False)
    (a.output/'review-queue.tsv').write_text(''.join('\t'.join(r)+'\n' for r in accepted),encoding='utf-8');(a.output/'rejections.json').write_text(json.dumps(rejected,ensure_ascii=False,indent=2));manifest=review_manifest(accepted,rejected,sources);(a.output/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2));print(json.dumps(manifest))

if __name__=='__main__':main()
