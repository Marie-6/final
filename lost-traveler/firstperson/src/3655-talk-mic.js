// ---------------------------------------------------------------- talk mic: answer Tanaka-sensei or the barista by speaking
// When a conversation offers replies, the mic listens (after the other person has finished talking) and picks the reply
// that sounds most like what you said: it turns green, and the conversation goes on. The mic pill on top of the replies (or M) turns it on/off; the choice is remembered.
// Uses the browser's speech recognition (Chrome, Edge, Safari). Hooks live in 365-talk-interaction.js.
const TalkSR = window.SpeechRecognition || window.webkitSpeechRecognition;
let talkMicOn = true, talkRec = null, talkMicWait = 0, talkMicRetry = 0;
try { talkMicOn = localStorage.getItem('talkMic') !== '0'; } catch (e) {}
const TALK_MIC_UI = {
  en: { on: 'Mic on', off: 'Pick with 1–3', listening: 'Say your reply', heard: 'Heard you', again: "Didn't catch that", noMic: 'No microphone' },
  zh: { on: '麦克风 开', off: '按 1–3 选择', listening: '请说出你的回答', heard: '听到了', again: '没听清', noMic: '无法使用麦克风' },
};
const TALK_MIC_JP = { on: 'マイク オン', off: 'マイク オフ', listening: '<ruby>話<rt>はな</rt></ruby>してください', heard: '<ruby>聞<rt>き</rt></ruby>こえた！', again: 'もう<ruby>一回<rt>いっかい</rt></ruby>', noMic: 'マイク なし' };
const talkMicT = k => (TALK_MIC_UI[lang] || TALK_MIC_UI.en)[k];
let talkMicState = '';
// a soft paper pill on top of the reply tickets (365 moves it there): listening (red dot + bars), heard (matcha), again (pink), off
const talkMicEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#talk .mk{display:inline-flex;align-items:center;gap:9px;padding:6px 10px 6px 12px;border-radius:999px;background:var(--glass-hi);color:#fff;border:0!important;box-shadow:var(--keyline),var(--lift);font:700 13px var(--font)}
#talk .mk .d{width:9px;height:9px;border-radius:50%;background:#8a8f9c;flex:none}
#talk .mk.on .d{background:var(--hanko)}
#talk .mk.live .d{animation:talkMicPulse .8s ease-in-out infinite}
#talk .mk .bars{display:none;gap:3px;align-items:center;height:16px}
#talk .mk.live .bars{display:inline-flex}
#talk .mk .bars b{width:3px;height:5px;border-radius:2px;background:var(--sun);animation:talkMicBar .9s ease-in-out infinite}
#talk .mk .bars b:nth-child(2){animation-delay:-.2s}#talk .mk .bars b:nth-child(3){animation-delay:-.45s}#talk .mk .bars b:nth-child(4){animation-delay:-.6s}#talk .mk .bars b:nth-child(5){animation-delay:-.3s}
#talk .mk .lb small{font:500 12px var(--font);color:#C5D0E6;margin-left:6px}
#talk .mk rt{font-size:7px;color:var(--sun)}
#talk .mk[data-state="heard"]{box-shadow:var(--keyline),var(--lift),inset 0 -3px 0 var(--matcha)}
#talk .mk[data-state="heard"] .d{background:var(--matcha)}
#talk .mk[data-state="again"]{box-shadow:var(--keyline),var(--lift),inset 0 -3px 0 var(--pink)}
#talk .mk[data-state="again"] .d{background:var(--pink)}
@keyframes talkMicPulse{50%{transform:scale(1.6);opacity:.6}}
@keyframes talkMicBar{50%{height:17px}}`;
  document.head.appendChild(st);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mk';
  b.innerHTML = '<i class="d"></i><span class="bars"><b></b><b></b><b></b><b></b><b></b></span><span class="lb"></span><kbd>M</kbd>';
  b.addEventListener('click', e => { e.stopPropagation(); talkMicToggle(); });
  if (!TalkSR) b.style.display = 'none';
  return b;
})();
function talkMicSay(k, heard) { talkMicState = k || ''; talkMicPaint(heard); }
function talkMicPaint(heard) {
  const k = talkMicState || (talkMicOn ? 'on' : 'off');
  talkMicEl.classList.toggle('on', talkMicOn); talkMicEl.classList.toggle('live', !!talkRec);
  talkMicEl.dataset.state = k;
  talkMicEl.querySelector('.lb').innerHTML = TALK_MIC_JP[k] + '<small>' + talkMicT(k) + (heard ? ' 「' + talkEsc(heard) + '」' : '') + '</small>';
}
talkMicPaint();
function talkMicToggle() {
  if (!TalkSR) return;
  talkMicOn = !talkMicOn;
  try { localStorage.setItem('talkMic', talkMicOn ? '1' : '0'); } catch (e) {}
  if (talkMicOn) talkMicListen(); else { talkMicStop(); talkMicSay(''); }
  talkMicPaint();
}
function talkMicStop() {
  clearTimeout(talkMicWait);
  if (talkRec) { const r = talkRec; talkRec = null; r.onend = r.onresult = r.onerror = null; try { r.abort(); } catch (e) {} voiceMicClosedAt = performance.now(); }
  talkMicPaint();
}
const talkChoicesUp = () => { const T = talking; return !!(T && T.done && T.line.choices && !T.after); };
const talkVoiceBusy = () => (voiceAudio && !voiceAudio.paused) || ('speechSynthesis' in window && speechSynthesis.speaking);
// called when replies appear: wait for the other person's voice to end (so the mic doesn't hear them), then listen
function talkMicListen(retry) {
  talkMicStop();
  if (!TalkSR || !talkMicOn || !talkChoicesUp()) return;
  if (!retry) talkMicRetry = 0;
  if (talkVoiceBusy()) { talkMicWait = setTimeout(() => talkMicListen(true), 150); return; }
  const rec = talkRec = new TalkSR();
  rec.lang = 'ja-JP'; rec.maxAlternatives = 5; rec.interimResults = false;
  talkMicSay('listening');
  rec.onresult = e => {
    const alts = [...e.results[0]].map(a => a.transcript), k = talkMicMatch(alts, talking.line.choices);
    if (k < 0) return talkMicSay('again', alts[0]);
    // you've already said it out loud: the reply turns green and the other person answers (your line is never typed out again)
    // its ticket is stamped きこえた (green, or pink for a gentle miss); speaking earns 自信 +1 (327-hud.js)
    // close the mic now, so the headphones (AirPods) are back in normal audio mode before the other person speaks
    talkMicStop(); talkMicSay('heard');
    const c = talking.line.choices[k], T = talking;
    T.picked = true; talkMark(k, c.miss ? 'miss' : 'ok');
    const btn = talkQ(`.ch .rp[data-k="${k}"]`); if (btn) btn.classList.add('heard');
    confidenceAdd(1); if (c.reward) stampReward(c.reward);   // 3685-stamp-reward.js
    // a spoken reply never comes back as text: skip the あなた line and go straight to the other person's answer
    setTimeout(() => { if (talking !== T || !talkChoicesUp()) return; T.picked = false; talkGo(c.next !== undefined ? c.next : T.line.next !== undefined ? T.line.next : T.i + 1); }, 900);
  };
  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') {
      talkMicOn = false; talkMicSay('noMic');
    }
  };
  // nothing usable heard: listen again while the replies are still waiting (a few tries, then you can press M or click)
  rec.onend = () => {
    if (talkRec !== rec) return;
    talkRec = null; voiceMicClosedAt = performance.now(); talkMicPaint();
    if (talkMicOn && talkChoicesUp() && ++talkMicRetry < 6) talkMicWait = setTimeout(() => talkMicListen(true), 400);
    else if (talkMicState === 'listening') talkMicSay('');
  };
  try { rec.start(); } catch (e) { talkRec = null; }
  talkMicPaint();
}
// which reply did you say? compare sounds (kana) with each reply, written both with kanji and in its reading
const TALK_MIC_FIX = [[/下さい/g, 'ください'], [/お?願い/g, 'おねがい'], [/宜しく/g, 'よろしく'], [/初めまして/g, 'はじめまして'],
  [/有難う|有り難う/g, 'ありがとう'], [/済みません/g, 'すみません'], [/分かりません|判りません/g, 'わかりません'], [/左様なら/g, 'さようなら'],
  [/珈琲/g, 'コーヒー'], [/お水/g, 'おみず'], [/水/g, 'みず'], [/熱い|暑い/g, 'ホット'], [/テイクアウト|テークアウト/g, 'もちかえり'], [/イートイン/g, 'てんない']];
function talkMicNorm(s) {
  s = String(s).normalize('NFKC');
  for (const [re, to] of TALK_MIC_FIX) s = s.replace(re, to);
  return s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s。、！？!?.,「」…〜~ー・]/g, '').toLowerCase();
}
function talkMicSim(a, b) {   // how alike two strings are (shared pairs of characters), 0…1
  const bi = s => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) m.set(s.slice(i, i + 2), (m.get(s.slice(i, i + 2)) || 0) + 1); return m; };
  if (a.length < 2 || b.length < 2) return a && a === b ? 1 : 0;
  const A = bi(a), B = bi(b); let hit = 0;
  for (const [g, n] of A) hit += Math.min(n, B.get(g) || 0);
  return 2 * hit / (a.length - 1 + b.length - 1);
}
function talkMicMatch(alts, choices) {
  const forms = choices.map(c => [c.jp.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), c.jp.replace(/\{[^|}]+\|([^}]+)\}/g, '$1')].map(talkMicNorm));
  const score = choices.map((c, k) => Math.max(...alts.map(talkMicNorm).flatMap(h => forms[k].map(f => talkMicSim(h, f)))));
  const order = score.map((s, k) => k).sort((a, b) => score[b] - score[a]);
  const best = score[order[0]], second = order.length > 1 ? score[order[1]] : 0;
  return best >= .3 && best - second >= .08 ? order[0] : -1;
}
