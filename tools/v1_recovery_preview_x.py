"""Integrate explicitly reviewed Recovery X source pairs; preserve earlier save versions."""
import json, pathlib, re, sys, zipfile
from v1_recovery_preview_b import upper, clean, digest, blob
import yaml
ROOT=pathlib.Path(__file__).resolve().parents[1]

def main():
 base,rawzip,dotzip,out=map(pathlib.Path,sys.argv[1:]); old=json.loads(base.read_text());out.mkdir(parents=True,exist_ok=True)
 used_senses={e['sourceId'].split(':')[-1] for v in old['en'].values() for e in v}; seen={l:{x['answer'] for v in old[l].values() for x in v} for l in old}; clues={l:{upper(clean(x['clue']),l) for v in old[l].values() for x in v} for l in old}
 raw=zipfile.ZipFile(rawzip);dot=zipfile.ZipFile(dotzip) if dotzip.name != "-" else None;cache={};data={'tr':[],'en':[]};decisions=[];proof={}
 manifest={x['path']:x for x in json.loads(raw.read('MANIFEST.json'))['oewn']['files']}
 chosen=json.loads((ROOT/'tools/v1-recovery-x-selection.json').read_text())
 def get(path,sha,git):
  assert path.startswith('OEWN/src/yaml/') and path.endswith('.yaml'),path
  if path not in cache:
   b=raw.read(path);assert digest(b)==sha and blob(b)==git,path
   cache[path]=yaml.load(b,Loader=yaml.CSafeLoader);proof[path]={'sha256':sha,'gitBlob':git}
  assert proof[path]=={'sha256':sha,'gitBlob':git}
  return cache[path]
 def accept(l,w,clue,sid,meta,alternate=False):
  a=upper(w,l);k=upper(clean(clue),l);pat='[A-Z]{3,8}' if l=='en' else '[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{3,8}'
  reason=None
  if not re.fullmatch(pat,a):reason='engine-length-or-alphabet'
  elif sid in used_senses:reason='existing-or-selected-synset'
  elif a in seen[l] and not alternate:reason='existing-answer'
  elif any(e['answer']==a for e in data[l]):reason='duplicate-within-category'
  elif alternate and a not in seen[l]:reason='alternate-without-base'
  elif any(e['answer']==a and str(e.get('sourceId','')).endswith(':'+sid) for v in old[l].values() for e in v):reason='existing-sense'
  elif k in clues[l]:reason='existing-clue'
  elif any(t.startswith(a) for t in re.findall(r'[^\W\d_]+',k,re.UNICODE)):reason='answer-leak'
  if reason:decisions.append({'lang':l,'answer':w,'sense':sid,'decision':'defer','reason':reason});return
  seen[l].add(a);clues[l].add(k);used_senses.add(sid);data[l].append({'answer':a,'clue':clue,'sourceId':'oewn-recovery-x:'+sid,'provenance':meta});decisions.append({'lang':l,'answer':w,'sense':sid,'decision':'preview-accept'})
 for row in chosen['en']:
  w,sid,clue=row['word'],row['sense'],clean(row['clue']);p=manifest[row['path']];syn=get(p['path'],p['sha256'],p['git_blob_sha1'])[sid];assert w in syn['members'] and clue in [clean(d) for d in syn['definition']];
  if any(m.lower()!=w and len(m)==len(w) and re.fullmatch('[A-Za-z]+',m) for m in syn['members']):
   decisions.append({'lang':'en','answer':w,'sense':sid,'decision':'defer','reason':'same-length-synonym'});continue
  accept('en',w,clue,sid,{'path':p['path'],'gitBlob':p['git_blob_sha1'],'sha256':p['sha256'],'lemma':w,'sense':sid,'license':'CC-BY-4.0 + Princeton WordNet','modification':'verbatim definition; whitespace/display casing only'},row.get('alternate',False))
 rows=json.loads(dot.read('onayli-dotu/tr-soru-cevap.json')) if chosen['tr'] else []
 for selected in chosen['tr']:
  x=rows[selected['ordinal']];assert all(x[k]==selected[k] for k in ('id','answer','clue'));sid=x['source_id']
  if not x.get('source_lemma') or not re.fullmatch(r'\d{8}-[nvars]',sid) or not x.get('source_sha256') or not x.get('source_git_blob_sha1'):
   decisions.append({'lang':'tr','answer':x['answer'],'sense':sid,'decision':'defer','reason':'missing-explicit-source-proof'});continue
  assert x['license']=='CC-BY-4.0 + Princeton WordNet' and '/globalwordnet/english-wordnet/blob/' in x['source_url'];path='OEWN/src/yaml/'+x['source_url'].split('/')[-1];syn=get(path,x['source_sha256'],x['source_git_blob_sha1'])[sid];assert x['source_lemma'] in syn['members'] and clean(x['source_definition']) in [clean(d) for d in syn['definition']];accept('tr',x['answer'],x['clue'],sid,x,selected.get('alternate',False))
 assert len(data["en"])>=20 and not data["tr"]
 (out/'decisions.json').write_text(json.dumps(decisions,ensure_ascii=False,indent=2));(out/'source-proof.json').write_text(json.dumps(proof,indent=2));(out/'preview.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print({l:len(v) for l,v in data.items()},'source files',len(proof),'deferred',sum(x['decision']=='defer' for x in decisions))
 assets=ROOT/'app/src/main/assets';(assets/'js/clue-data-v1-recovery-x.js').write_text('(function(root){const data='+json.dumps({l:[{k:x[k] for k in ('answer','clue','sourceId')} for x in v] for l,v in data.items()},ensure_ascii=False,separators=(',',':'))+';if(typeof module===\'object\'&&module.exports)module.exports=data;root.CrystalRecoveryX=data;})(globalThis);\n')
 for filename in ['LICENSE.md','WNDB_License.txt']:(assets/'licenses'/('v1-recovery-x-oewn-'+filename)).write_bytes(raw.read('OEWN/'+filename))
 (assets/'licenses/v1-recovery-x-provenance.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':main()
