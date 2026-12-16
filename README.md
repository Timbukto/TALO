# TALO — Speak less. Mean more. To a machine that already listens.

**TALO** (*Terse AI Language, Oral-first*) is an experimental spoken language designed for one specific job: talking to AI systems by voice, faster and more reliably than English — without giving up intelligibility.

Pronounced **TAH-loh**. Two syllables. Every letter earns its keep, which is more than English can say for the `e` in `please`.

🌐 **Live site & pronunciation trainer:** https://timbukto.github.io/TALO/

Humorous on the surface. Dead serious underneath.

![Day 1 of talking to AI faster than English — Milo teaches a TALO Basics lesson on a voice-chat whiteboard ("ta suma tako i — 12 letters. 111 words.") while Zara asks "ka?", Kenji says "u ta lo", Priya says "sa!", Leo says "moto e", and Aisha wonders if that's really it.](docs/assets/talo-day1.jpg)

*Lesson 1: don't panic (yet).* — `ka?` (question?) · `u ta lo` (don't say more) · `sa!` (correct!) · `moto e` (you're wrong)

---

## Why not just dictate English faster?

Because the bottleneck was never your mouth speed. English-to-AI speech wastes syllables on machinery built for *human* listeners:

- articles, auxiliaries, do-support, subject–verb agreement
- politeness padding (`could you please…, would it be possible to…`)
- vowel reduction (schwa) that ASR then has to guess its way out of
- intent buried at the end of a polite clause, so streaming systems wait

A machine listener has a huge context window, tolerates fragments, and does not need you to say `please` to stay friends. TALO deletes the human-only redundancy and keeps the signal.

> `ta suma tako i` — say summary file this  
> "Write a short summary of this document." (−45% syllables, −43% words)

## The evidence TALO is built on

| Finding | Source | TALO's response |
|---|---|---|
| 17 languages converge on ~39 bits/sec; syllable rate trades against information density | Coupé et al., *Science Advances* 2019 | Don't fight the mouth — change the receiver (shared context, fragments OK) |
| Frequent forms shrink (Zipf's brevity law) | Zipf 1945; Bentz et al. 2016 | 1-syllable forms assigned to the highest-frequency prompt functions on purpose |
| Very small phoneme inventories are viable (Rotokas: 11; Hawaiian: ~13) | Robinson 2006 ea. | 12 letters total, maximally distinct sounds |
| Speaking (~150–196 wpm) already beats typing (~52 wpm) by ~3× | Ruan et al. 2017; Brysbaert 2019; Dhakal et al. 2018 | Attack the remaining waste: words per intent |
| ASR errs most on reduced, rapid, out-of-distribution speech | Whisper literature | Full vowels always, fixed stress, (C)V syllables only |

Full annotated notes: [`RESEARCH.md`](RESEARCH.md).

## Pronunciation: 12 letters, 40 syllables, zero gymnastics

| | a | e | i | o | u |
|---|---|---|---|---|---|
| *(none)* | a | e | i | o | u |
| **m** | ma | me | mi | mo | mu |
| **t** | ta | te | ti | to | tu |
| **k** | ka | ke | ki | ko | ku |
| **s** | sa | se | si | so | su |
| **l** | la | le | li | lo | lu |
| **w** | wa | we | wi | wo | wu |
| **y** | ya | ye | yi | yo | yu |

- Vowels: **a** father · **e** bet · **i** machine (short) · **o** go · **u** flute
- `y` = the consonant in *yes*. No `c h p f b d g n r v z`, no silent letters, no double letters.
- **Every syllable is (C)V.** No clusters (`str-`), no codas, no diphthongs in the core.
- **One vowel = one syllable.** Count vowels, know the length exactly.
- **Stress is always syllable 1.** Vowels are never reduced. No tone, no length contrast.

🎧 **Sample pronunciation (recorded, in this repo):**
[Phrasebook audio ×13](docs/audio/phrases/p1.wav) ·
[all 111 word recordings](docs/audio/words/ta.wav) (syllable-by-syllable, classroom speed) ·
or just use the live site's ▶ buttons, which play the same files.

## Grammar in 60 seconds

```
[ka ?] + [u not] + VERB + TARGET + DETAIL…
```

- `ka` first = question · `u` before the verb = not · `si` first = if/when
- Zero copula: `moto e` = "you [are] wrong"
- Zero articles, zero conjugation, zero obligatory plural (`toki` = dog/dogs)
- Adjectives follow the noun: `kati wiyo` = funny cat
- Possessor follows the noun: `tamo a` = my name
- Time: default now; `se` after verb = done; `siyo` now · `yelo` yesterday · `yumo` tomorrow
- **Fast TALO:** drop `a` (I) / `e` (you) when the AI chat context already knows. It always knows.

## The core words (the 26 that carry the language)

| TALO | Means | TALO | Means |
|---|---|---|---|
| `a` | I / me | `ta` | say, write, tell |
| `e` | you (the AI) | `ti` | show, give, send |
| `i` | it / that | `mi` | know, think |
| `wa` / `we` / `wi` | we / you-all / they | `mu` | want, need |
| `u` | not / no | `ma` | have, there is |
| `ka` | ? (question) | `se` | done, already |
| `o` | and, also | `sa` | yes, correct |
| `so` | then, next | `lo` | again, more |
| `si` | if, when | `su` | all, every |
| `to` | to, for | `tu` | do, make, build |

Questions: `ke` what · `ki` who · `ko` where · `ku` why/how · `kumo` how many.  
Full 111-word lexicon with audio: [live site](https://timbukto.github.io/TALO/#lexicon) or [`data/lexicon.json`](data/lexicon.json) (canonical source).

## Benchmark: receipts, not vibes

Measured with `python scripts/validate_lexicon.py`. TALO syllables are **exact**
(one vowel = one syllable); English syllables are an *estimate* (vowel-group heuristic), marked `*`.

| # | EN words | EN syl* | TALO words | TALO syl | Δ syllables |
|---|---:|---:|---:|---:|---:|
| p1 "Write a short summary of this document." | 7 | 11 | 4 | 6 | **+45%** |
| p2 "Can you show me a funny list of cat names?" | 10 | 12 | 7 | 11 | +8% |
| p3 "Fix this bug now." | 4 | 4 | 4 | 7 | **−75% (English wins)** |
| p4 "I don't want a long explanation…" | 12 | 16 | 7 | 11 | +31% |
| p5 "Translate this into German, but keep it funny." | 8 | 12 | 5 | 11 | +8% |
| p6 "Who wrote this book?" | 4 | 4 | 4 | 5 | −25% (English wins) |
| p7 "Make a website about dogs for children." | 7 | 10 | 6 | 10 | 0% |
| p8 "I like you. You are wrong." | 6 | 6 | 4 | 6 | 0% |
| p9 "Don't send that message. Check it first…" | 10 | 11 | 10 | 13 | −18% (English wins) |
| p10 "Tell me a short funny story about a dog." | 9 | 12 | 6 | 11 | +8% |
| p11 "How many files are there? List them all." | 8 | 10 | 6 | 9 | +10% |
| p12 "Hello! Speak TALO with me, fast but serious." | 8 | 11 | 5 | 9 | +18% |
| p13 flagship long prompt | 27 | 38 | 15 | 27 | **+29%** |

**Where TALO loses:** four-word commands. English is already compressed there, and honesty is
cheaper than hype. TALO's edge compounds with length, politeness and subordination — exactly
what a real prompt is made of.

**Learnability is benchmarked too** (`scripts/learnability.py`, [`EXPERIMENTS.md`](EXPERIMENTS.md)):
the top 13 phrasebook words cover 50% of phrase tokens and 31 cover 80% — but 101 of 111 words
have a one-letter neighbour, and the fastest words (`a e i u`) are the hardest to tell apart.
No future change merges unless it saves syllables *and* holds measured human day-7 recall.

**Unproven claims are labelled hypotheses** (see [`RESEARCH.md`](RESEARCH.md)):
H1 (C)V-only speech sustains higher syllable rates · H2 lower ASR word-error rate for TALO ·
H3 LLM intent execution at parity when given the lexicon. Protocols and your timings welcome.

## Try it in 10 minutes

1. Learn the 26 core words above (they're on the site as flashcards with audio).
2. Say phrase p1–p13 aloud using [`docs/audio/phrases/`](docs/audio/phrases/p1.wav).
3. Dictate a real instruction to your AI both ways. Time both. Publish both — especially if TALO loses.

## Project layout

```
data/lexicon.json          canonical lexicon + phrasebook (single source of truth)
docs/                      GitHub Pages site (zero build step, zero dependencies)
  index.html  assets/style.css  assets/app.js  assets/lexicon.json (mirror — validator enforces sync)
  assets/talo-day1.jpg       "Day 1" voice-chat lesson illustration (README + site hero)
  audio/words/*.wav        111 word recordings (classroom-speed syllables)
  audio/phrases/*.wav      13 phrase recordings
scripts/validate_lexicon.py   the bouncer: alphabet, (C)V law, duplicates, reserved syllables, benchmark
scripts/learnability.py       coverage curve (13 words = 50% of phrasebook tokens) + confusability watch-list
scripts/generate_audio.ps1    regenerate all audio (Windows SAPI / Zira voice)
SPEC.md  RESEARCH.md  EXPERIMENTS.md  CONTRIBUTING.md  ROADMAP.md
```

Local dev: `python -m http.server -d docs 8000` then open http://localhost:8000 — or just open the live site.

## Status & contributing

**v0.1 (kickstart):** 111 words, 13 phrases, this site, validator, recordings. Known embarrassments
listed in [`ROADMAP.md`](ROADMAP.md) (two-syllable numbers — counting to ten TALO-style takes 20 syllables;
the reserved monosyllables are earmarked to fix exactly that).

Contributions welcome: words (with justification), recordings in any accent, benchmark timings,
ASR experiments, and arguments. See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## License

Code & site: MIT. Lexicon & docs text: CC-BY-SA 4.0. See [`LICENSE`](LICENSE).

---

**TALO — the AI language that makes no mistakes!** *(All mistakes are the speaker's.)*
In TALO: `u tu musi` — *not make error* (`u` not · `tu` make · `musi` error; plural is zero, so the one form covers mistake/mistakes). Full boast: `talo u tu musi`.

*salu.* — hello costs two syllables. In Fast TALO you may skip it. The AI does not have feelings about this. Probably.
