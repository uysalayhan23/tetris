"""Recovery AE: pinned Turkish Wiktionary-derived, separately licensed editorial preview.
Usage: python tools/v1_recovery_preview_ad.py RAW_ZIP RANK_ZIP OLD_CATALOG OPTIONS PICKS LEDGER OUTPUT
No remote writes. The rank is a screening signal only. No final editorial/legal certification.
"""
import json,zipfile,gzip,hashlib,re,sys,csv,io,collections
from pathlib import Path
from v1_tr_intake import norm,PINS
from v1_recovery_preview_b import upper,clean
ROOT=Path(__file__).resolve().parents[1]
def sha(b):return hashlib.sha256(b).hexdigest()
def dump(p,v):p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n')
def main():
 raw,rank,oldpath,optpath,picks,ledgerpath,out=map(Path,sys.argv[1:]);out.mkdir(parents=True,exist_ok=True)
 assert sha(raw.read_bytes())==PINS['dictionary'] and sha(rank.read_bytes())==PINS['context']
 old=json.loads(oldpath.read_text());options=json.loads(optpath.read_text());prior=json.loads(ledgerpath.read_text());oldrows=[r for rs in old['tr'].values() for r in rs];used={r['answer'] for r in oldrows};clues={norm(clean(r['clue'])) for r in oldrows};new=[];held=[];chosen={};evidence={};screen={};
 with zipfile.ZipFile(rank) as z:ranks={x['lemma']:int(x['rank']) for x in csv.DictReader(io.StringIO(z.read('raw/shiberu/tr-frequency-2026.tsv').decode()),delimiter='\t')}
 for line in picks.read_text().splitlines():
  i,kind,clue=line.split('\t',2);r=options[int(i)];a=r['answer'];k=norm(clean(clue));reason=None
  if a in {v['answer'] for rr in chosen.values() for v,_,_ in rr}:reason='duplicate-answer-in-new-category'
  elif (a in used)!=r['alternate']:reason='alternate-answer-mismatch'
  elif k in clues:reason='existing-clue'
  elif norm(r['word']) in k:reason='answer-leak'
  elif not re.fullmatch('[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{3,8}',a):reason='length-alphabet'
  elif kind not in ('general','science'):reason='unclassified'
  if reason:held.append(dict(index=int(i),answer=a,reason=reason));continue
  chosen.setdefault(r['line'],[]).append((r,kind,clue));used.add(a);clues.add(k)
 maxline=max(chosen);n=0
 with zipfile.ZipFile(raw) as z:
  with gzip.GzipFile(fileobj=z.open('raw/kaikki-tr-raw-wiktextract-data.jsonl.gz')) as f:
   for n,line in enumerate(f,1):
    if n>maxline:break
    if n not in chosen:continue
    x=json.loads(line);word=x.get('word','');pos=x.get('pos')
    for r,kind,clue in chosen[n]:
     assert sha(line)==r['lineSha256'] and x['lang_code']=='tr' and x['word']==r['word'] and x['pos']==r['pos']
     sense=x['senses'][r['senseIndex']];assert ' '.join(sense['glosses'][-1].split())==r['definition'] and not any(sense.get(k) for k in ('tags','raw_tags','topics','form_of','alt_of','synonyms'))
     assert ranks[word]==r['rank'];sid='wikt-tr-20261002:'+str(n)+':'+str(r['senseIndex']);meta={**r,'sourceId':sid,'license':'CC-BY-SA-4.0','attribution':'Türkçe Vikisözlük contributors / Kaikki Wiktextract','history':r['source'].replace('/wiki/','/w/index.php?title=')+'&action=history','modification':'Original Turkish clue rewritten from selected sense; no example sentence reused','classification':kind,'clue':clue}
     new.append(dict(answer=r['answer'],clue=clue,sourceId=sid,provenance=meta));evidence[sid]=meta
  license=z.read('evidence/CC-BY-SA-4.0.txt');rawproof=json.loads(z.read('evidence/wiktionary-raw-provenance.json'))
 assert not held,held
 assert len(new)==sum(map(len,chosen.values())) and len(new)==len({r['answer'] for r in new})
 assets=ROOT/'app/src/main/assets';payload={'tr':[{k:r[k] for k in ('answer','clue','sourceId')} for r in new],'en':[]};
 (assets/'js/clue-data-v1-recovery-ae.js').write_text('/* Turkish Wiktionary-derived question data only: CC BY-SA 4.0. See licenses/v1-recovery-ae-NOTICE.txt. */\n(function(root){const data='+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';if(typeof module===\'object\'&&module.exports)module.exports=data;root.CrystalRecoveryAE=data;})(globalThis);\n')
 (assets/'licenses/v1-recovery-ae-CC-BY-SA-4.0.txt').write_bytes(license)
 (assets/'licenses/v1-recovery-ae-NOTICE.txt').write_text('Recovery AE Turkish question data layer only — CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Turkish Wiktionary contributors: https://tr.wiktionary.org/ ; Kaikki Turkish Wiktextract snapshot 2026-10-02, https://kaikki.org/trwiktionary/raw-wiktextract-data.jsonl.gz. Adaptation: original Turkish clue wording, based on selected source meanings; no examples, images, or quotations from source examples are reused. Individual page URLs/history, raw snapshot line hashes, and sense indices in v1-recovery-ae-provenance.json. No endorsement implied. Game code is a distinct component. No new KeNet content. Historical source audit, rights exceptions and final publication clearance remain open.\n')
 # Do not ship verbatim raw gloss in app asset; keep source locator and edited clue.
 dump(assets/'licenses/v1-recovery-ae-provenance.json',[{k:v for k,v in r['provenance'].items() if k!='definition'} for r in new]);dump(out/'preview.json',{'tr':new,'en':[]});dump(out/'decisions.json',{'accepted':len(new),'held':held});dump(out/'source-proof.json',{'rawArchiveSha256':PINS['dictionary'],'rankArchiveSha256':PINS['context'],'raw':rawproof['derived_raw'],'rows':len(new),'evidence':evidence})
 oldledger={r['answer'] for r in prior['rows'] if r['lang']=='tr'}
 assert all((r['answer'] in oldledger)==r['provenance']['alternate'] for r in new)
 for r in new:
  if r['provenance']['alternate']:continue
  prior['rows'].append({'lang':'tr','answer':r['answer'],'status':'general-candidate-editorial' if r['provenance']['classification']=='general' else 'specialist-rare-or-review','counted_general':False,'sourceId':r['sourceId'],'rank':r['provenance']['rank']})
 summary=collections.Counter((r['lang'],r['status']) for r in prior['rows']);prior['summary']={l:{s:n for (ll,s),n in summary.items() if ll==l} for l in ('tr','en')};prior['policy']+=' AE adds editorial candidates and explicitly excludes narrow senses from general-word candidacy; no final certification.';assert all(not r['counted_general'] for r in prior['rows']);dump(out/'general-vocab-ledger.json',prior);print('accepted',len(new),'held',held,'old ledger retained','summary',prior['summary'])
if __name__=='__main__':main()
