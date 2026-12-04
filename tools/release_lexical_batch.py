"""Recover and review one V1.0 release pool, without modifying game assets.

The connector proof is an externally obtained attestation of the complete pinned
blob and canonical extraction. It is NOT a locally reconstructed raw file.
A locally available blob must independently pass the existing Git pin gate.
Old review/retention decisions and duplicate occurrences remain auditable.
"""
import argparse
from collections import Counter, defaultdict
import hashlib
import json
from pathlib import Path
import re
import bulk_lexical_review as Q
import build_lexical_pack as B

ROOT = Path(__file__).resolve().parent
TARGET = {'general': 5000, 'questions': 10000}
DECISIONS = {'approved-general', 'approved-specialist', 'rejected', 'deferred'}


def validate_row(row):
    if not isinstance(row, (list, tuple)) or len(row) != 5 or not all(isinstance(x, str) and '\t' not in x and '\n' not in x and '\r' not in x for x in row):
        raise ValueError('Invalid candidate row')
    lang, key, record, word, clue = row
    if key not in B.SOURCES or B.SOURCES[key][0] != lang or not re.fullmatch(B.SOURCES[key][2], record):
        raise ValueError('Invalid candidate source')
    return list(row)


def canonical_digest(rows):
    lines = ['\t'.join(validate_row(r)) for r in rows]
    # Match the independently executed connector extraction's UTF-16 sorting.
    return hashlib.sha256(''.join(x+'\n' for x in sorted(lines, key=lambda x:x.encode('utf-16-be'))).encode()).hexdigest()


def row_id(row):
    row = validate_row(row)
    return hashlib.sha256((B.SOURCES[row[1]][1]+'\t'+'\t'.join(row)+'\n').encode()).hexdigest()


def check_extraction(rows, proof):
    rows = list(rows)
    digest = canonical_digest(rows)
    if len(rows) != proof.get('rows') or len({tuple(r) for r in rows}) != proof.get('unique') or digest != proof.get('canonicalSha256'):
        raise ValueError('Canonical extraction mismatch')
    return digest


def read_raw(key, raw):
    if key not in B.SOURCES:
        raise ValueError('Unknown source')
    manifest = Q.verify_blob(raw,key)
    rows = [validate_row(r) for r in Q.extract_rows(raw,key) if re.fullmatch(B.SOURCES[key][2],r[2])]
    return rows, dict(manifest, status='local-raw-verified', rows=len(rows), unique=len({tuple(r) for r in rows}), canonicalSha256=canonical_digest(rows))


def load_dot(directory, proof, registry):
    directory = Path(directory)
    names = ('review-queue.tsv','rejections.json','review-manifest.json','upstream-manifest.json')
    hashes = {}
    for line in (directory/'SHA256SUMS').read_text().splitlines():
        digest, name = line.split(None,1);name=name.strip().lstrip('*')
        if name in hashes: raise ValueError('Duplicate archive manifest member')
        hashes[name]=digest
    for name in names:
        if hashlib.sha256((directory/name).read_bytes()).hexdigest()!=hashes.get(name):
            raise ValueError('Dot archive member mismatch: '+name)
    queued = [validate_row(line.split('\t')) for line in (directory/names[0]).read_text().splitlines()]
    rejected = json.loads((directory/names[1]).read_text())
    review = json.loads((directory/names[2]).read_text())
    upstream = json.loads((directory/names[3]).read_text())
    if review.get('status')!='review-required' or review.get('acceptedForReview')!=len(queued) or review.get('rejected')!=len(rejected) or review.get('byLanguage')!=dict(Counter(r[0] for r in queued)) or review.get('rejectionReasons')!=dict(Counter(r['reason'] for r in rejected)):
        raise ValueError('Dot review manifest mismatch')
    rows = [(r,'old-review') for r in queued] + [(validate_row(r['row']),'old-reject:'+r['reason']) for r in rejected]
    grouped=defaultdict(list)
    for row,_ in rows: grouped[row[1]].append(row)
    upstream_by_pin={r['gitBlob']:r for r in upstream}
    review_sources={r['key']:r for r in review['sources']}
    proved={r['key']:r for r in proof}
    if set(grouped)!=set(proved) or set(grouped)!=set(review_sources) or len(proved)!=len(proof) or len(upstream_by_pin)!=len(upstream) or len(upstream)!=len(grouped):
        raise ValueError('Source proof coverage mismatch')
    sources=[]
    for key in sorted(grouped):
        p=proved[key]; expected=registry[key]; pin=B.SOURCES[key][1].split(':')[1]; u=upstream_by_pin[pin]; rv=review_sources[key]
        for name in ('gitBlob','sha256','bytes'):
            if not p.get('pinPass') or p.get(name)!=expected.get(name) or p.get(name)!=u.get(name) or p.get(name)!=rv.get(name):
                raise ValueError('Source pin/manifest mismatch: '+key)
        if pin!=p['gitBlob'] or p['extraction'].get('unsupportedCount')!=0:
            raise ValueError('Connector pin or unsupported source syntax: '+key)
        for name in ('rows','unique','canonicalSha256'):
            if p['extraction'].get(name)!=expected.get(name):raise ValueError('Pinned extraction mismatch: '+key)
        check_extraction(grouped[key],p['extraction'])
        sources.append(dict(key=key,gitBlob=pin,sha256=p['sha256'],bytes=p['bytes'],status='connector-extraction-verified',rows=p['extraction']['rows'],unique=p['extraction']['unique'],canonicalSha256=p['extraction']['canonicalSha256']))
    return rows,sources


def make_ledger(occurrences, baseline):
    ordered={}
    for raw,origin in occurrences:
        row=validate_row(raw); ident=row_id(row)
        if ident not in ordered: ordered[ident]={'id':ident,'row':row,'origins':[],'gate':'review-required','reason':None,'decision':'pending','editorialReason':None}
        elif ordered[ident]['row']!=row: raise ValueError('Row ID collision')
        ordered[ident]['origins'].append(origin)
    # Preserve historic review ordering; existing quality gates are reused, not weakened.
    accepted,rejected=Q.screen([x['row'] for x in ordered.values()],baseline['questions'],index_factory=Q.FastReviewIndex)
    for r in rejected:
        x=ordered[row_id(r['row'])];x['gate']='rejected';x['reason']=r['reason']
    if len(accepted)+len(rejected)!=len(ordered):raise ValueError('Screening accounting mismatch')
    return list(ordered.values())


def apply_decisions(ledger, decisions):
    items=[dict(x) for x in ledger]; index={x['id']:x for x in items}
    if len(index)!=len(items):raise ValueError('Duplicate ledger ID')
    for d in decisions:
        if set(d)!={'id','decision','reason'} or d['id'] not in index or d['decision'] not in DECISIONS or not isinstance(d['reason'],str) or not d['reason'].strip():raise ValueError('Invalid editorial decision')
        x=index[d['id']]
        if x['gate']!='review-required' and d['decision'].startswith('approved'):raise ValueError('Cannot approve a rejected gate')
        if x['decision']!='pending' and (x['decision'],x['editorialReason'])!=(d['decision'],d['reason']):raise ValueError('Existing editorial decision is immutable')
        x['decision']=d['decision'];x['editorialReason']=d['reason']
    return items


def replay_decisions(ledger, previous):
    index={x['id']:x for x in ledger}; seen=set(); decisions=[]
    for x in previous:
        ident=x['id']
        if ident in seen or ident not in index or row_id(x['row'])!=ident or index[ident]['row']!=x['row']:raise ValueError('Prior ledger row missing, duplicated or changed')
        seen.add(ident)
        if x['decision']!='pending':decisions.append(dict(id=ident,decision=x['decision'],reason=x['editorialReason']))
    return apply_decisions(ledger,decisions)


def release_report(ledger, baseline, sources=()):
    result={'active':{},'projectedApproved':{},'theoreticalUpperBound':{},'target':TARGET,'exportAllowed':False,'assetsChanged':False}
    verified={s['key'] for s in sources if s['status']=='local-raw-verified'}
    missing_local=set()
    for lang in ('tr','en'):
        base_q={B.upper(x[2],lang) for x in baseline['questions'] if x[0]==lang}
        base_g={B.upper(w,lang) for w in baseline['general'][lang]}
        approved_q=set(base_q);approved_g=set(base_g);upper_q=set(base_q);upper_g=set(base_g)
        for x in ledger:
            if x['row'][0]!=lang or x['gate']!='review-required' or x['decision']=='rejected':continue
            w=B.upper(x['row'][3],lang)
            upper_q.add(w)
            if x['decision']!='approved-specialist':upper_g.add(w)
            if x['decision'].startswith('approved'):
                approved_q.add(w)
                if x['decision']=='approved-general':approved_g.add(w)
                if x['row'][1] not in verified:missing_local.add(x['row'][1])
        result['active'][lang]={'general':len(base_g),'questions':len(base_q)}
        result['projectedApproved'][lang]={'general':len(approved_g),'questions':len(approved_q)}
        result['theoreticalUpperBound'][lang]={'general':len(upper_g),'questions':len(upper_q)}
    result['selectedSourcesMissingLocalRaw']=sorted(missing_local)
    result['exportAllowed']=not missing_local and all(result['projectedApproved'][l][k]>=v for l in ('tr','en') for k,v in TARGET.items())
    result['gateCounts']=dict(Counter(x['gate'] for x in ledger));result['decisionCounts']=dict(Counter(x['decision'] for x in ledger))
    result['gateByLanguage']={l:dict(Counter(x['gate'] for x in ledger if x['row'][0]==l)) for l in ('tr','en')}
    return result


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--baseline',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
    p.add_argument('--dot-dir',type=Path);p.add_argument('--connector-proof',type=Path)
    p.add_argument('--raw-source',nargs=2,action='append',default=[],metavar=('KEY','FILE'))
    p.add_argument('--decisions',type=Path);p.add_argument('--previous-ledger',type=Path)
    a=p.parse_args();baseline=json.loads(a.baseline.read_text());registry=json.loads((ROOT/'release_source_registry.json').read_text())
    rows=[];sources=[]
    if bool(a.dot_dir)!=bool(a.connector_proof):p.error('Both Dot directory and connector proof are required')
    if a.dot_dir:rows,sources=load_dot(a.dot_dir,json.loads(a.connector_proof.read_text()),registry)
    for key,path in a.raw_source:
        fresh,manifest=read_raw(key,Path(path).read_bytes())
        old=next((s for s in sources if s['key']==key),None)
        if old:
            if old['canonicalSha256']!=manifest['canonicalSha256']:raise ValueError('Local raw and recovered extraction differ')
            sources.remove(old)
        else:rows.extend((r,'local-raw') for r in fresh)
        sources.append(manifest)
    if not sources:p.error('At least one verified source is required')
    ledger=make_ledger(rows,baseline)
    if a.previous_ledger:ledger=replay_decisions(ledger,json.loads(a.previous_ledger.read_text()))
    if a.decisions:ledger=apply_decisions(ledger,json.loads(a.decisions.read_text()))
    report=release_report(ledger,baseline,sources)
    report.update(occurrences=len(rows),uniqueRows=len(ledger),duplicateOccurrences=len(rows)-len(ledger),sources=sources,baselineSha256=hashlib.sha256(a.baseline.read_bytes()).hexdigest())
    a.output.mkdir(parents=True,exist_ok=False)
    for name,value in [('ledger.json',ledger),('report.json',report)]:
        (a.output/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (a.output/'review-queue.tsv').open('w',encoding='utf-8') as out:
        for x in ledger:
            if x['gate']=='review-required':out.write('\t'.join([x['id'],*x['row'],x['decision']])+'\n')
    print(json.dumps(report,ensure_ascii=False))

if __name__=='__main__':main()
