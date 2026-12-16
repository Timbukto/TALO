# TALO Specification v0.1

Status: experimental kickstart release. The validator is normative: a word that fails
`scripts/validate_lexicon.py` is not TALO, however lovely it sounds.

## 1. Name and intent

**TALO** — *Terse AI Language, Oral-first* — pronounced /ˈtalo/ ("TAH-loh").
In TALO itself: `ta` (say/write) + `lo` (more/again) ≈ "say [more], efficiently."
The acronym is a joke with a purpose: it took longer to coin than the language takes to say.

Designed receiver: a machine (ASR + LLM) with shared conversational context.
Designed sender: a human speaking comfortably, dictating instructions, prompts,
questions, edits, and commands. Poetry, negotiation and flirting remain an English
jam session; TALO makes no claim on them in v0.1.

## 2. Phonology (the laws)

1. **Inventory — 12 phonemes.** Consonants (7): /m t k s l w j/, written `m t k s l w y`.
   Vowels (5): /a e i o u/, written `a e i o u`. No other letters exist in TALO words.
   - No voiced/unvoiced cognate pairs (`p/b`, `t/d`, `k/g`, `s/z`): the contrasts that
     survive are maximally separated in manner and place, chosen for noisy-microphone robustness.
   - `y` is /j/ as in *yes*, *year*, *you* — never the vowel of *sky*.
2. **Syllable shape — (C)V only.** Every syllable is an optional single consonant plus
   exactly one vowel. No clusters, no codas, no diphthongs in the core vocabulary.
   Consequences: vowel count = syllable count; syllable boundaries are unambiguous;
   mouth movement never has to change direction mid-syllable.
3. **Stress — always syllable 1**, regardless of word length. Vowels are never reduced
   to schwa (the single biggest structural difference from English ASR input).
4. **No contrastive tone, vowel length, nasalization, or voicing.**
5. **Length:** core words are 1–2 syllables (proper names may reach 4:
   `alemai` German). Longer forms are compounds (§5), not roots.

The 40 legal syllables: ∅/m/t/k/s/l/w/y × a/e/i/o/u.

## 3. Morphology and word classes

- **Monosyllabic core (26 words):** pronouns, particles, question words, and the
  highest-frequency verbs/modals. Assigned by intended frequency in AI-directed speech
  (Zipf's brevity law applied deliberately, not emergently).
- **Disyllabic roots:** content verbs, nouns, adjectives. Arbitrary-but-lexicalized
  in v0.1; etymologies are mnemonics, not obligations.
- **Reserved syllables** (unassigned as standalone words in v0.1): `la le li lu me mo
  wo wu ya ye yi yo yu`. Reserved ≠ forbidden inside compounds (e.g. `lumo` month uses
  `lu+mo`). Their purpose is collision control: future monosyllables (v0.2 candidate:
  one-syllable numbers) must be claimable without homophone pile-ups.
- **Reduplication** is lexicalized (`lulu` fast, `mimi` small) and productive for
  "again!": repeating a word requests repetition. Intensification by repetition only;
  there is no comparative/superlative morphology (`sulu` slow, `sulu lo` even slower
  by periphrasis if ever needed — the AI will understand).

## 4. Syntax (the frame)

```
[ka ?] [si if] [u NOT] VERB [TARGET] [RECIPIENT] [DETAIL …]
```

Word order is fixed SVO-flavoured **verb-early**: intent markers first (streaming
parsers can branch immediately), then verb, then target.

| Phenomenon | TALO rule | Example |
|---|---|---|
| Articles | zero — definiteness comes from shared context | `tako i` = this/the file |
| Copula | zero — adjectives are predicates | `moto e` = you are wrong |
| Agreement/conjugation | zero | one verb form, all persons/times |
| Plural | zero by default; `su` (all), numbers, or `wa/we/wi` pronouns when meaning-bearing | `toki` dog/dogs |
| Negation | `u` immediately before verb/predicate | `u mu lalo yaso` don't want a long explanation |
| Questions | `ka` sentence-initial (intonation optional); `ke/ki/ko/ku/kumo` for wh-words | `ka kumo tako …` |
| Conditionals | `si` opens the if-clause | `si … , so …` |
| Sequence | `so` = then/next; juxtaposition joins clauses (**zero conjunction** is grammatical) | `teta i wamu, so ti a` |
| Modifiers | follow the noun (post-nominal), any order | `kati wiyo` funny cat; `tako lalo i` this long file |
| Possession | noun + possessor, no clitic | `tamo a` my name; `mele e` your message |
| Time/aspect | default present; `se` postverbal = done/already/completed; adverbs `siyo/yelo/yumo` | `masi musi se` = fixed the bug (already) |
| Pronoun-drop | **Fast TALO register**: omit `a`/`e` when chat context fixes speaker/listener (the AI-chat default) | `ti lita tamo kati wiyo` (show me a list of funny cat names) |

English word order inside a TALO sentence is tolerated (the receiver is a language model,
not a finite-state machine) but is not the taught form.

## 5. Word formation for new concepts

1. **Compounding:** glue two root syllables/words by domain+function
   (`weki` website ≈ web-thing; `kosi` app/screen). Novel compounds are meant to be
   *inferred by the AI listener* compositionally — degradation is graceful.
2. **Loan adaptation:** foreign words are respelled to the 12 letters and (C)V-only
   (`alemai` German; the letter `p` does not survive immigration). Numbers v0.1 are
   adapted loans (`wamu` one, `tolu` two, `tilu` three, `wolu` four, `wayu` five,
   `siku` six, `sewu` seven, `witu` eight, `yayi` nine, `temu` ten) — see Roadmap
   for the known 20-syllable counting embarrassment.
3. **Homophone ban:** no two core words share a form. Minimal pairs (edit distance 1)
   are reported by the validator as an ASR watch-list (199 pairs in v0.1 — mostly the
   monosyllabic vowel paradigm, where the contrast *is* the vowel, maximally distinct
   by design). Content-word minimal pairs are reviewed case-by-case.

## 6. Registers

- **Full TALO:** all pronouns/markers present. For learning, human listeners, and
  genuinely ambiguous chats.
- **Fast TALO:** pronoun-drop + zero conjunction + telegraphic compression.
  The default for AI dictation. Both registers are the same language; Fast TALO
  is what the benchmark's future claims measure.

## 7. Orthography

One letter = one phoneme = one keystroke everyone already owns.
`y` is always the consonant /j/. Spacing is by word; punctuation is not pronounced
(`ka … ?` — the question mark is the marker `ka`, written for the human reader).

## 8. Non-goals (v0.1)

Tense paradigms, politeness levels, case marking, gender, relative clauses,
idioms, and a word for "smartphone" (three candidates, zero consensus, one headache).
