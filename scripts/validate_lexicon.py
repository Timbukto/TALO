#!/usr/bin/env python3
"""TALO lexicon validator.

Checks the laws of TALO v0.1 against data/lexicon.json:
  1. Alphabet: only a e i o u m t k s l w y may appear.
  2. Syllables: every word parses as (C)V (C)V ... with C in {m,t,k,s,l,w,y}.
  3. No duplicate forms, no reserved monosyllable used as a standalone word.
  4. Every multiword phrase uses only lexicon words.
  5. Reports (does not fail) minimal pairs at edit distance 1.

Run:  python scripts/validate_lexicon.py
Exit code 0 = legal, 1 = illegal word in the building.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEX = ROOT / "data" / "lexicon.json"

VOWELS = set("aeiou")
CONSONANTS = set("mtkslwy")
ALLOWED = VOWELS | CONSONANTS
SYLLABLE = re.compile(r"[mtkslwy]?[aeiou]")


def syllabify(word: str):
    """Return list of syllables if `word` is fully (C)V-parseable, else None."""
    parts, i = [], 0
    while i < len(word):
        m = SYLLABLE.match(word, i)
        if not m:
            return None
        parts.append(m.group(0))
        i = m.end()
    return parts


def edit_distance(a: str, b: str) -> int:
    if a == b:
        return 0
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def english_syllables(text: str) -> int:
    """Rough vowel-group estimator. Labelled an estimate everywhere it is used."""
    words = re.findall(r"[a-z']+", text.lower())
    total = 0
    for w in words:
        groups = re.findall(r"[aeiouy]+", w)
        n = len(groups)
        if w.endswith("e") and n > 1 and not w.endswith(("le", "ee", "ye")):
            n -= 1
        total += max(n, 1)
    return total


def main() -> int:
    mirror = ROOT / "docs" / "assets" / "lexicon.json"
    if mirror.exists() and mirror.read_bytes() != LEX.read_bytes():
        print("FAIL: docs/assets/lexicon.json is stale. Re-copy:  Copy-Item data\\lexicon.json docs\\assets\\lexicon.json")
        return 1
    data = json.loads(LEX.read_text(encoding="utf-8"))
    words = data["words"]
    errors, warnings = [], []

    seen = {}
    for w in words:
        t = w["talo"]
        if t in seen:
            errors.append(f"duplicate form: {t!r}")
        seen[t] = w
        bad = sorted(set(t) - ALLOWED)
        if bad:
            errors.append(f"{t!r}: illegal letters {bad} (TALO has 12 letters; one of yours is a tourist)")
        syl = syllabify(t)
        if syl is None:
            errors.append(f"{t!r}: not (C)V syllables - cluster, coda, or diphthong detected")
        elif len(syl) == 1 and t in data["meta"].get("reservedSyllables", []):
            errors.append(f"{t!r}: monosyllable is RESERVED for a future release")

    lexicon = set(seen)
    for p in data.get("phrases", []):
        tokens = [tok.strip(".,?!") for tok in p["talo"].split()]
        tokens = [t for t in tokens if t]
        for tok in tokens:
            if tok not in lexicon:
                errors.append(f"phrase {p['id']}: {tok!r} is used but not in the lexicon")

    forms = sorted(lexicon)
    for i, a in enumerate(forms):
        for b in forms[i + 1:]:
            if abs(len(a) - len(b)) <= 1 and edit_distance(a, b) == 1:
                warnings.append(f"minimal pair (ASR watch-list): {a} / {b}")

    verbose = "--verbose" in sys.argv
    shown = warnings if verbose else warnings[:25]
    for w in shown:
        print("WARN  " + w)
    if not verbose and len(warnings) > len(shown):
        print(f"WARN  ... and {len(warnings) - len(shown)} more minimal pairs (run with --verbose for the full ASR watch-list)")

    if errors:
        print(f"\nFAIL: {len(errors)} problem(s)")
        for e in errors:
            print("  - " + e)
        return 1

    total_syl = sum(len(syllabify(w["talo"])) for w in words)
    print(f"\nOK: {len(words)} words, {total_syl} syllables total, "
          f"{sum(1 for w in words if len(syllabify(w['talo'])) == 1)} monosyllabic core words.")
    print(f"Minimal pairs on the watch-list: {len(warnings)} (reviewed, not banned: TALO vowels are maximally distinct).")
    print("\nPhrase benchmark (English syllables are ESTIMATED; TALO syllables are exact: one vowel = one syllable):")
    print(f"{'id':<4} {'EN words':>8} {'EN syl*':>8} {'TALO words':>10} {'TALO syl':>8}  saving")
    for p in data.get("phrases", []):
        en_w = len(p["en"].split())
        en_s = english_syllables(p["en"])
        ta_tokens = [t.strip(".,?!") for t in p["talo"].split() if t.strip(".,?!")]
        ta_s = sum(len(syllabify(t)) for t in ta_tokens)
        save = round(100 * (1 - ta_s / en_s)) if en_s else 0
        print(f"{p['id']:<4} {en_w:>8} {en_s:>8} {len(ta_tokens):>10} {ta_s:>8}  {save:+d}% syllables")
    return 0


if __name__ == "__main__":
    sys.exit(main())
