"""Rebuild frozen source name records. Requires Babel 2.18.0 / CLDR 47 and pinned Linguist selection TSV."""
import argparse,json,re,hashlib
from pathlib import Path
import babel
from babel import Locale
from babel.core import get_global

EXCLUDE_LANG={'und','mul','mis','zxx','root','art','afa','alg','apa','bat','ber','bnt','cai','cau','cel','cmc','cpe','cpf','cpp','crp','cus','dra','gem','ine','ira','iro','khi','kro','map','mkh','mno','mun','nai','nic','nub','oto','paa','phi','pra','roa','sal','sem','sgn','sio','sit','sla','smi','son','ssa','tai','tup','tut','wak','wen','ypk','znd'}
EXCLUDE_REGION={'ZZ','XA','XB','EU','EZ','QO','UN'}
def select_names(lang,kind):
    pat=r'[A-Z]{3,8}' if lang=='en' else r'[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{3,8}'
    upper=lambda w:w.upper() if lang=='en' else w.translate(str.maketrans({'i':'İ','ı':'I'})).upper()
    names=getattr(Locale(lang),kind)
    return [[k,v] for k,v in sorted(names.items()) if (re.fullmatch(r'[a-z]{2,3}',k) and k not in EXCLUDE_LANG if kind=='languages' else re.fullmatch(r'[A-Z]{2}',k) and k not in EXCLUDE_REGION) and re.fullmatch(pat,upper(v))]

def build(tsv):
    if babel.__version__!='2.18.0' or get_global('cldr').get('version')!='47':raise ValueError('Use pinned Babel 2.18.0 / CLDR 47')
    tech=[r.split('|') for r in tsv.splitlines() if r]
    if len({r[0].upper() for r in tech})!=len(tech) or len({r[1].lower() for r in tech})!=len(tech):raise ValueError('Duplicate tech record')
    data={l:{k:select_names(l,k) for k in ('languages','territories')} for l in ('en','tr')}
    data['technology']=tech
    return '/* Frozen KD-05C source data; licenses/cldr-NOTICE.txt and linguist-NOTICE.txt. */\n(function(root){const data='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';if(typeof module===\'object\'&&module.exports)module.exports=data;if(root)root.CrystalClueDataKD05C=data;})(globalThis);\n'
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('technology',type=Path);p.add_argument('output',type=Path);a=p.parse_args();a.output.write_text(build(a.technology.read_text()),encoding='utf-8');print(hashlib.sha256(a.output.read_bytes()).hexdigest())
