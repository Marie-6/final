// ---------------------------------------------------------------- voice: characters speak their Japanese lines (same system as prototype/)
// A saved recording (sounds/voice/, offline) or Inworld TTS when a key is available. No recording and no Inworld: the line
// stays silent and its text types out on its own (the computer's built-in voice sounded robotic, so it is no longer used).
// The key is never in this repo: it comes from prototype/key.js (private, in .gitignore; copy key.example.js),
// or from opening the game once with ?inworld=YOUR_KEY, which saves it in this browser (shared with the prototype).
const VOICES = { tanaka: 'Haruto', barista: 'Asuka', ekiin: 'Olivia', sato: 'Rupert', narr: 'Jason' };   // Inworld voice IDs per speaker
// the narrator's voice is picked in 設定 (328-settings.js): Jason (the original) or Hina (a Japanese voice)
const NARR_VOICES = { jason: 'Jason', hina: 'Hina' };
// your own reply, when you click it (a spoken reply is never replayed): a Fish Audio voice that matches your passport photo (3275)
const MY_VOICES = { boy: 'fish-92c556e1a13e4ac7add3d1a8665c3cb8', girl: 'fish-825c9e9870494118ad93b6853a22d5e7' };
const voiceIdFor = who => who === 'narr' ? NARR_VOICES[UI_SET.narr] || VOICES.narr : who === 'me' ? MY_VOICES[playerName.look] || MY_VOICES.boy : VOICES[who];
const VOICE_RATE = { narr: .8 };   // speaking speed per speaker (1 = normal): the narrator reads slowly
// your own voice's speed, per passport photo (the boy's voice is a little slower)
const MY_RATE = { boy: .9 };
const voiceRate = who => (who === 'me' ? MY_RATE[playerName.look] : VOICE_RATE[who]) || 1;
const INWORLD_MODEL = 'inworld-tts-2';
let voiceKey = '', voiceOn = true, jaVoice = null, voiceAudio = null, voiceReq = 0;
const voiceCache = new Map();   // voice + text -> audio URL, so each line is only paid for once
// offline voices: sounds/voice/manifest.json maps 'voiceId|rate|text' to an mp3 made by tools/fetch-voices.mjs (list from 3699-voice-harvest.js)
let voiceLocal = {};
fetch('sounds/voice/manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(m => { voiceLocal = m; }).catch(() => {});
const hasLocalVoice = (text, voiceId, rate) => !!voiceLocal[voiceId + '|' + rate + '|' + text];
try {
  const qs = new URLSearchParams(location.search);
  if (qs.has('inworld')) {
    localStorage.setItem('inworldKey', qs.get('inworld'));
    qs.delete('inworld');
    history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash);
  }
  voiceKey = localStorage.getItem('inworldKey') || '';
} catch (e) {}
{ // key.js wins, so editing it takes effect on reload
  const s = document.createElement('script');
  s.src = '../prototype/key.js';
  s.onload = () => { if (window.INWORLD_KEY) voiceKey = window.INWORLD_KEY; };
  s.onerror = () => {};
  document.head.appendChild(s);
}
// without an Inworld key: the computer's Japanese voices, a man's for Tanaka and a woman's for the barista when there's one
const BUILTIN_VOICE = { tanaka: { like: /otoya|hattori|ichiro|keita|male/i, pitch: .9 }, barista: { like: /kyoko|o-ren|nanami|ayumi|haruka|female/i, pitch: 1.15 }, ekiin: { like: /kyoko|o-ren|nanami|ayumi|haruka|female/i, pitch: 1.02 }, sato: { like: /otoya|hattori|ichiro|keita|male/i, pitch: .8 } };
let jaVoices = [];
function pickJaVoice() { jaVoices = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang)); jaVoice = jaVoices[0] || null; }
if ('speechSynthesis' in window) { pickJaVoice(); speechSynthesis.onvoiceschanged = pickJaVoice; }

// Safari only lets audio play after a network wait if that same <audio> element was started inside a click/key press,
// so one element is unlocked on the first gesture and reused for every line (built-in speech gets the same unlock)
const voiceEl = new Audio();
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
function unlockVoice() {
  removeEventListener('pointerdown', unlockVoice, true); removeEventListener('keydown', unlockVoice, true);
  voiceEl.src = SILENT_WAV; voiceEl.play().catch(() => {});
  if ('speechSynthesis' in window) try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
}
addEventListener('pointerdown', unlockVoice, true); addEventListener('keydown', unlockVoice, true);

function stopVoice() {
  voiceReq++;
  if (voiceAudio) { voiceAudio.pause(); voiceAudio = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
function sayBuiltIn(text, rate = 1, who, onStart) {
  if (!('speechSynthesis' in window)) return onStart && onStart(null);
  try {
    const u = new SpeechSynthesisUtterance(text);
    const B = BUILTIN_VOICE[who];
    u.lang = 'ja-JP'; u.voice = (B && jaVoices.find(v => B.like.test(v.name))) || jaVoice; u.rate = 0.9 * rate; if (B) u.pitch = B.pitch;
    // the built-in voice doesn't say how long it will take: about 8 kana a second at normal speed
    if (onStart) u.onstart = () => onStart(text.length * 125 / u.rate);
    speechSynthesis.speak(u);
  } catch (e) { onStart && onStart(null); }
}
// the voice helper (tools/voice-helper.mjs, run beside the server) makes a line that isn't saved, with the keys kept on this
// computer: Fish Audio refuses requests from a web page. Not running: it's asked again only after a while (no flood of errors)
const VOICE_HELPER = 'http://127.0.0.1:8001/voice';
let voiceHelperDownAt = -1e9;
async function voiceFromHelper(text, voiceId, rate) {
  if (performance.now() - voiceHelperDownAt < 30000) throw new Error('voice helper not running');
  let r;
  try { r = await fetch(VOICE_HELPER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voiceId, rate }) }); }
  catch (e) { voiceHelperDownAt = performance.now(); throw new Error('voice helper not running (node lost-traveler/firstperson/tools/voice-helper.mjs)'); }
  if (!r.ok) throw new Error('voice helper: ' + (await r.text()));
  return URL.createObjectURL(await r.blob());
}
// fetch a line's audio once (the same request is shared while it's on its way)
function voiceFetch(text, voiceId, rate) {
  const key = voiceId + '|' + rate + '|' + text;
  let p = voiceCache.get(key);
  if (!p && voiceLocal[key]) p = Promise.resolve('sounds/voice/' + voiceLocal[key]);   // a saved line plays from disk, no network
  if (!p && (voiceId.startsWith('fish-') || !voiceKey)) {   // Fish voices (and every voice without a key) come from the voice helper
    p = voiceFromHelper(text, voiceId, rate);
    p.catch(() => voiceCache.delete(key));
    voiceCache.set(key, p);
  }
  if (!p) {
    p = fetch('https://api.inworld.ai/tts/v1/voice', {
      method: 'POST',
      headers: { 'Authorization': 'Basic ' + voiceKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceId, modelId: INWORLD_MODEL, audioConfig: { audioEncoding: 'MP3', speakingRate: rate } }),
    }).then(async r => {
      if (!r.ok) throw new Error('Inworld ' + r.status);
      return 'data:audio/mpeg;base64,' + (await r.json()).audioContent;
    });
    p.catch(() => voiceCache.delete(key));
    voiceCache.set(key, p);
  }
  return p;
}
// {漢字|かな} → the kanji, except words with numbers or letters ({2|に}, {300|さんびゃく}) and the counter right after one
// ({分|ふん}, {円|えん}): those go as kana, so a number is never read in English and 2分 is にふん
const voiceClean = text => { let num = false; return String(text).replace(/\{([^|}]+)\|([^}]+)\}/g, (m, k, r) => { const n = /[0-9０-９A-Za-z]/.test(k), kana = n || num; num = n; return kana ? r : k; }).replace(/[〜~♪]/g, ''); };
// download a line that's likely coming next, so it plays the moment it's shown (no wait between the mouth and the sound)
function voicePrefetch(text, who, rate = voiceRate(who) * uiVoiceMul()) {
  const clean = voiceClean(text);
  if (voiceOn && voiceIdFor(who) && clean.trim()) voiceFetch(clean, voiceIdFor(who), rate).catch(() => {});
}
// when the mic was just closed (3655-talk-mic.js), Bluetooth headphones (AirPods) need about a second to leave
// headset mode; a line started during that switch stalls, starts late or sounds muffled, so it waits until the switch is done
let voiceMicClosedAt = -1e9;
const VOICE_AFTER_MIC = 1200;   // only when the headphones' own mic was used (3655-talk-mic.js listens to another mic when it can)
async function sayInworld(text, voiceId, req, rate, onStart) {
  const url = await voiceFetch(text, voiceId, rate);
  if (req !== voiceReq) return;   // something else started or stopped speech meanwhile
  const wait = voiceMicClosedAt + VOICE_AFTER_MIC - performance.now();
  if (wait > 0) { await new Promise(r => setTimeout(r, wait)); if (req !== voiceReq) return; }
  voiceAudio = voiceEl; voiceEl.src = url;
  await voiceEl.play();
  if (onStart && req === voiceReq) onStart(isFinite(voiceEl.duration) ? voiceEl.duration * 1000 : null);
}
// recorded sentences one after another; the text types at its own pace (onStart(null)) since no one clip is the whole line
async function sayParts(parts, voiceId, req, rate, onStart) {
  for (let i = 0; i < parts.length; i++) {
    const url = await voiceFetch(parts[i], voiceId, rate);
    if (req !== voiceReq) return;
    voiceAudio = voiceEl; voiceEl.src = url;
    await voiceEl.play();
    if (i === 0 && onStart) onStart(null);
    await new Promise(r => { voiceEl.onended = voiceEl.onpause = r; });
    voiceEl.onended = voiceEl.onpause = null;
    if (req !== voiceReq) return;
  }
}
// how far into the line the voice really is (ms), read from the audio itself; null when no recorded voice is playing
const voicePos = () => voiceAudio && !voiceAudio.paused ? voiceAudio.currentTime * 1000 : null;
// is a voice making sound right now (recorded or built-in)? drives the text catching up and the 3D mouths
const voiceSpeaking = () => !!(voiceAudio && !voiceAudio.paused && !voiceAudio.ended) || ('speechSynthesis' in window && speechSynthesis.speaking);
// is this line still being said? h = { req, at, started }, made by whoever spoke it (368987, 36985): req is voiceReq right after
// speak(), started is set in its onStart. True while its voice loads (up to 6 s) and while it plays; false once anything
// else has spoken or the voice has ended. So the ramen shop's speakers wait for each other by the real audio, not a guess.
const voiceHeld = h => !!h && h.req === voiceReq && (h.started ? voiceSpeaking() : performance.now() - h.at < 6000);
// text may contain {漢字|かんじ} ruby; who is a VOICES key (unknown → built-in voice)
// onStart(ms) is called once, when the voice actually starts (ms = how long it lasts, or null if unknown / no voice),
// so text on screen can be revealed in step with it
function speak(text, who, rate = voiceRate(who) * uiVoiceMul(), onStart) {
  if (!voiceOn) return onStart && onStart(null);
  stopVoice(); voiceEl.volume = 1;   // (overheard voices are quieter from afar: 368987 turns it down again)
  const clean = voiceClean(text);
  if (!clean.trim()) return onStart && onStart(null);
  const voiceId = voiceIdFor(who);
  if (!voiceId) return onStart && onStart(null);
  const req = voiceReq;
  const silent = e => { console.warn(e); if (req === voiceReq && onStart) onStart(null); };
  sayInworld(clean, voiceId, req, rate, onStart).catch(e => {
    if (req !== voiceReq) return;
    // the whole line couldn't be had (offline, no key, voice helper not running): say the sentences of it that are recorded,
    // e.g. はじめまして。… よろしく おねがいします。 around a name never recorded
    const parts = (clean.match(/[^。！？!?]+[。！？!?]*/g) || []).map(s => s.trim()).filter(s => hasLocalVoice(s, voiceId, rate));
    if (!parts.length) return silent(e);
    sayParts(parts, voiceId, req, rate, onStart).catch(silent);
  });
}
