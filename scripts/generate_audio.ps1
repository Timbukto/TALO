# TALO audio generator (Windows SAPI).
# TALO vowels are respelled for an English voice so Zira says /a/ as "ah",
# /e/ as "eh", /i/ as "ee", /o/ as "oh", /u/ as "oo" instead of letter names.
# ("ee", not "ih": "ih" is dictionary-respelling for /I/ as in "bit", and a
#  real TTS reads standalone "ih" as the two letter names I-H.)
# Exception: Zira letter-spells "koh"/"keh"/"seh" (KAY-OH, KAY-EE-??, ESS-EE;
# measured ~1.9s vs ~1.4s for a normal syllable), so ko/ke/se are spoken via
# SSML <phoneme> IPA overrides (/koU/, /kE/, /sE/) instead of respelling.
# Word files are spoken syllable-by-syllable (classroom speed).
# Phrase files are spoken as one natural utterance.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$lex = Get-Content -Raw -Encoding UTF8 (Join-Path $root "data\lexicon.json") | ConvertFrom-Json
Add-Type -AssemblyName System.Speech

$vowelMap = @{ a = "ah"; e = "eh"; i = "ee"; o = "oh"; u = "oo" }
function Respell([string]$word) {
    $out = ""
    foreach ($ch in $word.ToCharArray()) {
        $c = [string]$ch
        if ($vowelMap.ContainsKey($c)) { $out += $vowelMap[$c] } else { $out += $c }
    }
    return $out
}
function Syllables([string]$word) {
    return ([regex]::Matches($word, "[mtkslwy]?[aeiou]") | ForEach-Object { $_.Value })
}
$phonemeOverride = @{ ko = "ko&#x28A;"; ke = "k&#x25B;"; se = "s&#x25B;" }
function SyllableSsml([string]$syl) {
    $text = Respell $syl
    if ($phonemeOverride.ContainsKey($syl)) {
        return '<phoneme alphabet="ipa" ph="' + $phonemeOverride[$syl] + '">' + $text + "</phoneme>"
    }
    return $text
}
$ssmlHead = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">'

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice("Microsoft Zira Desktop")
$synth.Volume = 100

$wordDir = Join-Path $root "docs\audio\words"
$phraseDir = Join-Path $root "docs\audio\phrases"
New-Item -ItemType Directory -Force -Path $wordDir, $phraseDir | Out-Null

$synth.Rate = -2
foreach ($w in $lex.words) {
    $spoken = $ssmlHead + ((Syllables $w.talo | ForEach-Object { SyllableSsml $_ }) -join " ") + "</speak>"
    $path = Join-Path $wordDir ($w.talo + ".wav")
    $synth.SetOutputToWaveFile($path)
    $synth.SpeakSsml($spoken)
}
$synth.Rate = -1
foreach ($p in $lex.phrases) {
    $tokens = $p.talo -split "\s+" | ForEach-Object {
        $word = $_.Trim(".,?!")
        ((Syllables $word) | ForEach-Object { SyllableSsml $_ }) -join ""
    }
    $spoken = $ssmlHead + ($tokens -join " ") + ".</speak>"
    $path = Join-Path $phraseDir ($p.id + ".wav")
    $synth.SetOutputToWaveFile($path)
    $synth.SpeakSsml($spoken)
}
$synth.Dispose()
Write-Host "Audio written to docs\audio\words and docs\audio\phrases"
