#!/usr/bin/env python3
"""TALO learnability analyzer.

Efficiency is only half the product. This script scores the learning side:
  1. Coverage curve: how many words must a learner know before they can say
     50% / 80% / 95% of phrasebook tokens? (Pareto: a small core does most work.)
  2. Confusability watch-list: for each word, its nearest neighbour by edit
     distance. Distance-1 neighbours are the words learners (and ASR) mix up.
  3. Vowel-only onset words: fastest to say, hardest to segment in noise.
     Listed explicitly so the speed/learnability trade-off stays visible.

Run:  python scripts/learnability.py
These are heuristics for DESIGN decisions, not learning-science results.
Human retention data (EXPERIMENTS.md E4/E5) outranks every number here.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEX = ROOT / "data" / "lexicon.json"
SYLLABLE = re.compile(r"[mtkslwy]?[aeiou]")


def syllabify(word):
    return SYLLABLE.findall(word)


def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def main():
    data = json.loads(LEX.read_text(encoding="utf-8"))
    words = {w["talo"]: w for w in data["words"]}

    # 1. Coverage curve over phrasebook tokens (each token weighted equally).
    freq = Counter()
    for p in data["phrases"]:
        for tok in p["talo"].split():
            t = tok.strip(".,?!")
            if t:
                freq[t] += 1
    total = sum(freq.values())
    ranked = freq.most_common()
    print(f"Phrasebook tokens: {total} across {len(ranked)} distinct words "
          f"(lexicon size {len(words)}; words outside phrases are for free composition).")
    covered, milestones = 0, {}
    curve = []
    for i, (word, c) in enumerate(ranked, 1):
        covered += c
        pct = 100 * covered / total
        curve.append((i, word, pct))
        for target in (50, 80, 95, 100):
            if pct >= target and target not in milestones:
                milestones[target] = (i, word)
    for target in (50, 80, 95, 100):
        n, w = milestones[target]
        print(f"  Learn the top {n:>3} phrase words and you can produce {target}% of phrasebook tokens (last added: {w}).")
    mono = [w["talo"] for w in data["words"] if len(syllabify(w["talo"])) == 1]
    mono_cov = sum(freq[w] for w in mono if w in freq)
    print(f"  The {len(mono)} monosyllabic core words alone cover "
          f"{100 * mono_cov / total:.0f}% of phrasebook tokens.")

    # 2. Confusability: nearest neighbour per word.
    forms = sorted(words)
    rows = []
    for a in forms:
        best, bd = None, 99
        for b in forms:
            if b == a or abs(len(a) - len(b)) > 1:
                continue
            d = edit_distance(a, b)
            if d < bd:
                best, bd = b, d
        rows.append((bd, a, best))
    d1 = [(a, b) for d, a, b in rows if d == 1]
    print(f"\nWords with an edit-distance-1 neighbour: {len(d1)} of {len(forms)} "
          f"(inherent to short words in a 12-letter (C)V system; vowels are maximally "
          f"spaced acoustically, which edit distance cannot see - see EXPERIMENTS.md E2).")
    print("Hardest to tell apart (first 15): " + ", ".join(f"{a}/{b}" for a, b in d1[:15]))

    # 3. Vowel-only onsets.
    vonly = [w for w in forms if w[0] in "aeiou"]
    print(f"\nVowel-only-onset words ({len(vonly)}): {' '.join(vonly)}")
    print("Fastest to articulate; segmentation relies on fixed stress + context. "
          "Candidate for the E2 A/B test (vowel-only vs CV pronouns).")

    # 4. Category learning order by phrase coverage.
    cat_tokens = Counter()
    for w, c in freq.items():
        if w in words:
            cat_tokens[words[w]["cat"]] += c
    print("\nPhrase tokens by category (suggested teaching order = coverage):")
    for cat, c in cat_tokens.most_common():
        print(f"  {cat:<10} {c:>3} tokens ({100 * c / total:.0f}%)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
