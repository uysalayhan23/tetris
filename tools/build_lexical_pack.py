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
    'aile': ('tr', 'kenet:a7290489899ee0aad11415b0000bef31bc127e03:', r'TUR10-\d{7}'),
    'bilim': ('tr', 'kenet:d1c9f42a0fb80f560b2ab1c254908c6bcdeddccf:', r'TUR10-\d{7}'),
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

def validated_rows(raw):
    rows, words, clues, ids = [], set(), set(), set()
    for number, line in enumerate(raw.splitlines(), 1):
        parts = line.split('\t')
        if len(parts) != 5:
            raise ValueError(f'Invalid field count at row {number}')
        lang, source, record, word, clue = parts
        if source not in SOURCES or SOURCES[source][0] != lang:
            raise ValueError(f'Unknown or mismatched source at row {number}')
        prefix, pattern = SOURCES[source][1:]
        if not re.fullmatch(pattern, record) or not re.fullmatch(ALPHABET[lang], word):
            raise ValueError(f'Invalid record or word at row {number}')
        if not 15 <= len(clue) <= 240 or clue != clue.strip() or any(unicodedata.category(c).startswith('C') for c in clue) or any(c in clue for c in '<>|`\\'):
            raise ValueError(f'Invalid clue at row {number}')
        w, c = upper(word, lang), upper(clue, lang)
        if w in c or (lang, w) in words or (lang, c) in clues or (source, record) in ids:
            raise ValueError(f'Answer leak or duplicate at row {number}')
        if any(unicodedata.normalize('NFC', s) != s for s in parts):
            raise ValueError(f'Non-NFC record at row {number}')
        words.add((lang, w)); clues.add((lang, c)); ids.add((source, record))
        rows.append([lang, prefix + record, word, clue])
    if not rows or {r[0] for r in rows} != {'tr', 'en'}:
        raise ValueError('Both languages required')
    return rows

def build(raw, expected, version="K"):
    if version not in ("K", "L"):
        raise ValueError("Unsupported frozen package version")
    if not re.fullmatch(r'[0-9a-f]{64}', expected) or hashlib.sha256(raw).hexdigest() != expected:
        raise ValueError('Selection SHA256 mismatch')
    rows = validated_rows(raw.decode('utf-8'))
    if version == 'L' and near_clue_conflicts(rows):
        raise ValueError('Near-duplicate clue in new selection')
    data = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
    return (f'/* Frozen KD-05{version} reviewed lexical selection; licenses/kd05{version.lower()}-NOTICE.txt. */\n'
            '(function(root){const definitions=' + data + ';\n'
            'const api=Object.freeze({definitions:Object.freeze(definitions.map(Object.freeze))});'
            "if(typeof module==='object'&&module.exports)module.exports=api;"
            'if(root)root.CrystalClueDataKD05'+version+'=api;})(globalThis);\n')

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('selection', type=Path); p.add_argument('sha256'); p.add_argument('output', type=Path)
    p.add_argument('--version', choices=['K','L'], default='K')
    args = p.parse_args()
    args.output.write_text(build(args.selection.read_bytes(), args.sha256, args.version), encoding='utf-8')

if __name__ == '__main__':
    main()
