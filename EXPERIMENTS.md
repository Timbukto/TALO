# TALO experiments: the efficiency ↔ learnability ledger

Every proposed change to TALO must pay rent twice: what it saves in syllables/seconds,
and what it costs a human to learn, retain, and be understood. A change is adopted only
if the saving is material **and** the learning cost is measured, not vibes.

**Adoption rule (v0.1):** adopt a v0.2 change only if it saves ≥10% syllables (or ≥15%
seconds) on the benchmark phrase set *at equal measured day-7 recall and dictation
accuracy* (±5 percentage points), or saves ≥25% regardless. Elegance is not evidence.

Automated proxies live in `scripts/validate_lexicon.py` (legality + syllable benchmark)
and `scripts/learnability.py` (coverage curve, confusability, vowel-onset exposure).
Proxies pick candidates; human data decides.

---

## E1 — One-syllable numbers (efficiency win candidate)
- **Problem:** v0.1 numbers are two syllables each; counting 1–10 costs 20 syllables vs
  English's ~10. The reserved monosyllables (`le li lu me mo wo wu ya ye yi yo yu`) exist
  to fix this.
- **Candidate A (chant order):** assign by syllable-matrix order so the sequence itself is
  the mnemonic: `le`1 `li`2 `lu`3 `me`4 `mo`5 `wo`6 `wu`7 `ya`8 `ye`9 `yu`10.
- **Candidate B (loan-grades):** keep v0.1 disyllables for 1–5 (recognizably `wamu/tolu/…`),
  monosyllables for 6–10.
- **Learnability risk:** chant order may be learned as a song and lost as isolated labels
  ("which one is seven again?" — the counting-song trap). Test isolated recall, not chanting.
- **Test:** 20 learners, 10-min exposure, isolated-number recall at 10 min / 1 day / 7 days.
- **Adopt if:** day-7 isolated recall ≥90% for the winner and it cuts counting syllables 50%.

## E2 — Vowel-only core words vs CV pronouns (the central trade-off)
- **Problem:** `a e i u` (I/you/it/not) are the fastest words in TALO (~1 vowel each) and
  the most confusable: vowel-only onsets give ASR and learners no consonant landmark, and
  the validator flags the whole paradigm as edit-distance-1 minimal pairs.
- **Candidate A (status quo):** vowel paradigm `a/e/i` + plural `wa/we/wi` — maximally
  systematic (person = vowel, number = w-), so it may be *learned* as one pattern even if
  individual tokens are acoustically close.
- **Candidate B:** CV pronouns (e.g. speaker `ma`, listener `te`, …) — same syllable count,
  +~40–60 ms articulation each, consonant landmarks for segmentation.
- **Test:** (a) isolated-word identification in noise (0 dB SNR babble) — accuracy per word;
  (b) day-7 recall after equal study time; (c) dictation WER contribution of pronoun errors.
- **Decision:** if B wins recognition by >10pp but A wins recall/learning speed, consider
  the split decision already built into Fast TALO: pronouns are usually *dropped* in AI chat,
  so their cost mostly matters in Full TALO and for ASR confidence.

## E3 — Mnemonic compounds vs arbitrary roots (learning speed)
- **Problem:** `kimi` (person ≈ who+think) is transparent; `kota` (code) is not. Do
  transparent compounds actually learn faster, or does the story tax working memory?
- **Test:** two matched 20-word lists (10 transparent compounds, 10 arbitrary roots),
  counterbalanced, flashcard study to criterion; measure trials-to-criterion and day-7 retention.
- **Use:** decides v0.2 lexicon-expansion policy — compound-first vs frequency-first naming.

## E4 — The 10-minute claim (learnability baseline)
- **Claim on the site:** core-26 + phrasebook in ~10 minutes of flashcard study.
- **Test:** n≥20 naive learners, app-less flashcards, timed to (a) produce each core word
  from English gloss, (b) read p1–p13 aloud unaided. Publish the distribution, including
  the slowest quartile. If the median is 25 minutes, the site says 25 minutes.

## E5 — Fast TALO pronoun-drop (ambiguity cost)
- **Question:** dropping `a/e` saves syllables every sentence; what does it cost in
  intent errors when context is *not* a clean AI chat (shared screen, group chat, notes)?
- **Test:** dictation tasks with/without a visible interlocutor; score intent errors
  attributable to dropped pronouns. Output: rules for when Fast TALO is safe.

## Efficiency hypotheses (from RESEARCH.md, restated as experiments)
- **H1:** (C)V speech sustains higher syllables/sec than English at equal intelligibility.
- **H2:** ASR WER lower on TALO than English for matched intents.
- **H3:** LLM intent-execution parity for TALO given the lexicon as context.

## Ledger format for every future proposal
```
Change: …
Syllables saved (benchmark p1–p13 Δ): …
Words affected / new learning burden: …
Confusability delta (validator watch-list): …
Human data (recall day-7 / dictation accuracy): …
Verdict: adopt / reject / park — and the number that decided it.
```
No ledger entry, no merge. The language gets faster by being *measured* faster,
not by being declared faster — and it stays learnable by the same rule.
