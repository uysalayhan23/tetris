"""Pinned alternative Turkish intake, strictly research-only; no asset writes."""
import argparse,csv,gzip,hashlib,io,json,re,unicodedata,zipfile
from pathlib import Path
from collections import Counter
PINS={'dictionary':'dff47e45f6b7d744d9cb5145ea0a8cf12d2f577eb68f84835385f40b8aefff7e'}
PINS['context']='40ea0ab35b357e1ec17ca5cfa794123c9fb87b32c2de8763a8b567d1dfd57ea1'
TOKEN=re.compile('[abcçdefgğhıijklmnoöprsştuüvyz]{2,30}')
POS=set('noun verb adj adv pron det conj intj prep postp particle'.split())
EXCLUDED=set('slang vulgar offensive derogatory archaic obsolete dated historical dialectal rare poetic euphemistic form-of alt-of'.split())
def norm(s):return unicodedata.normalize('NFC',s.strip()).translate(str.maketrans({'I':'ı','İ':'i'})).casefold()
def valid(s):return s==norm(s) and bool(TOKEN.fullmatch(s))
def require(ok,msg):
    if not ok:raise ValueError(msg)
def digest(b):return hashlib.sha256(b).hexdigest()
def verify(p,pin):
    h=digest(p.read_bytes());require(h==pin,'Archive pin mismatch')
    with zipfile.ZipFile(p) as z:
        names=z.namelist();require(len(names)==len(set(names)) and sum(i.file_size for i in z.infolist())<200_000_000,'ZIP limits')
        require(all(not n.startswith('/') and '\\' not in n and '..' not in Path(n).parts for n in names),'Unsafe path')
        sums={}
        for line in z.read('SHA256SUMS').decode().splitlines():
            d,n=line.split('  ',1);require(n not in sums and bool(re.fullmatch('[a-f0-9]{64}',d)),'Bad manifest');sums[n]=d
        require(set(sums)==set(names)-{'SHA256SUMS'},'Incomplete manifest')
        for n,d in sums.items():require(digest(z.read(n))==d,'Member mismatch '+n)
        require(z.testzip() is None,'CRC')
    return {'sha256':h,'crc':len(names),'manifest':len(sums)}
def ranks(raw):
    result={};count=0
    for row in csv.DictReader(io.StringIO(raw.decode()),delimiter='\t'):
        count+=1;require(int(row['rank'])==count,'Rank sequence');w=row['lemma']
        if valid(w):result.setdefault(w,count)
    return result,count
def extract(x,ranking):
    w=x.get('word','');p=x.get('pos');out=[]
    if x.get('lang_code')!='tr' or p not in POS or w not in ranking:return out
    for i,s in enumerate(x.get('senses',[])):
        if set(s.get('tags',[]))&EXCLUDED or s.get('form_of') or s.get('alt_of'):continue
        gs=s.get('glosses') or []
        if not gs or not isinstance(gs[-1],str):continue
        g=' '.join(gs[-1].split());ng=' '.join(norm(g).split())
        if len(ng)<12:continue
        out.append((w,ng,g,p,i))
    return out
def screen(w,g):
    if w in norm(g):return 'possible-answer-leak'
    if len(g)>180 or len(g.split())<3:return 'length-review'
    return 'editorial-review'
def run(a,b,out):
    proof_b=verify(b,PINS['context']);proof_a=verify(a,PINS['dictionary']);out.mkdir(parents=True,exist_ok=False)
    with zipfile.ZipFile(b) as z:
        require(json.loads(z.read('MANIFEST.json'))['paired_archive']['sha256']==proof_a['sha256'],'Pair mismatch')
        raw=z.read('raw/shiberu/tr-frequency-2026.tsv');require(gzip.decompress(z.read('raw/shiberu/tr-frequency-2026.tsv.gz'))==raw,'Rank gzip mismatch');ranking,total=ranks(raw)
    rows={};counts=Counter()
    with zipfile.ZipFile(a) as z:
        official=z.read('raw/trwiktionary-20261201-pages-articles.xml.bz2');require(hashlib.sha1(official).hexdigest()=='7cc127eaa2807925405ec9ef8e28b3ec3ab40964','Publisher SHA1 mismatch');del official
        with gzip.GzipFile(fileobj=z.open('raw/kaikki-tr-raw-wiktextract-data.jsonl.gz')) as stream:
            for line in stream:
                counts['jsonl']+=1;x=json.loads(line)
                for w,ng,g,p,i in extract(x,ranking):
                    k=(w,ng)
                    if k in rows:continue
                    ident=digest(json.dumps(['wikt-20261002',w,ng],ensure_ascii=False,separators=(',',':')).encode())
                    rows[k]={'id':ident,'word':w,'definition':g,'pos':p,'rank':ranking[w],'line':counts['jsonl'],'senseIndex':i,'source':'https://tr.wiktionary.org/wiki/'+w,'sourceSnapshot':'2026-10-02','licenseState':'notice-pending','decision':'pending','gate':screen(w,g)}
    ordered=sorted(rows.values(),key=lambda r:(r['rank'],r['id']))
    with (out/'candidates.jsonl').open('w') as f:
        for r in ordered:f.write(json.dumps(r,ensure_ascii=False)+'\n')
    report={'archives':[proof_a,proof_b],'rankRows':total,'jsonlRows':counts['jsonl'],'uniquePairs':len(rows),'uniqueWords':len({r['word'] for r in ordered}),'top15000Pairs':sum(r['rank']<=15000 for r in ordered),'top15000Words':len({r['word'] for r in ordered if r['rank']<=15000}),'gates':dict(Counter(r['gate'] for r in ordered)),'approved':0,'exportAllowed':False,'kenet':'license-hold','tatoeba':'archive verified; not imported'}
    (out/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('dictionary',type=Path);p.add_argument('context',type=Path);p.add_argument('out',type=Path);a=p.parse_args();run(a.dictionary,a.context,a.out)
