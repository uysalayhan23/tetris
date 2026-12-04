"""Rebuild a small, explicitly reviewed preview from verified archived sources.
Not an exact reconstruction of the missing General15/16 worktree.
"""
import json,hashlib,zipfile,re,sys, pathlib
import yaml
ROOT=pathlib.Path(__file__).resolve().parents[1]
# Explicit word/sense pairs selected by editorial review of the archived definitions.
EN='''room:13799976-n floor:09305114-n ceiling:06670391-n yard:13672065-n mountain:09382700-n tree:13124818-n grass:12122650-n flower:11689786-n leaf:13173519-n seed:11704458-n fruit:13155706-n bean:07740688-n meat:07665463-n beef:07679337-n pork:07684447-n spice:07828160-n honey:07874954-n jam:07658542-n cake:07644479-n water:07951744-n juice:07939988-n glass:14905454-n question:07211342-n letter:06636668-n word:06297048-n sentence:06295743-n story:06381452-n poem:06389065-n song:07062058-n music:05726882-n dance:00429255-n movie:06626039-n nurse:10386665-n judge:10244889-n worker:09655706-n boss:10123978-n owner:10409097-n guest:10170460-n host:10206749-n friend:10132360-n family:07986853-n sister:10622393-n brother:09895920-n uncle:10755748-n aunt:09842904-n cousin:09991540-n child:09937051-n baby:09846929-n adult:09628463-n parent:10419190-n son:10643436-n daughter:10012375-n girl:10149362-n boy:10305010-n woman:10807146-n man:10306910-n person:00007846-n people:07958392-n neighbor:10372030-n partner:09954892-n crowd:08199297-n team:08225481-n group:00031563-n club:08244135-n game:00456623-n sport:00524569-n race:07473244-n match:07485811-n score:05745098-n goal:05989760-n prize:13289169-n award:06709228-n medal:06719615-n winner:10802616-n loser:10292610-n time:00028468-n day:15180180-n night:15192074-n hour:15252642-n minute:15259561-n week:15161099-n month:15234209-n year:15228587-n season:15261272-n bone:05277400-n skin:05245612-n hair:05261857-n head:05546258-n face:05608392-n eye:05318579-n ear:05328447-n nose:05605902-n mouth:05309998-n tooth:05290245-n tongue:05308571-n lip:05313305-n cheek:05610590-n chin:05607372-n neck:05554173-n throat:05555141-n chest:05560240-n arm:05571403-n hand:05572223-n finger:05574137-n thumb:05574850-n shoulder:05556473-n foot:05570899-n toe:05585041-n heel:05585726-n lung:05394887-n'''.split()
TR_ORDINALS=[53, 54, 55, 56, 57, 61, 62, 63, 64, 65, 67, 68, 69, 70, 73, 75, 78, 80, 81, 83, 84, 85, 86, 88, 89, 90, 92, 93, 95, 96, 99, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 164, 165, 166, 167, 168, 169, 170, 171, 173, 174, 175, 184, 185, 186, 187, 188, 189, 190, 192, 193, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 224, 225, 226, 227, 228, 229, 231, 232, 233, 235, 236, 237, 239, 241, 242, 243, 244, 245, 246, 247, 249, 251, 252, 254, 255, 257, 258, 260, 261, 262, 263, 264, 265, 266, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 301, 302, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329]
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
  seen[l].add(a);clues[l].add(k);data[l].append({'answer':a,'clue':clue,'sourceId':'oewn-recovery-b:'+sid,'provenance':meta});decisions.append({'lang':l,'answer':w,'sense':sid,'decision':'preview-accept'})
 lookup={(x['row'][3],x['row'][2]):x for x in ledger if x['row'][0]=='en' and x.get('licenseState')=='notice-required'}
 for token in EN:
  w,sid=token.split(':');x=lookup[(w,sid)];_,key,_,_,clue=x['row'];p=reg[key];syn=get(p['path'],p['sha256'],p['gitBlob'])[sid];assert w in syn['members'] and clue in [clean(d) for d in syn['definition']];accept('en',w,clue,sid,{'path':p['path'],'gitBlob':p['gitBlob'],'sha256':p['sha256'],'license':'CC-BY-4.0 + Princeton WordNet','modification':'verbatim definition; display casing only'})
 rows=json.loads(dot.read('onayli-dotu/tr-soru-cevap.json'))
 for i in TR_ORDINALS:
  x=rows[i];sid=x['source_id'];
  if not x.get('source_lemma'):
   decisions.append({'lang':'tr','answer':x['answer'],'sense':sid,'decision':'defer','reason':'missing-explicit-source-lemma'});continue
  path='OEWN/src/yaml/'+x['source_url'].split('/')[-1];syn=get(path,x['source_sha256'],x['source_git_blob_sha1'])[sid];assert x['source_lemma'] in syn['members'] and clean(x['source_definition']) in [clean(d) for d in syn['definition']];accept('tr',x['answer'],x['clue'],sid,x)
 for l in data:assert len(data[l])>=20
 (out/'decisions.json').write_text(json.dumps(decisions,ensure_ascii=False,indent=2));(out/'source-proof.json').write_text(json.dumps(proof,indent=2));(out/'preview.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));print({l:len(v) for l,v in data.items()},'source files',len(proof),'deferred',sum(x['decision']=='defer' for x in decisions))
 assets=ROOT/'app/src/main/assets'; (assets/'js/clue-data-v1-recovery-b.js').write_text('(function(root){const data='+json.dumps({l:[{k:x[k] for k in ('answer','clue','sourceId')} for x in v] for l,v in data.items()},ensure_ascii=False,separators=(',',':'))+';if(typeof module===\'object\'&&module.exports)module.exports=data;root.CrystalRecoveryB=data;})(globalThis);\n')
 for filename in ['LICENSE.md','WNDB_License.txt']:(assets/'licenses'/('v1-recovery-b-oewn-'+filename)).write_bytes(raw.read('OEWN/'+filename))
 (assets/'licenses/v1-recovery-b-provenance.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':main()
