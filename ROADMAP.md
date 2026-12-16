# TALO roadmap

## v0.1 — kickstart (this release)
- 111-word lexicon, 13 phrases, full spec (`SPEC.md`), research notes (`RESEARCH.md`)
- Live site with pronunciation audio for every word and phrase
- Validator + honest benchmark (including phrases where TALO loses)
- Known embarrassments, admitted in public: two-syllable numbers (counting 1–10 costs
  20 syllables), synthetic-only audio, no ASR corpus, no measured human data at all

## v0.2 — numbers, voices, first measurements
- **One-syllable numbers** from the reserved pile (`le li lu me mo wo wu ya ye yi yo yu`):
  debate, assign, cortisol. Target: count to ten in 10 syllables.
- Human recordings of the phrasebook (any accent) replacing/augmenting TTS audio
- Hypothesis H1 study (articulation rate) — at least a self-run cohort, published either way
- LLM parity spot-checks (H3) with the lexicon pasted as context; publish failures verbatim

## v0.3 — ASR corpus & second benchmark
- Open TALO speech corpus (phrasebook × many speakers × many microphones)
- H2 ASR word-error-rate comparison, 2+ engines, pre-registered scoring
- Independent replication of the phrase benchmark by someone who did not invent TALO
- Lexicon expansion toward 300 words, guided by *logged* dictation failures, not vibes

## v1.0 — "a person could actually use this daily"
- Measured, replicated advantage on long-form dictation (syllables, words, seconds, WER)
- Fine-tuned/open ASR profile for TALO + system-context pack for major LLMs
- Teaching path that gets a learner from zero to Fast TALO dictation in under an hour

## Someday / explicitly not promised
- A word for "smartphone" (three candidates; one headache)
- Relative clauses, politeness morphology, or poetry mode
- Beating English at four-word commands like `Fix this bug now.` We did the math.
  English wins that one forever, and we respect a worthy opponent.
