"""Offline V1.0 source intake. Never writes game assets or publishes candidates.
The prior ledger is immutable; new records receive stable pinned row IDs and
explicit license state. Raw bytes and embedded tree evidence are verified locally;
this does not certify publisher licensing or authenticate a new remote tree.
"""
import argparse
from collections import Counter, defaultdict
import hashlib
import io
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET
import zipfile
import yaml
import build_lexical_pack as B
import bulk_lexical_review as Q
import release_lexical_batch as R

PINNED_TREES={'kenet':'c9518e103953a45f4104e3699b8e5afe1c64d9a2','oewn':'8f4ffe100de299fb3e4d8a3eedc1674d591ca680'}
PINNED_COMMITS={'kenet':'89fee78195cac782010655cf1d04bae800c83fa5','oewn':'9b6aca775ae10ad3d2dc9956e8ad42a4ce1e076b'}
KENET_BLOB='3b70b0b3b9214243e03f74afabd0d7b6ead898c0'
MAX_BYTES=150_000_000

def sha(raw):return hashlib.sha256(raw).hexdigest()
def git_blob(raw):return hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
def require(ok,message):
    if not ok:raise ValueError(message)
def check_member(raw,item,tree):
    name=item.get('path','member'); blob=git_blob(raw)
    require(len(raw)==item['bytes'] and sha(raw)==item['sha256'] and blob==item['git_blob_sha1'],'Content pin mismatch: '+name)
    if 'upstream_path' in item:
        t=tree.get(item['upstream_path'],{})
        require(t.get('type')=='blob' and t.get('sha')==blob and t.get('size')==len(raw) and item.get('expected_git_blob_sha1',blob)==blob and item.get('expected_bytes',len(raw)),'Tree pin mismatch: '+name)
        return True
    return False

def verify_archive(z):
    names=z.namelist();require(len(names)==len(set(names)) and len(names)==85,'ZIP member coverage mismatch')
    require(sum(i.file_size for i in z.infolist())<=MAX_BYTES,'ZIP uncompressed limit')
    require(all(not i.is_dir() and not i.filename.startswith('/') and '\\' not in i.filename and '..' not in Path(i.filename).parts for i in z.infolist()),'Unsafe ZIP path')
    require(z.testzip() is None,'ZIP CRC failure')
    sums={}
    for line in z.read('SHA256SUMS').decode().splitlines():
        digest,path=line.split('  ',1);require(path not in sums and bool(re.fullmatch('[0-9a-f]{64}',digest)),'Invalid SHA256SUMS');sums[path]=digest
    require(set(sums)==set(names)-{'SHA256SUMS'},'SHA256SUMS coverage mismatch')
    for name,digest in sums.items():require(sha(z.read(name))==digest,'SHA256SUMS mismatch: '+name)
    m=json.loads(z.read('MANIFEST.json'));require(m['schema']=='kristal-kralligi/v1/raw-lexical-manifest-1','Manifest schema')
    checked=[]; pins=0; files=set();dictionary_bytes=0;dictionary_count=0
    for provider in ('kenet','oewn'):
        entry=m[provider]; ev=json.loads(z.read('evidence/'+provider+'-github-tree.json'))
        require(entry['commit']==PINNED_COMMITS[provider] and ev['sha']==PINNED_TREES[provider] and not ev['truncated'],'Embedded source tree mismatch')
        tree={r['path']:r for r in ev['tree']};require(len(tree)==len(ev['tree']),'Duplicate tree path')
        for item in entry['files']:
            name=item['path'];require(name not in files,'Duplicate manifest member');files.add(name)
            raw=z.read(name);is_pin=check_member(raw,item,tree);pins+=is_pin
            checked.append({'path':name,'sha256':sha(raw),'gitBlob':git_blob(raw),'bytes':len(raw),'upstreamTreeMatch':is_pin})
            if item['kind'] in ('dictionary','raw_yaml'):dictionary_bytes+=len(raw);dictionary_count+=1
        if provider=='oewn':
            expected={r['path'] for r in ev['tree'] if r['type']=='blob' and r['path'].startswith('src/yaml/') and r['path'].endswith('.yaml')}
            require(expected=={i['upstream_path'] for i in entry['files'] if i['kind']=='raw_yaml'},'YAML tree coverage mismatch')
    require(files==set(names)-{'DEVAM-ET.md','MANIFEST.json','SHA256SUMS','evidence/kenet-github-tree.json','evidence/oewn-github-tree.json'},'Manifest coverage mismatch')
    require(pins==m['git_blob_matches']==79 and dictionary_bytes==m['dictionary_bytes']==100163148 and dictionary_count==m['dictionary_files']==74,'Manifest totals mismatch')
    require(next(x['gitBlob'] for x in checked if x['path']=='KeNet/kenet.xml')==KENET_BLOB,'KeNet external pin mismatch')
    return m,{'crcMembers':len(names),'sha256Members':len(sums),'gitTreeMatches':pins,'dictionaryBytes':dictionary_bytes,'dictionaryFiles':dictionary_count,'members':checked,'scope':'local bytes vs pinned manifest and embedded upstream trees; no new remote fetch'}

def lmf_rows(raw,key):
    # Standard external DOCTYPE is not loaded by ElementTree. Internal entities
    # are not accepted; lexical content may not expand arbitrary entities.
    require(b'<!ENTITY' not in raw.upper(),'XML entity declarations prohibited')
    root=ET.fromstring(raw);require(root.tag=='LexicalResource','Unexpected WN-LMF root')
    lexicons=root.findall('Lexicon');require(len(lexicons)==1 and lexicons[0].get('language')=='tr','Unexpected lexicon language')
    lex=lexicons[0];entries={};links=defaultdict(list);stats=Counter();rows=[]
    for e in lex.findall('LexicalEntry'):
        eid=e.get('id');lemma=e.find('Lemma');require(bool(eid) and eid not in entries and lemma is not None,'Missing or duplicate lexical entry')
        w=lemma.get('writtenForm','');entries[eid]=(w,lemma.get('partOfSpeech'))
        for s in e.findall('Sense'):
            target=s.get('synset');require(bool(target),'Missing sense target');links[target].append(eid);stats['sense_links']+=1
    seen=set()
    for syn in lex.findall('Synset'):
        sid=syn.get('id');require(bool(sid) and sid not in seen,'Missing or duplicate synset ID');seen.add(sid);stats['synsets']+=1
        members=set(syn.get('members','').split());confirmed=[]
        for eid in links.get(sid,[]):
            w,pos=entries[eid]
            if eid not in members or pos!=syn.get('partOfSpeech'):
                stats['unconfirmed_senses']+=1;continue
            confirmed.append(eid)
        stats['unlinked_members']+=len(members-set(confirmed))
        defs=[' '.join(''.join(d.itertext()).split()) for d in syn.findall('Definition')]
        for eid in dict.fromkeys(confirmed):
            w=entries[eid][0]
            if not re.fullmatch(B.ALPHABET['tr'],w):continue
            for d in defs:
                if d:rows.append(['tr',key,sid,w,d])
    stats['dangling_senses']=sum(len(v) for k,v in links.items() if k not in seen)
    stats['entries']=len(entries);stats['rows']=len(rows);stats.setdefault('unconfirmed_senses',0)
    return rows,dict(stats)

class StrictLoader(getattr(yaml,'CSafeLoader',yaml.SafeLoader)):
    pass

def unique_mapping(loader,node,deep=False):
    loader.flatten_mapping(node);pairs=loader.construct_pairs(node,deep=deep);result={}
    for k,v in pairs:
        if k in result:raise ValueError('Duplicate YAML mapping key: '+str(k))
        result[k]=v
    return result
StrictLoader.add_constructor(yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG,unique_mapping)

def yaml_rows(raw,key):
    data=yaml.load(raw,Loader=StrictLoader);require(isinstance(data,dict),'Invalid YAML dictionary');rows=[];stats=Counter()
    for sid,syn in data.items():
        require(isinstance(sid,str) and bool(re.fullmatch(r'\d{8}-[nvars]',sid)) and isinstance(syn,dict) and syn.get('partOfSpeech')==sid[-1],'Invalid OEWN synset/POS: '+str(sid))
        stats['synsets']+=1
        defs=syn.get('definition',[]);members=syn.get('members',[])
        require(isinstance(defs,list) and isinstance(members,list),'Invalid OEWN definition/member sequence')
        for d in defs:
            if not isinstance(d,str) or not d.strip():stats['invalid_definitions']+=1;continue
            clue=' '.join(d.split())
            for w in members:
                if isinstance(w,str) and re.fullmatch(B.ALPHABET['en'],w):rows.append(['en',key,sid,w,clue])
    stats['rows']=len(rows);return rows,dict(stats)

def license_state(lang):return 'license-hold' if lang=='tr' else 'notice-required'
def can_export(row):
    # Even a review approval is not permission to package a release; notices
    # must be cleared explicitly by a later independent release gate.
    return row.get('licenseState')=='release-cleared' and row.get('gate')=='review-required' and row.get('decision') in ('approved-general','approved-specialist')
def sense_identity(lang,record):
    if lang=='tr':
        m=re.fullmatch(r'(?:kenet-)?TUR10[-_](\d{7})(?:-[a-z])?',record)
        if m:return 'TUR10-'+m[1]
    return record

def extend_ledger(old,new):
    seen=set()
    for x in [*old,*new]:
        require(x['id'] not in seen,'Duplicate ledger ID');seen.add(x['id'])
    return [*old,*new]

def run(archive,prior,baseline_path,out):
    old=json.loads(prior.read_text());base=json.loads(baseline_path.read_text());old_hash=sha(prior.read_bytes());old_ids={x['id']:x for x in old}
    require(len(old_ids)==len(old) and all(R.row_id(x['row'])==x['id'] for x in old),'Prior ledger ID mismatch')
    original_sources=dict(B.SOURCES);registry={};parsed=[];parse_stats={};existing_exact=0
    try:
        with zipfile.ZipFile(archive) as z:
            manifest,proof=verify_archive(z);proof['archiveSha256']=sha(archive.read_bytes());print('Archive verified',flush=True)
            for provider in ('kenet','oewn'):
                for item in manifest[provider]['files']:
                    name=item['path'];kind=item['kind'];filename=Path(name).name
                    if kind not in ('dictionary','raw_yaml'):continue
                    if filename.startswith('entries-') or filename=='frames.yaml':continue # lexical metadata, not synset files
                    blob=item['git_blob_sha1'];lang='tr' if provider=='kenet' else 'en';key=next((k for k,v in original_sources.items() if v[1]==f'{provider}:{blob}:'),None)
                    if key is None:key='v1-kenet-main' if lang=='tr' else 'v1-oewn-'+filename.removesuffix('.yaml')
                    pattern=r'kenet-TUR10_\d{7}-[a-z]' if lang=='tr' else r'\d{8}-[nvars]'
                    if key not in B.SOURCES:B.SOURCES[key]=(lang,f'{provider}:{blob}:',pattern)
                    registry[key]={'language':lang,'provider':provider,'path':name,'gitBlob':blob,'sha256':item['sha256'],'bytes':item['bytes'],'recordPattern':B.SOURCES[key][2],'licenseState':license_state(lang),'status':'local-raw-verified'}
                    raw=z.read(name);rows,stats=lmf_rows(raw,key) if lang=='tr' else yaml_rows(raw,key)
                    parse_stats[key]=stats;parsed.extend(rows)
            print('Parsed',len(parsed),'rows from',len(registry),'synset sources',flush=True)
        # Existing gate decisions remain untouched. Reserve the old eligible queue
        # so no new candidate displaces an older candidate or alters its decision.
        idx=Q.FastReviewIndex(base['questions']);semantic=set()
        def reserve(item):
            lang,src,w,c=item;idx.add(item);semantic.add((lang,sense_identity(lang,src.rsplit(':',1)[-1]),len(B.upper(w,lang))))
        for lang,src,w,c in base['questions']:semantic.add((lang,sense_identity(lang,src.rsplit(':',1)[-1]),len(B.upper(w,lang))))
        for x in old:
            if x['gate']=='review-required':reserve(Q.candidate(x['row']))
        new=[];seen=set(old_ids);duplicates=0;reasons=Counter();progress=Counter()
        for row in parsed:
            if not re.fullmatch(B.SOURCES[row[1]][2],row[2]):progress['unsupported_record']+=1;continue
            ident=R.row_id(row)
            if ident in seen:
                duplicates+=1
                if ident in old_ids:existing_exact+=1
                continue
            seen.add(ident);lang,key,record,w,c=row;reason=None
            try:item=Q.candidate(row)
            except ValueError as exc:reason=str(exc)
            if reason is None:
                l,src,w,c=item
                if (l,B.upper(w,l)) in idx.answers:reason='existing-answer'
                elif src in idx.source_ids:reason='existing-source-id'
                elif (l,B.upper(c,l)) in idx.clues:reason='existing-clue'
                elif (l,sense_identity(l,record),len(B.upper(w,l))) in semantic:reason='source-sense'
                else:
                    for name,conflicts in zip(('near-clue','short-clue','source-sense'),idx.conflicts(item)):
                        if conflicts:reason=name;break
                if reason is None:reserve(item)
            gate='rejected' if reason else 'review-required';reasons[(lang,reason or 'review-required')]+=1
            new.append({'id':ident,'row':row,'origins':['v1-full-local-raw'],'gate':gate,'reason':reason,'decision':'pending','editorialReason':None,'licenseState':license_state(lang)})
            if len(new)%20000==0:print('Screened',len(new),flush=True)
        merged=extend_ledger(old,new);require(merged[:len(old)]==old,'Prior ledger changed')
        out.mkdir(parents=True,exist_ok=False)
        def write(name,data): (out/name).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
        write('archive-proof.json',proof);write('source-registry.json',registry);write('parse-stats.json',parse_stats);write('ledger.json',merged)
        with (out/'new-review-queue.tsv').open('w',encoding='utf-8') as f:
            for x in new:
                if x['gate']=='review-required':f.write('\t'.join([x['id'],*x['row'],x['licenseState']])+'\n')
        report={'priorRows':len(old),'priorSha256':old_hash,'priorPrefixEqual':True,'priorOccurrences':sum(len(x['origins']) for x in old),'newParsedOccurrences':len(parsed),'duplicateOccurrencesSkipped':duplicates,'priorExactOccurrences':existing_exact,'unsupportedRecords':progress['unsupported_record'],'newUniqueRows':len(new),'totalUniqueRows':len(merged),'newByLanguage':{l:dict(Counter(x['gate'] for x in new if x['row'][0]==l)) for l in ('tr','en')},'reasons':{l:{k[1]:v for k,v in reasons.items() if k[0]==l} for l in ('tr','en')},'sourceCount':len(registry),'newApproved':0,'exportAllowed':False,'assetsChanged':False,'priorDecisionCounts':dict(Counter(x['decision'] for x in old)),'licenseHold':'All new KeNet records; pre-existing KeNet distribution requires separate audit','priorSourceRawVerification':'aile/bilim are not present in this archive'}
        write('report.json',report);print(json.dumps(report,ensure_ascii=False),flush=True)
    finally:B.SOURCES.clear();B.SOURCES.update(original_sources)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('archive',type=Path);p.add_argument('prior',type=Path);p.add_argument('baseline',type=Path);p.add_argument('output',type=Path);a=p.parse_args();run(a.archive,a.prior,a.baseline,a.output)
