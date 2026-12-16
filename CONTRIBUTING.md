# Contributing to TALO

TALO v0.1 is a kickstart, not a cathedral. Bring data, recordings, arguments, and words.

## Propose a word

1. **Check the laws** (`SPEC.md` §2): only the 12 letters `a e i o u m t k s l w y`;
   parses as (C)V syllables; does not duplicate an existing form; does not squat on a
   reserved monosyllable (`la le li lu me mo wo wu ya ye yi yo yu`) without a claim discussion.
2. **Check the neighbours:** run the validator — minimal pairs (edit distance 1) go on the
   ASR watch-list. If yours lands next to a high-frequency word, expect a debate.
3. **Justify the slot:** what English prompt-phrase does this word replace, how often do
   you say that phrase when talking to an AI, and why this form (compounding? mnemonic?
   systematic paradigm)? "It sounds cool" is admissible evidence but rarely sufficient.
4. **Edit `data/lexicon.json` only** (canonical source), then copy it to the site mirror:
   `Copy-Item data\lexicon.json docs\assets\lexicon.json` — the validator refuses a stale
   mirror, which is the point.
5. **Run the bouncer:** `python scripts/validate_lexicon.py` must print `OK`.
6. **Record it (optional but beloved):** `powershell -ExecutionPolicy Bypass -File scripts\generate_audio.ps1`
   regenerates all word/phrase audio (Windows SAPI, Microsoft Zira). Human recordings are
   better and are accepted at `docs/audio/words/<word>.wav` — phone voice notes count.
7. Open a PR describing 1–6. Use the issue template shape if unsure:
   *Word / English it replaces / Why this form / Example sentence.*

## Benchmark timings

Read any of the 13 phrases aloud in English and in TALO (3 runs, stopwatch or any timer),
or dictate a real instruction to your AI both ways and keep both transcripts + clocks.
Open an issue titled `[benchmark] your name — date` with: speaker conditions (native
language, mic), phrase IDs, times per run, and transcripts verbatim — including when
the ASR makes TALO sound like a groceries list. Aggregated, anonymized results feed the
v0.2 benchmark table; losses are published at equal size. See `RESEARCH.md` protocols H1–H3.

## Code (site & scripts)

- Zero dependencies, zero build step. The site is hand-written HTML/CSS/JS in `docs/`;
  if a change needs `npm install`, it needs a very good reason and a separate discussion.
- `data/lexicon.json` is the single source of truth. Site copy that quotes counts
  (111 words, 26 monosyllables, phrase syllables) must be regenerated/checked against it.
- Keep the tone split sacred: **funny copy, serious numbers.** Jokes may be stupid;
  benchmarks may not.
- Test locally: `python -m http.server -d docs 8000`, then exercise search, filters,
  audio buttons, builder, flashcards, and the benchmark slider.

## Recordings

Native speakers: currently zero (statistically thriving). The most valuable contribution
to the project is a human voice saying `docs/audio/phrases/p1.wav`-style sentences —
any accent, any room. Same filenames, better microphone trumps our text-to-speech robot
(`scripts/generate_audio.ps1` documents the respelling trick: TALO vowels are synthesized
as `ah/eh/ee/oh/oo` so an English voice doesn't read letter names — `ee`, not `ih`:
`ih` is respelling-speak for the /ɪ/ in *bit* and a real TTS reads it as I-H. Zira also
letter-spells `koh`/`keh`/`seh`, so those three syllables are SSML phoneme overrides in the
generator — and `ko` respells to `koe` in the browser).

## Ground rules

Be excellent to each other and terrible to bad evidence. Disagree with TALO itself freely —
that is what issues are for.
