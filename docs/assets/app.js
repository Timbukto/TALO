"use strict";
const $ = (s) => document.querySelector(s);
const SYLL = /[mtkslwy]?[aeiou]/g;
const syllabify = (w) => w.match(/[mtkslwy]?[aeiou]/g) || [];
const taloSyllables = (text) => text.split(/\s+/).filter(Boolean)
  .reduce((n, t) => n + syllabify(t.replace(/[.,?!]/g, "")).length, 0);
const taloWords = (text) => text.split(/\s+/).filter((t) => t.replace(/[.,?!]/g, "")).length;

function englishSyllables(text) { // labelled estimate, mirrors scripts/validate_lexicon.py
  let total = 0;
  for (const w of text.toLowerCase().match(/[a-z']+/g) || []) {
    let n = (w.match(/[aeiouy]+/g) || []).length;
    if (w.endsWith("e") && n > 1 && !/(le|ee|ye)$/.test(w)) n -= 1;
    total += Math.max(n, 1);
  }
  return total;
}

const VOWEL_RESPELL = { a: "ah", e: "eh", i: "ee", o: "oh", u: "oo" };
// "koh" gets letter-spelled (KAY-OH) by some voices; "koe" parses as one /ko/ syllable.
const SYLLABLE_RESPELL = { ko: "koe" };
const respellWord = (w) => SYLLABLE_RESPELL[w] || w.replace(/[aeiou]/g, (v) => VOWEL_RESPELL[v] || v);
function speakRespell(text) {
  if (!("speechSynthesis" in window)) return;
  const tokens = text.split(/\s+/).filter(Boolean).map((t) => {
    const clean = t.replace(/[.,?!]/g, "");
    return syllabify(clean).map(respellWord).join(" ");
  });
  const u = new SpeechSynthesisUtterance(tokens.join(" "));
  u.lang = "en-US"; u.rate = 0.92;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
const AUDIO_CACHE_BUST = "?v=3"; // bump when recordings change, so browsers don't serve stale audio
function playFile(path) { const a = new Audio(path.includes("?") ? path : path + AUDIO_CACHE_BUST); a.play().catch(() => {}); }
const fmtPct = (en, ta) => Math.round(100 * (1 - ta / en));

let DATA = null; let RATE = 6.6;

function renderPhonemes(meta) {
  const grid = $("#phonemeGrid"); if (!grid) return;
  const hints = { m: "ma \u2014 mama", t: "ta \u2014 crisp t", k: "ka \u2014 sky-k", s: "sa \u2014 hiss", l: "la \u2014 sing", w: "wa \u2014 water", y: "ya \u2014 yes" };
  const vowelHints = { a: "father", e: "bet", i: "machine", o: "go", u: "flute" };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  let html = "";
  for (const [c, hint] of Object.entries(meta.consonants)) {
    const syl = c + "a";
    html += `<button type="button" class="phoneme-tile" data-speak="${respellWord(syl)}" title="${esc(hint)}"><span class="ph">${c}</span><span class="ph-hint">${hints[c] || hint}</span></button>`;
  }
  for (const [v, hint] of Object.entries(meta.vowels)) {
    html += `<button type="button" class="phoneme-tile" data-speak="${VOWEL_RESPELL[v]}" title="${esc(hint)}"><span class="ph ph-vowel">${v}</span><span class="ph-hint">${vowelHints[v] || hint}</span></button>`;
  }
  grid.innerHTML = html;
  grid.querySelectorAll("[data-speak]").forEach((b) => b.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(b.dataset.speak); u.lang = "en-US"; u.rate = 0.8;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }));
}

function renderMatrix(meta) {
  const el = $("#syllableMatrix"); if (!el) return;
  const onsets = ["", "m", "t", "k", "s", "l", "w", "y"];
  const vowels = ["a", "e", "i", "o", "u"];
  const reserved = new Set(meta.reservedSyllables || []);
  const known = new Set(DATA.words.map((w) => w.talo));
  let html = "";
  for (const c of onsets) for (const v of vowels) {
    const syl = c + v;
    const cls = reserved.has(syl) && !known.has(syl) ? " reserved" : "";
    const title = known.has(syl) ? `${syl} \u2014 tap to hear the word` : `${syl} \u2014 tap to hear the syllable`;
    html += `<button type="button" class="syl-cell${cls}" data-syl="${syl}" title="${title}">${syl}</button>`;
  }
  el.innerHTML = html;
  el.querySelectorAll("[data-syl]").forEach((b) => b.addEventListener("click", () => {
    const syl = b.dataset.syl;
    if (known.has(syl)) playFile(`audio/words/${syl}.wav`); else speakRespell(syl);
  }));
}

function renderHero() {
  const p = DATA.phrases.find((x) => x.id === "p13");
  const enS = englishSyllables(p.en), taS = taloSyllables(p.talo);
  $("#heroEn").textContent = p.en;
  $("#heroTalo").textContent = p.talo;
  requestAnimationFrame(() => {
    $("#heroEnBar").style.width = "100%";
    $("#heroTaloBar").style.width = Math.round(100 * taS / enS) + "%";
  });
  $("#heroEnStats").textContent = `${p.en.trim().split(/\s+/).length} words \u00b7 ~${enS} syllables* \u00b7 ~${(enS / RATE).toFixed(1)}s at ${RATE}/s`;
  $("#heroTaloStats").textContent = `${taloWords(p.talo)} words \u00b7 ${taS} syllables (exact) \u00b7 ~${(taS / RATE).toFixed(1)}s at the same rate`;
  $("#heroNote").textContent = p.note;
  $("#heroPlay").addEventListener("click", () => playFile("audio/phrases/p13.wav"));
}

function badge(enS, taS) {
  const pct = fmtPct(enS, taS);
  if (pct > 2) return `<span class="saving-badge win">TALO ${pct}% fewer syllables</span>`;
  if (pct < -2) return `<span class="saving-badge lose">English wins by ${-pct}%</span>`;
  return `<span class="saving-badge">Tie on syllables</span>`;
}

function renderPhrases() {
  const list = $("#phraseList");
  list.innerHTML = DATA.phrases.map((p) => {
    const enS = englishSyllables(p.en), taS = taloSyllables(p.talo);
    const max = Math.max(enS, taS);
    return `<article class="phrase-card">
      <div class="phrase-top">
        <div><div class="phrase-id">PHRASE ${p.id.toUpperCase()}</div>
        <p class="phrase-en">${p.en}</p></div>
        <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">
          ${badge(enS, taS)}
          <button type="button" class="play-btn" data-play-phrase="${p.id}">&#9654; Hear TALO</button>
        </div>
      </div>
      <p class="phrase-talo">${p.talo}</p>
      <p class="phrase-gloss">word-for-word: ${p.gloss}</p>
      <div class="phrase-bars">
        <div><span class="bar-lab">English ~${enS} syllables*</span><div class="bar-wrap"><div class="bar en-bar" style="width:${Math.round(100 * enS / max)}%"></div></div></div>
        <div><span class="bar-lab">TALO ${taS} syllables</span><div class="bar-wrap"><div class="bar talo-bar" style="width:${Math.round(100 * taS / max)}%"></div></div></div>
      </div>
      <p class="phrase-note">${p.note}</p>
    </article>`;
  }).join("");
  list.querySelectorAll("[data-play-phrase]").forEach((b) =>
    b.addEventListener("click", () => playFile(`audio/phrases/${b.dataset.playPhrase}.wav`)));
}

const CAT_LABELS = { core: "Core", question: "Questions", verb: "Verbs", tech: "Tech & AI", people: "People & world", world: "World", time: "Time", style: "Style & tone", number: "Numbers" };
let lexFilter = "all";

function renderLexicon() {
  const grid = $("#lexGrid"); const q = ($("#lexSearch").value || "").toLowerCase().trim();
  const items = DATA.words.filter((w) => {
    const okCat = lexFilter === "all" || w.cat === lexFilter;
    const okQ = !q || w.talo.includes(q) || w.gloss.toLowerCase().includes(q);
    return okCat && okQ;
  });
  $("#lexCount").textContent = `Showing ${items.length} of ${DATA.words.length} words`;
  grid.innerHTML = items.map((w) => {
    const n = syllabify(w.talo).length;
    return `<div class="lex-item">
      <div class="lex-word">${w.talo}<button type="button" class="lex-play" data-play-word="${w.talo}" aria-label="Hear ${w.talo}">&#9654;</button></div>
      <p class="lex-gloss">${w.gloss}</p>
      <div class="lex-meta">${w.pos} \u00b7 ${n} syllable${n === 1 ? "" : "s"} \u00b7 ${CAT_LABELS[w.cat] || w.cat}</div>
    </div>`;
  }).join("") || `<p class="loading">No word matches. TALO v0.1 is small on purpose &mdash; propose it in an issue.</p>`;
  grid.querySelectorAll("[data-play-word]").forEach((b) =>
    b.addEventListener("click", () => playFile(`audio/words/${b.dataset.playWord}.wav`)));
}

function renderLexFilters() {
  const cats = ["all", ...new Set(DATA.words.map((w) => w.cat))];
  $("#lexFilters").innerHTML = cats.map((c) =>
    `<button type="button" class="filter-btn${c === lexFilter ? " active" : ""}" data-cat="${c}">${c === "all" ? "All words" : (CAT_LABELS[c] || c)}</button>`).join("");
  document.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => {
    lexFilter = b.dataset.cat; renderLexFilters(); renderLexicon();
  }));
}

function renderCoreGrid() {
  const core = DATA.words.filter((w) => syllabify(w.talo).length === 1);
  $("#coreGrid").innerHTML = core.map((w) =>
    `<div class="core-chip"><span class="cw">${w.talo}</span><span class="cg">${w.gloss.split(";")[0].split(",")[0]}</span></div>`).join("");
}

function renderBenchmark() {
  const body = $("#benchBody");
  body.innerHTML = DATA.phrases.map((p) => {
    const enS = englishSyllables(p.en), taS = taloSyllables(p.talo);
    const pct = fmtPct(enS, taS);
    const cls = pct > 2 ? "win" : pct < -2 ? "lose" : "";
    return `<tr>
      <td>${p.id}</td><td>${p.en}</td><td data-en="${enS}">${enS}</td>
      <td class="ta-cell">${p.talo}</td><td data-ta="${taS}">${taS}</td>
      <td>${p.en.trim().split(/\s+/).length}&rarr;${taloWords(p.talo)}</td>
      <td><span class="saving-badge ${cls}">${pct > 0 ? "+" : ""}${pct}%</span></td>
      <td data-time-en="${enS}"></td><td data-time-ta="${taS}"></td></tr>`;
  }).join("");
  const losers = DATA.phrases.filter((p) => taloSyllables(p.talo) > englishSyllables(p.en));
  $("#losersList").innerHTML = losers.length
    ? `<strong>${losers.map((p) => p.id).join(", ")}</strong> &mdash; in these, measured TALO syllables exceed estimated English syllables: ${losers.map((p) => `${p.id} (${englishSyllables(p.en)}* vs ${taloSyllables(p.talo)})`).join(" \u00b7 ")}. They stay in the table forever, as a vaccine against hype.`
    : "None. (Suspicious. Check the validator.)";
  updateBenchmarkTimes();
}

function updateBenchmarkTimes() {
  document.querySelectorAll("[data-time-en]").forEach((td) => td.textContent = (Number(td.dataset.timeEn) / RATE).toFixed(1) + "s");
  document.querySelectorAll("[data-time-ta]").forEach((td) => td.textContent = (Number(td.dataset.timeTa) / RATE).toFixed(1) + "s");
  $("#rateOut").textContent = RATE.toFixed(1) + " syllables/sec";
}

function editDistance(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    }
    prev.splice(0, prev.length, ...cur);
  }
  return prev[b.length];
}

function renderLearnability() {
  const freq = new Map();
  for (const p of DATA.phrases) for (const tok of p.talo.split(/\s+/)) {
    const t = tok.replace(/[.,?!]/g, ""); if (!t) continue;
    freq.set(t, (freq.get(t) || 0) + 1);
  }
  const ranked = [...freq.entries()].sort((x, y) => y[1] - x[1]);
  const total = ranked.reduce((n, [, c]) => n + c, 0);
  const milestones = {}; let covered = 0;
  ranked.forEach(([w, c], i) => {
    covered += c; const pct = 100 * covered / total;
    for (const target of [50, 80, 95]) if (pct >= target && !(target in milestones)) milestones[target] = i + 1;
  });
  const panel = $("#learnCurvePanel");
  if (panel) panel.innerHTML =
    `Learning curve (computed from the ${total} phrasebook tokens): learn the <strong>${milestones[50]}</strong> most-used words and you can already produce <strong>50%</strong> of all phrasebook tokens; <strong>${milestones[80]}</strong> words &rarr; <strong>80%</strong>; <strong>${milestones[95]}</strong> words &rarr; <strong>95%</strong>. The 26 monosyllables alone cover roughly two-fifths. Speed you can reach in an evening, fluency you grow into &mdash; that ordering is deliberate, and E4 tests whether the \u201c10 minutes\u201d on the tin survives contact with actual humans.`;
  const forms = DATA.words.map((w) => w.talo);
  let confuse = 0;
  for (const a of forms) if (forms.some((b) => b !== a && Math.abs(a.length - b.length) <= 1 && editDistance(a, b) === 1)) confuse++;
  const cc = $("#confuseCount"); if (cc) cc.textContent = confuse;
}

function buildBuilder() {
  const parts = [];
  if ($("#bQ").checked) parts.push("ka");
  if ($("#bNot").checked) parts.push("u");
  parts.push($("#bVerb").value);
  parts.push(...$("#bTopic").value.split(/\s+/));
  if ($("#bFunny").checked) parts.push("wiyo");
  if ($("#bSerious").checked) parts.push("selu");
  if ($("#bShort").checked) parts.push("sowu");
  const text = parts.join(" ") + ($("#bQ").checked ? " ?" : "");
  $("#builderOut").textContent = text;
  const taS = taloSyllables(text);
  $("#builderMeta").textContent = `${taloWords(text)} words \u00b7 ${taS} syllables \u00b7 ~${(taS / 6.6).toFixed(1)}s at the 6.6 syllables/sec research mean`;
  return text;
}

let fcWord = null;
function nextFlashcard() {
  fcWord = DATA.words[Math.floor(Math.random() * DATA.words.length)];
  $("#fcWord").textContent = fcWord.talo;
  $("#fcGloss").hidden = true;
  $("#fcGloss").textContent = fcWord.gloss;
}

async function init() {
  try {
    const res = await fetch("assets/lexicon.json");
    if (!res.ok) throw new Error(res.status);
    DATA = await res.json();
  } catch (e) {
    document.querySelectorAll(".demo-note,.loading").forEach((el) => el.textContent = "Could not load assets/lexicon.json. On GitHub Pages this should just work.");
    return;
  }
  renderPhonemes(DATA.meta);
  renderMatrix(DATA.meta);
  renderHero();
  renderPhrases();
  renderLexFilters();
  renderLexicon();
  renderCoreGrid();
  renderBenchmark();
  renderLearnability();
  buildBuilder(); nextFlashcard();

  $("#lexSearch").addEventListener("input", renderLexicon);
  $("#rateSlider").addEventListener("input", (e) => { RATE = Number(e.target.value); updateBenchmarkTimes(); });
  $("#registerToggle").addEventListener("click", () => {
    const el = $("#registerOut");
    const fast = el.dataset.fast === "1";
    el.dataset.fast = fast ? "0" : "1";
    el.innerHTML = fast
      ? `<code>ka e ti lita tamo kati wiyo</code> (full: 11 syllables) &rarr; <code>ti lita tamo kati wiyo</code> (fast: 9)`
      : `<code>ti lita tamo kati wiyo</code> (fast: 9 syllables) &mdash; try saying the full version first, then watch the pronoun and question marker evaporate.`;
  });
  ["bVerb", "bTopic", "bQ", "bNot", "bFunny", "bSerious", "bShort"].forEach((id) =>
    $("#" + id).addEventListener("change", buildBuilder));
  $("#builderPlay").addEventListener("click", () => speakRespell(buildBuilder()));
  $("#fcFlip").addEventListener("click", () => { $("#fcGloss").hidden = !$("#fcGloss").hidden; });
  $("#fcHear").addEventListener("click", () => { if (fcWord) playFile(`audio/words/${fcWord.talo}.wav`); });
  $("#fcNext").addEventListener("click", nextFlashcard);
  $("#asrBtn").addEventListener("click", () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const out = $("#asrOut");
    if (!SR) { out.textContent = "This browser has no speech recognition. Try Chrome/Edge, or just shout TALO at your smart speaker and enjoy the chaos locally."; return; }
    const rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
    out.textContent = `Listening\u2026 say: ${fcWord ? fcWord.talo : "ta"}`;
    rec.onresult = (ev) => {
      const heard = ev.results[0][0].transcript;
      out.textContent = `You aimed at \u201c${fcWord ? fcWord.talo : "?"}\u201d. An English-trained ASR heard: \u201c${heard}\u201d. Exhibit A for hypothesis H2.`;
    };
    rec.onerror = () => { out.textContent = "Microphone said no (permission or browser). The TALO word remains unjudged."; };
    try { rec.start(); } catch (e) { /* already running */ }
  });
}
document.addEventListener("DOMContentLoaded", init);
