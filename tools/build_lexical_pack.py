"""Build a frozen, reviewed lexical selection; no automatic publication or network.

Input TSV: language, source key, source record ID, lowercase answer, clue.
The source key identifies a pinned upstream blob; SHA256 checks the selected TSV,
not the upstream repository. Manual selection and independent source recheck are
required before a new version is shipped.
"""
import argparse
import hashlib
from difflib import SequenceMatcher
import json
import re
import unicodedata
from pathlib import Path

SOURCES = {
    'shape': ('en', 'oewn:0109ce9cbd57d9ccd336bc856c0977d3cd658f7d:', r'\d{8}-n'),
    'motive': ('en', 'oewn:3a7a6d7a50e075c21fcac10cd70691f1ee0d353d:', r'\d{8}-n'),
    'aile': ('tr', 'kenet:a7290489899ee0aad11415b0000bef31bc127e03:', r'TUR10-\d{7}'),
    'bilim': ('tr', 'kenet:d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf:', r'TUR10-\d{7}'),
    'plant': ('en', 'oewn:e6567cb9c02c6b3fac510da2775d4140fcd1df2a:', r'\d{8}-n'),
    'object': ('en', 'oewn:191a8e52bb8b85eff675a1a33f74b804ec4e7a01:', r'\d{8}-n'),
    'artifact': ('en', 'oewn:493ec752ee834eac68903128aa613db6bce7710b:', r'\d{8}-n'),
    'person': ('en', 'oewn:a72a7cf1e6ab687f0eadb410e0151014ccab9475:', r'\d{8}-n'),
}
ALPHABET = {'tr': r'[abcçdefgğhıijklmnoöprsştuüvyz]{3,8}', 'en': r'[a-z]{3,8}'}

def upper(text, lang):
    text = unicodedata.normalize('NFC', text)
    if lang == 'tr':
        text = text.translate(str.maketrans({'i': 'İ', 'ı': 'I'}))
    return text.upper()

def clue_tokens(clue, lang):
    """NFC, Turkish-aware case and punctuation/space normalization."""
    return tuple(re.findall(r'[^\W_]+', upper(clue, lang), flags=re.UNICODE))

def clue_similarity(a, b, lang):
    """Exact normalized matches or conservative long-clue token similarity.

    Short distinct clues are not scored: shared generic words alone are not
    evidence of ambiguity. This is a lexical heuristic, not semantic review.
    """
    x, y = clue_tokens(a, lang), clue_tokens(b, lang)
    if x and x == y:
        return 1.0
    if min(len(x), len(y)) < 5 or min(len(x), len(y)) / max(len(x), len(y)) < .75:
        return 0.0
    # Symmetric, ordered token matching; do not depend on hash iteration order.
    return min(SequenceMatcher(None, x, y, autojunk=False).ratio(),
               SequenceMatcher(None, y, x, autojunk=False).ratio())

def near_clue_conflicts(rows, baseline=(), threshold=.75):
    """Compare only new rows against prior rows and preceding new rows.

    Same-answer pairs are not conflicting clues. No historical row is removed.
    The indexed token overlap prefilter is an upper bound on ordered similarity.
    """
    from collections import Counter, defaultdict
    index = defaultdict(set)
    known = []
    def add(row):
        lang, source, word, clue = row
        tokens = clue_tokens(clue, lang)
        i = len(known)
        known.append((row, tokens, Counter(tokens)))
        for token in set(tokens): index[(lang, token)].add(i)
    for row in baseline: add(row)
    conflicts = []
    for row in rows:
        lang, source, word, clue = row
        tokens = clue_tokens(clue, lang); counts = Counter(tokens)
        candidates = set().union(*(index[(lang, t)] for t in counts))
        for i in sorted(candidates):
            other, ot, oc = known[i]
            if upper(word, lang) == upper(other[2], lang): continue
            if 2 * sum((counts & oc).values()) < threshold * (len(tokens) + len(ot)): continue
            score = clue_similarity(clue, other[3], lang)
            if score >= threshold:
                conflicts.append({'language':lang,'answer':word,'sourceId':source,
                                  'otherAnswer':other[2],'otherSourceId':other[1],
                                  'score':round(score,6)})
        add(row)
    return conflicts

# Deliberately bounded noun-form heuristic; not a general morphological parser.
TR_DROPS = {'BURUN':'BURN','AĞIZ':'AĞZ','ŞEHİR':'ŞEHR','OĞUL':'OĞL',
            'BOYUN':'BOYN','ALIN':'ALN','GÖĞÜS':'GÖĞS','KARIN':'KARN',
            'OMUZ':'OMZ','BEYİN':'BEYN','İSİM':'İSM','AKIL':'AKL','FİKİR':'FİKR'}
EN_IRREGULAR = {'CHILD':{'CHILDREN'},'MOUSE':{'MICE'},'PERSON':{'PEOPLE'},
                'MAN':{'MEN'},'WOMAN':{'WOMEN'},'TOOTH':{'TEETH'},'FOOT':{'FEET'},
                'GOOSE':{'GEESE'},'OX':{'OXEN'},'RUN':{'RAN','RUNNING'}}
EN_VES = {'KNIFE','WIFE','LIFE','LEAF','WOLF','SHELF','HALF','LOAF','CALF','THIEF','SELF'}

def answer_form_leak(word, clue, lang):
    """Detect complete tokens with a bounded set of plausible inflections.

    No unrestricted prefix matches or generic stemming. Homographs and
    unlisted irregular forms need review; this does not prove semantic quality.
    Historical direct substring checks remain separate and unchanged.
    """
    w = upper(word, lang)
    forms = {w}
    if lang == 'tr':
        vowels = [c for c in w if c in 'AEIİOÖUÜ']
        if vowels and len(w) >= 3:
            last = vowels[-1]
            i = dict(zip('AEIİOÖUÜ','IİIİUÜUÜ'))[last]
            a = 'A' if last in 'AIOU' else 'E'
            # Vowel-initial case/possessive endings, with bounded combinations.
            endings = {i,a,i+'M',i+'N',i+'M'+i,i+'N'+i,i+'N'+a,i+'N'+i+'N',
                       i+'M'+a,i+'M'+i+'Z',i+'N'+i+'Z',i+'M'+i+'N',i+'YLA',i+'YLE',
                       i+'NDA',i+'NDE',i+'NDAN',i+'NDEN',i+'NLA',i+'NLE',i+'NA',i+'NE'}
            stems = {w}
            if len(w)>=4 and w[-1] in 'PÇTK':
                stems.add(w[:-1]+{'P':'B','Ç':'C','T':'D','K':'Ğ'}[w[-1]])
                if w.endswith('NK'): stems.add(w[:-1]+'G')
            if w in TR_DROPS: stems.add(TR_DROPS[w])
            for stem in stems:
                forms.update(stem+s for s in endings)
    elif lang == 'en':
        forms.update(EN_IRREGULAR.get(w,()))
        if w.endswith('Y') and len(w)>2 and w[-2] not in 'AEIOU':
            forms.update({w[:-1]+'IES',w[:-1]+'IED'})
        if w in EN_VES:
            forms.add(w[:-2]+'VES' if w.endswith('FE') else w[:-1]+'VES')
        forms.update({w+'S',w+'ES',w+'ED',w+'ING'})
        if w.endswith('E'): forms.update({w+'D',w[:-1]+'ING'})
    else:
        raise ValueError('Unsupported language')
    return bool(forms.intersection(clue_tokens(clue,lang)))

# Frozen, individually reviewed embedded collisions for N only. Full source ID,
# exact answer and complete token are required. Related compounds are not approved.
N_EMBEDDED = {
    ('oewn:493ec752ee834eac68903128aa613db6bce7710b:02676145-n','ACE'): frozenset({'FACE'}),
    ('oewn:493ec752ee834eac68903128aa613db6bce7710b:03364796-n','FLAT'): frozenset({'DEFLATED'}),
    ('oewn:493ec752ee834eac68903128aa613db6bce7710b:03502782-n','HAT'): frozenset({'THAT'}),
    ('oewn:493ec752ee834eac68903128aa613db6bce7710b:04545847-n','VICE'): frozenset({'DEVICE'}),
}

def n_turkish_forms(word):
    """Bounded extra case/possessive forms; conservative, not a stemmer."""
    w = upper(word, 'tr')
    vowels = [c for c in w if c in 'AEIİOÖUÜ']
    if not vowels: return {w}
    i = dict(zip('AEIİOÖUÜ','IİIİUÜUÜ'))[vowels[-1]]
    a = 'A' if vowels[-1] in 'AIOU' else 'E'
    stems = {w}
    if len(w) >= 4 and w[-1] in 'PÇTK':
        stems.add(w[:-1]+{'P':'B','Ç':'C','T':'D','K':'Ğ'}[w[-1]])
        if w.endswith('NK'): stems.add(w[:-1]+'G')
    if w in TR_DROPS: stems.add(TR_DROPS[w])
    stems.update({'HAK':{'HAKK'},'HİS':{'HİSS'},'AF':{'AFF'},'ZAN':{'ZANN'}}.get(w,()))
    forms = {w}
    for stem in stems:
        vowel = stem[-1] in 'AEIİOÖUÜ'
        for suf in [i,a,i+'N',i+'M',i+'N'+i,i+'N'+a,i+'N'+i+'N',i+'NDA',i+'NDE',i+'NDAN',i+'NDEN',i+'MIZ',i+'MİZ',i+'MUZ',i+'MÜZ']:
            forms.add(stem+('Y' if vowel else '')+suf)
        if vowel:
            forms.update(stem+suf for suf in ['N','M','N'+i,'N'+a,'N'+i+'N','NDA','NDE','NDAN','NDEN','S'+i,'S'+i+'N'+a,'S'+i+'N'+i])
    # Plural is followed by bounded case/possessive endings; harmony after LAR/LER.
    plural=w+'L'+a+'R'; pi='I' if a=='A' else 'İ'
    forms.update(plural+suf for suf in ['',pi,a,pi+'N',pi+'M',pi+'N'+pi,pi+'N'+a,pi+'N'+pi+'N','D'+a,'D'+a+'N',pi+'ND'+a+'N',pi+'ND'+a])
    return forms

def boundary_answer_leak(word, clue, lang, approved=()):
    """Fail closed except reviewed non-prefix collisions of 3-4 letter answers.

    Approvals never override exact tokens or known inflections. Unlisted or
    related embedded words remain blocked; K/L/M keep the old substring rule.
    """
    w=upper(word,lang); tokens=clue_tokens(clue,lang)
    if answer_form_leak(word,clue,lang) or lang=='tr' and n_turkish_forms(word).intersection(tokens):
        return True
    if w not in upper(clue,lang): return False
    if not 3<=len(w)<=4: return True
    collisions={t for t in tokens if w in t}
    return not collisions or any(t.startswith(w) or t not in approved for t in collisions)

# O-only conservative ambiguity screen. Function words and generic labels are
# removed for this heuristic, never from the published source definition.
SHORT_GENERIC = {
    'tr': frozenset('BİR BİÇİM BİÇİMİ TÜR TÜRÜ ŞEY ŞEYLER ŞEYİN DURUM DURUMU OLAN OLMA OLARAK VE VEYA İLE GİBİ VB BU İÇİN KİMSE NESNE ARAÇ MADDE YER İŞ'.split()),
    'en': frozenset('A AN THE OF IN ON TO FOR BY WITH AND OR AS IS ARE BE BEING THAT WHICH SOME ANY KIND TYPE THING THINGS OBJECT DEVICE TOOL PERSON PLACE'.split()),
}

def short_clue_terms(lang, clue):
    return frozenset(t for t in clue_tokens(clue,lang) if t not in SHORT_GENERIC[lang] and any(c.isalpha() for c in t))

def short_clue_risk(lang, clue):
    """Reject fewer than two distinct informative tokens (not semantic proof)."""
    return len(short_clue_terms(lang,clue)) < 2

def short_clue_conflicts(rows, baseline=()):
    """Flag near-identical short lexical clues for same-length answers only.

    Cross-language and different grid lengths cannot compete for that slot.
    This is a conservative review heuristic, not a synonym dictionary.
    """
    from collections import defaultdict
    known=defaultdict(list); conflicts=[]
    def add(row):
        lang,src,w,c=row; terms=short_clue_terms(lang,c)
        if 2 <= len(terms) <= 4:
            known[(lang,len(upper(w,lang)))].append((row,terms))
    for row in baseline: add(row)
    for row in rows:
        lang,src,w,c=row; terms=short_clue_terms(lang,c)
        if 2 <= len(terms) <= 4:
            for other,ot in known[(lang,len(upper(w,lang)))]:
                if upper(w,lang)==upper(other[2],lang): continue
                shared=len(terms & ot); union=len(terms | ot)
                if shared>=2 and shared/union>=.75:
                    conflicts.append({'language':lang,'answer':w,'sourceId':src,'otherAnswer':other[2],'otherSourceId':other[1],'score':shared/union})
        add(row)
    return conflicts

def sense_conflicts(rows, baseline=()):
    """Same provider sense and slot length, across pinned file blobs.

    Only recognized, well-formed source IDs participate; no cross-provider
    equivalence or inferred synonym claims. Historical rows remain untouched.
    """
    from collections import defaultdict
    known = defaultdict(list)
    conflicts = []
    def key(row):
        lang, src, word, clue = row
        patterns = {'tr': r'kenet:[0-9a-f]{40}:(TUR10-\d{7})',
                    'en': r'oewn:[0-9a-f]{40}:(\d{8}-n)'}
        match = re.fullmatch(patterns.get(lang, r'(?!)'), src)
        return (lang, match[1], len(upper(word, lang))) if match else None
    for row in baseline:
        k = key(row)
        if k is not None: known[k].append(row)
    for row in rows:
        k = key(row)
        if k is None: continue
        lang, src, word, clue = row
        for other in known[k]:
            if upper(word, lang) != upper(other[2], lang):
                conflicts.append({'language': lang, 'answer': word, 'sourceId': src,
                                  'otherAnswer': other[2], 'otherSourceId': other[1]})
        known[k].append(row)
    return conflicts

def validated_rows(raw, version='K'):
    rows, words, clues, ids = [], set(), set(), set()
    for number, line in enumerate(raw.splitlines(), 1):
        parts = line.split('\t')
        if len(parts) != 5:
            raise ValueError(f'Invalid field count at row {number}')
        lang, source, record, word, clue = parts
        if (source == 'shape' and version not in ('S','T')) or (source == 'motive' and version not in ('R','S','T')):
            raise ValueError(f'Unknown or mismatched source at row {number}')
        if source not in SOURCES or SOURCES[source][0] != lang or (version not in ('N','O','P','Q','R','S','T') and source in {'object','artifact'}):
            raise ValueError(f'Unknown or mismatched source at row {number}')
        prefix, pattern = SOURCES[source][1:]
        if not re.fullmatch(pattern, record) or not re.fullmatch(ALPHABET[lang], word):
            raise ValueError(f'Invalid record or word at row {number}')
        if not 15 <= len(clue) <= 240 or clue != clue.strip() or any(unicodedata.category(c).startswith('C') for c in clue) or any(c in clue for c in '<>|`\\'):
            raise ValueError(f'Invalid clue at row {number}')
        w, c = upper(word, lang), upper(clue, lang)
        leak = boundary_answer_leak(word,clue,lang,N_EMBEDDED.get((prefix+record,w),())) if version in ('N','O','P','Q','R','S','T') else w in c
        if leak or (lang, w) in words or (lang, c) in clues or (source, record) in ids:
            raise ValueError(f'Answer leak or duplicate at row {number}')
        if any(unicodedata.normalize('NFC', s) != s for s in parts):
            raise ValueError(f'Non-NFC record at row {number}')
        words.add((lang, w)); clues.add((lang, c)); ids.add((source, record))
        rows.append([lang, prefix + record, word, clue])
    if not rows or {r[0] for r in rows} != {'tr', 'en'}:
        raise ValueError('Both languages required')
    return rows

def build(raw, expected, version="K"):
    if version not in ("K", "L", "M", "N", "O", "P", "Q", "R", "S", "T"):
        raise ValueError("Unsupported frozen package version")
    if not re.fullmatch(r'[0-9a-f]{64}', expected) or hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError('Selection SHA256 mismatch')
    rows = validated_rows(raw.decode('utf-8'), version)
    if version in ('L','M','N','O','P','Q','R','S','T') and near_clue_conflicts(rows):
        raise ValueError('Near-duplicate clue in new selection')
    if version == 'M' and any(answer_form_leak(w,c,l) for l,_,w,c in rows):
        raise ValueError('Inflected answer leak in new selection')
    if version in ('O','P','Q','R','S','T') and (any(short_clue_risk(l,c) for l,_,w,c in rows) or short_clue_conflicts(rows)):
        raise ValueError('Short clue ambiguity in new selection')
    if version in ('P','Q','R','S','T') and sense_conflicts(rows):
        raise ValueError('Source sense conflict in new selection')
    data = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
    metadata = ''
    if version in ('N','O','P','Q','R','S','T'):
        embedded = [[l,src,w,sorted(N_EMBEDDED[(src,upper(w,l))])] for l,src,w,c in rows if (src,upper(w,l)) in N_EMBEDDED and upper(w,l) in upper(c,l)]
        metadata = ',embedded:Object.freeze('+json.dumps(embedded,ensure_ascii=False,separators=(',',':'))+'.map(r=>Object.freeze([r[0],r[1],r[2],Object.freeze(r[3])])))'
    return (f'/* Frozen KD-05{version} reviewed lexical selection; licenses/kd05{version.lower()}-NOTICE.txt. */\n'
            '(function(root){const definitions=' + data + ';\n'
            'const api=Object.freeze({definitions:Object.freeze(definitions.map(Object.freeze))'+metadata+'});'
            "if(typeof module==='object'&&module.exports)module.exports=api;"
            'if(root)root.CrystalClueDataKD05'+version+'=api;})(globalThis);\n')

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('selection', type=Path); p.add_argument('sha256'); p.add_argument('output', type=Path)
    p.add_argument('--version', choices=['K','L','M','N','O','P','Q','R','S','T'], default='K')
    args = p.parse_args()
    args.output.write_text(build(args.selection.read_bytes(), args.sha256, args.version), encoding='utf-8')

if __name__ == '__main__':
    main()
