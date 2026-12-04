"""Rebuild a small, explicitly reviewed preview from verified archived sources.
Not an exact reconstruction of the missing General15/16 worktree.
"""
import json,hashlib,zipfile,re,sys, pathlib
import yaml
ROOT=pathlib.Path(__file__).resolve().parents[1]
# Explicit word/sense pairs selected by editorial review of the archived definitions.
EN='''cheese:07866305-n milk:07860018-n cream:07863174-n sugar:07875260-n flour:07584671-n rice:07820299-n cabbage:11896160-n lettuce:07739304-n spinach:07752668-n celery:07746382-n radish:07751663-n turnip:11898115-n beet:07735584-n pumpkin:07751486-n raisin:07768640-n biscuit:07650764-n cracker:07697671-n noodle:07715329-n pasta:07714660-n salad:07822197-n soup:07598762-n steak:07673512-n ham:07685636-n trout:02539716-n shrimp:01989447-n mussel:01966212-n crab:01979598-n tuna:02629392-n toad:01642406-n hawk:01608271-n crow:01581669-n robin:01564906-n sparrow:01542214-n pigeon:01814550-n goose:01858313-n ostrich:01521519-n sheep:02414351-n lamb:02415086-n calf:01890537-n sow:02398740-n pony:02385089-n monkey:02486953-n ape:02472956-n gorilla:02483486-n gibbon:02485993-n cheetah:02132960-n jaguar:02131577-n gerbil:02346424-n shrew:01894274-n weasel:02444573-n insect:02162607-n bee:02209508-n wasp:02214714-n hornet:02215759-n flea:02188805-n healthy:01173787-a dirty:00420808-a messy:02434815-s ready:01850666-s able:00001740-a usual:00491099-a normal:01602901-a rare:00017062-s common:01049925-s simple:00753900-s tricky:00750431-s complex:02183738-a useful:02505612-a handy:02506031-s useless:02506940-a worth:02511965-s value:05145753-n equal:00893124-a even:00916501-a odd:00916568-a single:01485535-a double:01388083-s triple:02226405-s first:00229886-s next:00128838-s prior:00122938-s final:01013868-s whole:00516809-a half:13758939-n third:13759330-n chunk:07977630-n grain:04957890-n pile:07978094-n stack:07979701-n row:08448447-n list:06492991-n pair:08001665-n couple:08005299-n dozen:13768925-n number:06436708-n digit:13763162-n symbol:06819327-n code:06680062-n'''.split()
TR_ORDINALS=[0,1,2,3,4,5,6,9,10,11,14,15,16,18,19,20,21,24,25,26,27,28,29,30,31,32,33,37,39,42,44,45,48,49,50,51,52,53,54,56,57,58,59,60,62,63,64,65,67,68,69,71,72,73,74,75,76,77,78,81,82,83,85,86,87,88,89,91,93,95,96,97,98,99]
def upper(s,l):return (s.replace('i','İ').replace('ı','I') if l=='tr' else s).upper()
def digest(b):return hashlib.sha256(b).hexdigest()
def blob(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def clean(s):return ' '.join(s.split())
def main():
 base,ledgerzip,rawzip,dotzip,out=map(pathlib.Path,sys.argv[1:]); old=json.loads(base.read_text());out.mkdir(parents=True,exist_ok=True)
 seen={l:{x['answer'] for v in old[l].values() for x in v} for l in old};clues={l:{upper(clean(x['clue']),l) for v in old[l].values() for x in v} for l in old}
 z=zipfile.ZipFile(ledgerzip);reg=json.loads(z.read('full-intake/source-registry.json'));ledger=json.loads(z.read('full-intake/ledger.json')); raw=zipfile.ZipFile(rawzip);dot=zipfile.ZipFile(dotzip);cache={}; data={'tr':[],'en':[]}; decisions=[];proof={}
 def get(path,sha,git):
  if path not in cache:
   b=raw.read(path);assert digest(b)==sha and blob(b)==git,path
   cache[path]=yaml.load(b,Loader=yaml.CSafeLoader);proof[path]={'sha256':sha,'gitBlob':git}
  return cache[path]
 def accept(l,w,clue,sid,meta):
  a=upper(w,l);k=upper(clean(clue),l); pat='[A-Z]{3,8}' if l=='en' else '[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{3,8}'
  reason=None
  if not re.fullmatch(pat,a):reason='engine-length-or-alphabet'
  elif a in seen[l]:reason='existing-answer'
  elif k in clues[l]:reason='existing-clue'
  elif any(t.startswith(a) for t in re.findall(r'[^\W\d_]+',k,re.UNICODE)):reason='answer-leak'
  if reason:decisions.append({'lang':l,'answer':w,'sense':sid,'decision':'defer','reason':reason});return
  seen[l].add(a);clues[l].add(k);data[l].append({'answer':a,'clue':clue,'sourceId':'oewn-recovery:'+sid,'provenance':meta});decisions.append({'lang':l,'answer':w,'sense':sid,'decision':'preview-accept'})
 lookup={(x['row'][3],x['row'][2]):x for x in ledger if x['row'][0]=='en' and x.get('licenseState')=='notice-required'}
 for token in EN:
  w,sid=token.split(':');x=lookup[(w,sid)];_,key,_,_,clue=x['row'];p=reg[key];syn=get(p['path'],p['sha256'],p['gitBlob'])[sid];assert w in syn['members'] and clue in [clean(d) for d in syn['definition']];accept('en',w,clue,sid,{'path':p['path'],'gitBlob':p['gitBlob'],'sha256':p['sha256'],'license':'CC-BY-4.0 + Princeton WordNet','modification':'verbatim definition; display casing only'})
 rows=json.loads(dot.read('onayli-dotu/TR08B-yeni-soru.json'))
 for i in TR_ORDINALS:
  x=rows[i];sid=x['source_id'];path='OEWN/src/yaml/'+x['source_url'].split('/')[-1];syn=get(path,x['source_sha256'],x['source_git_blob_sha1'])[sid];assert x['source_lemma'] in syn['members'] and clean(x['source_definition']) in [clean(d) for d in syn['definition']];accept('tr',x['answer'],x['clue'],sid,x)
 for l in data:assert len(data[l])>=20
 (out/'decisions.json').write_text(json.dumps(decisions,ensure_ascii=False,indent=2));(out/'source-proof.json').write_text(json.dumps(proof,indent=2));(out/'preview.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print({l:len(v) for l,v in data.items()},'source files',len(proof),'deferred',sum(x['decision']=='defer' for x in decisions))
 assets=ROOT/'app/src/main/assets'; (assets/'js/clue-data-v1-recovery-a.js').write_text('(function(root){const data='+json.dumps({l:[{k:x[k] for k in ('answer','clue','sourceId')} for x in v] for l,v in data.items()},ensure_ascii=False,separators=(',',':'))+';if(typeof module===\'object\'&&module.exports)module.exports=data;root.CrystalRecoveryA=data;})(globalThis);\n')
 for filename in ['LICENSE.md','WNDB_License.txt']:(assets/'licenses'/('v1-recovery-oewn-'+filename)).write_bytes(raw.read('OEWN/'+filename))
 (assets/'licenses/v1-recovery-provenance.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':main()
