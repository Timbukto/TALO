# TALO research notes

Annotated sources behind the design, what each one does and does *not* license us to
claim, and the experiments that would settle the open hypotheses. Numbers below are as
reported by the cited works; TALO's own benchmark lives in `data/lexicon.json` phrases
p1–p13 and is reproducible with `python scripts/validate_lexicon.py`.

## 1. The ~39 bits/second wall (and why it doesn't block TALO)

- **Coupé, Oh, Pellegrino & Marsico (2019), "Different languages, similar encoding
  efficiency", *Science Advances* 5(9): eaaw2594.** Seventeen languages; information
  density per syllable (5–8 bits) trades off against syllable rate (≈4.3–9.1 syllables/s
  across speakers; mean 6.63 syllables/s for the corpus), yielding a strikingly constant
  information rate of **~39.15 bits/s (SD 5.10)**.
  → *Design consequence:* no syllable-shuffling beats physics for a human listener.
  TALO therefore changes the **receiver**: shared context (the chat), tolerance of
  fragments, and zero social overhead. Shannon-wise, TALO is mostly *deleting redundancy
  the receiver never needed* — articles, copula, agreement, politeness — and spending
  the channel on intent. What we claim is efficiency per *intent*, not per bit.
- **Pellegrino, Coupé & Marsico (2011), "A cross-language perspective on speech
  information rate", *Language* 87(3): 539–558.** Seven languages; e.g. Spanish speaks
  fast with light syllables (7.82 syll/s), Mandarin slowly with dense ones (5.18 syll/s),
  English 6.19 syll/s. Syllable complexity correlates with density and inversely with rate.
  → TALO picks the light-syllable end on purpose: minimal (C)V syllables sit at the
  fast-articulation extreme of this trade-off. Whether that translates to a *higher
  sustainable syllable rate at usable intelligibility* is **H1**, not a fact.

## 2. Brevity is a law, so TALO obeys it by construction

- **Zipf (1945)** observed that frequent words are short; **Bentz et al. (2016)** confirmed
  the law of abbreviation as a cross-linguistic universal; **Ferrer-i-Cancho &
  Moscoso del Prado** and later algorithmic-information framings treat it as efficiency
  optimization under a production/comprehension trade-off.
  → TALO assigns its 26 monosyllables to the functions with the highest expected frequency
  in AI-directed speech (pronouns, negation, question force, core verbs) rather than
  waiting millennia for erosion. This is the single most defensible efficiency claim in
  the spec — and it is *exactly* what the p1–p13 benchmark shows on longer sentences.

## 3. Small inventories are not a toy constraint

- **Rotokas** (Bougainville) operates with ~11 segmental phonemes (5 vowels + 6 consonants;
  Central dialect famously lacks nasals) — Robinson (2006), "The phoneme inventory of the
  Aita dialect of Rotokas", *Oceanic Linguistics* 45. **Hawaiian** manages with ~13 phonemes
  and strict (C)V syllables. **Japanese** phonotactics are near-(C)V with ~15 consonants.
  → A 12-phoneme, (C)V-only language is typologically boring in the best way: humans
  demonstrably speak such systems fluently. TALO's inventory choices additionally avoid
  voiced/unvoiced cognate pairs, trading a slightly larger syllable space for
  noise-robust contrasts.
- **Toki Pona** (~120–140 words, 14 phonemes) demonstrates the compositional-lexicon
  precedent: a tiny root set + compounding covers everyday semantics, at the cost of
  polysemy resolved by context. TALO copies the strategy (111 v0.1 roots, compounding)
  but keeps a larger, prompt-domain-targeted lexicon and treats compositionality as an
  AI-listener feature rather than a philosophy.

## 4. Voice already beat the keyboard; TALO spends that winnings

- **Ruan et al. (2017)** measured speech input at **153 wpm vs. 52 wpm** for touchscreen
  keyboards (2.93×) in English. **Dhakal et al. (2018)**, 136M keystrokes, put mean typing
  at **51.6 wpm**. **Brysbaert (2019)** reviewed oral reading at ~183 wpm; conversational
  speech is commonly measured at 150–196 wpm.
  → The remaining inefficiency is not input modality, it is *words per intent*.
  TALO's benchmark therefore reports words, syllables and estimated seconds per intent.
  WPM framing matters: at TALO's phrase-level word counts, "effective intent WPM"
  rises even where syllable parity holds — a claim the site's benchmark makes
  transparently, phrase by phrase.

## 5. ASR reality check

- **Whisper** (OpenAI, 2022) reaches near-human robustness on read English but shows
  wide word-error-rate variation across languages, accents, domains and speaking rates;
  systems trained predominantly on English inherit English pathologies (vowel reduction,
  assimilation, flapping) as *expected* input.
  → H2: TALO's full vowels, fixed stress and (C)V-only syllables are the friendliest
  possible input shape for a segmenter — but **untested until a TALO corpus exists**.
  The site's "say it back" button (browser ASR) is included precisely to demonstrate
  the current failure mode honestly.

## 6. Machines already accept telegraphic language

- LLMs routinely execute fragmentary, keyword-dense, non-sentential instructions;
  brevity-oriented prompting research (token-optimization literature) shows concise
  instructions preserve task performance at large token savings. Human precedents
  agree: radiotelephony phraseology, medical shorthand, telegraph codes and aviation
  readback formats are all TALO-shaped solutions evolved under channel pressure.
  → H3 asks whether *spoken* TALO, transcribed approximately, still executes at parity
  when the model is given the lexicon in context. The fallback (English gloss in
  parentheses while speaking) is legal in v0.1 field use and is not cheating — it is
  code-switching, which bilinguals have always done.

## Hypotheses and protocols

- **H1 — articulation rate.** *Claim:* (C)V-only monosyllabic-core speech sustains
  ≥10% higher syllables/sec than English at equal transcription accuracy.
  *Protocol:* 10 speakers × matched-intent phrase sets (EN vs TALO), timed read-aloud
  and spontaneous dictation, scored by independent transcribers. Report both rates.
- **H2 — ASR error rate.** *Claim:* off-the-shelf ASR WER on TALO dictation < WER on
  English dictation of the same intents. *Protocol:* fixed phrase set, 2+ ASR engines,
  clean-room audio, WER computed against intended transcript (+ gloss-tolerant scoring
  variant pre-registered, because "summa" for `suma` is a smaller sin than "someone"
  for `suma`).
- **H3 — LLM intent parity.** *Claim:* given the lexicon as system context, an LLM
  executes TALO intents with task-success parity to English. *Protocol:* 50 bench
  intents (the phrasebook + template variants), blind scoring, publish failures verbatim.

Null results get merged with the same enthusiasm as positive ones. That is the deal
that makes the funny version trustworthy.

## Sources

- Coupé, C., Oh, Y. M., Pellegrino, F., & Marsico, E. (2019). Different languages, similar
  encoding efficiency: Comparable information rates across the human communicative niche.
  *Science Advances*, 5(9), eaaw2594. https://www.science.org/doi/10.1126/sciadv.aaw2594
- Pellegrino, F., Coupé, C., & Marsico, E. (2011). A cross-language perspective on speech
  information rate. *Language*, 87(3), 539–558.
- Zipf, G. K. (1945). The meaning-frequency relationship of words. *Journal of General Psychology*.
- Bentz, C., Alonso, O., Horvath, A., & Dudás, A. (2016). Zipf's law of abbreviation as a
  language universal. *Lecture Notes in Computer Science* (ARCS 2016). (Cross-linguistic
  confirmation of the brevity law.)
- Robinson, S. (2006). The phoneme inventory of the Aita dialect of Rotokas. *Oceanic
  Linguistics*, 45(1), 206–209.
- Ruan, S., et al. (2017). Speech input vs. keypad input speeds in English (153 vs 52 wpm in
  subsequent citations of the study). See also: Dhakal, V. K., et al. (2018). Observations on
  typing from 136 million keystrokes. *CHI 2018* (mean 51.56 wpm).
- Brysbaert, M. (2019). How many words do we read per minute? A review and meta-analysis of
  reading rate. *Journal of Memory and Language*, 109, 104047.
- Radford, A., et al. (2022). Robust speech recognition via large-scale weak supervision
  (Whisper). OpenAI. https://github.com/openai/whisper
- Toki Pona project materials (minimal-lexicon conlang precedent): https://tokipona.org
