// ---------------------------------------------------------------- talk: visual-novel conversations with 2D portraits
// No people stand in the world. Using a talk spot (E) opens a conversation over the game: the street dims and blurs,
// the speaker's portrait slides in on the right, their name sits bottom left (？？？ until they introduce themselves),
// and each line types out in Japanese with furigana, with romaji · English (or 中文) under it. Some lines offer replies.
//
// A script: { who: 'tanaka', name: '田中先生', start?, again?, lines: [ line, … ] }
// A line:   { id?, by: 'npc' | 'me' | 'narr', jp: 'はじめまして。{田中|たなか}です。', ro, en, zh,
//             face?: 'smile',          → art/portraits/tanaka-smile.png (then tanaka.png, then a placeholder silhouette)
//             introduce?: true,        → after this line the name shows instead of ？？？
//             choices?: [{ jp, ro, en, zh, next, miss?: true (a gentle miss: pink ticket), reward?: {…} (3685-stamp-reward.js) }],
//             next?: 'id',   end?: true,   pay?: 300 (327-hud.js wallet),   goal?: 2 (329-goal-sign.js) }
// Look (design/08-ui-style.md): v1's lower-third glass band with a nameplate plate; replies are light 切符 tickets numbered 1–3.
const talkMet = new Set();
let talking = null;
const talkEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#talk{position:fixed;inset:0;z-index:20;display:none;color:#fff;font-family:var(--font);user-select:none;-webkit-user-select:none;--who:var(--pink);--hair:#2A2420;--face-bg:#6EC6F0}
#talk[data-who="barista"]{--who:#2E8B7A;--hair:#3B2A20;--face-bg:var(--pink)}
#talk[data-who="ekiin"]{--who:#7DB83A;--hair:#2A211C;--face-bg:#1D2B4A}
#talk.on{display:block}
#talk .bd{position:absolute;inset:0;background:rgba(12,18,34,.32);backdrop-filter:blur(7px) saturate(.75) brightness(.72);-webkit-backdrop-filter:blur(7px) saturate(.75) brightness(.72);opacity:0;transition:opacity .35s}
#talk.show .bd{opacity:1}
#talk.live .bd{backdrop-filter:none;-webkit-backdrop-filter:none;background:transparent}
#talk .pt{position:absolute;right:5vw;bottom:0;height:min(94vh,1150px);max-width:62vw;object-fit:contain;object-position:bottom right;opacity:0;transform:translateX(48px);transition:opacity .45s,transform .45s,filter .3s;pointer-events:none;filter:drop-shadow(0 10px 30px rgba(0,0,0,.35))}
#talk .pt.in{opacity:1;transform:none}
#talk .pt.dim{filter:brightness(.55) drop-shadow(0 10px 30px rgba(0,0,0,.35))}
#talk .dlg{position:absolute;left:0;right:0;bottom:0;padding:64px 6vw calc(24px + env(safe-area-inset-bottom,0px));background:linear-gradient(to top,rgba(8,12,24,.9),rgba(8,12,24,.66) 58%,transparent);display:grid;grid-template-columns:minmax(150px,16vw) 1fr;gap:2.6vw;align-items:start;opacity:0;transform:translateY(14px);transition:opacity .3s,transform .3s}
#talk.show .dlg{opacity:1;transform:none}
#talk .plate{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding-top:.55em}
#talk .nm{font:900 clamp(18px,2vw,24px) var(--font);letter-spacing:.14em;white-space:nowrap;line-height:1.3;text-shadow:0 2px 8px rgba(0,0,0,.55)}
#talk .nm::after{content:'';display:block;width:24px;height:3px;margin-top:5px;border-radius:2px;background:var(--who)}
#talk .role{font:500 12px var(--font);letter-spacing:.04em;color:#C5D0E6;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,.5)}
#talk .nm:empty::after{display:none}
#talk .dlg[data-by="me"]{--who:var(--sun)}
#talk .dlg[data-by="narr"] .plate{visibility:hidden}
#talk .main{position:relative;min-width:0;max-width:min(940px,64vw)}
#talk .jp{font:900 clamp(21px,2.5vw,34px) var(--font);line-height:2;min-height:2em;text-shadow:0 2px 8px rgba(0,0,0,.55)}
#talk .jp rt{font-size:.42em;font-weight:700;letter-spacing:.05em;color:var(--sun)}
#talk .sub{min-height:1.4em;opacity:0;transition:opacity .25s}
#talk .sub.in,body.trans-now #talk .sub{opacity:1}
#talk .sub .ro{display:block;font:500 clamp(13px,1.2vw,15px) var(--font)}
#talk .sub .tr{display:block;font:700 clamp(14px,1.35vw,17px) var(--font);margin-top:1px}
#talk .ctl{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:6px}
#talk .nx{visibility:hidden}
#talk .nx.in{visibility:visible;animation:talkNx 1.2s ease-in-out infinite}
@keyframes talkNx{50%{transform:translateY(3px)}}
#talk .x{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));left:16px;width:auto;height:auto;padding:6px 14px 6px 10px;border-radius:999px;display:flex;gap:6px;align-items:center;font:700 13px var(--font);background:var(--glass);border:0!important;box-shadow:var(--keyline)}
#talk .ch{position:absolute;left:6vw;bottom:calc(var(--dlg-h,200px) - 26px);display:flex;flex-direction:column;align-items:flex-start;gap:10px;width:min(540px,calc(100% - 32px))}
#talk .ch .rp{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 22px 10px 16px;background:none;border:0;color:#1D2B4A;font-family:var(--font);transition:transform .15s;--n:9px}
#talk .ch .rp .num{width:30px;height:30px;box-shadow:none}
#talk .ch .rp .tx{border-left:2px dashed rgba(29,43,74,.22);padding-left:12px;min-width:0}
#talk .ch .rp .j{display:block;font:900 clamp(16px,1.6vw,20px) var(--font);line-height:1.8}
#talk .ch .rp rt{font-size:.45em;color:#C2410C}
#talk .ch .rp small{display:block;font:500 13px var(--font);line-height:1.4}
#talk .ch .rp .ro{color:#5A6782}
#talk .ch .rp .tr{color:#2E6B5A;font-weight:700}
#talk .ch .rp:hover,#talk .ch .rp:focus-visible{--tk-bg:#FFF4D2;transform:translateX(6px);outline:none}
#talk .ch .rp:hover .num{background:var(--sun);color:#1D2B4A}
#talk .ch .rp.ok{--tk-bg:#D9EFC6;transform:translateX(6px)}
#talk .ch .rp.ok .num{background:var(--matcha)}
#talk .ch .rp.miss{--tk-bg:#FBDDE5;animation:talkWiggle .4s}
#talk .ch .rp.miss .num{background:#C9667F}
#talk .ch .rp.dim{opacity:.4;transform:none}
#talk .ch .rp.miss::after,#talk .ch .rp.heard::after{position:absolute;top:50%;display:grid;place-items:center;border-radius:50%}
#talk .ch .rp.miss::after{content:'?';right:-12px;width:32px;height:32px;margin-top:-16px;background:var(--sun);color:#1D2B4A;font:900 18px var(--font);box-shadow:var(--lift);transform:rotate(12deg)}
#talk .ch .rp.heard::after{content:'きこえた';right:-20px;width:62px;height:62px;margin-top:-31px;background:rgba(255,248,238,.95);border:3px solid var(--hanko);color:var(--hanko);font:900 11px var(--font);transform:rotate(-14deg);animation:stampSlam .3s}
@keyframes talkWiggle{25%{transform:rotate(-1.5deg)}75%{transform:rotate(2deg)}}
@media (max-width:640px){
  #talk .pt{right:-6vw;max-width:96vw;height:78vh}
  #talk .dlg{grid-template-columns:1fr;gap:8px;padding:40px 16px calc(20px + env(safe-area-inset-bottom,0px))}
  #talk .plate{justify-self:start}
  #talk .main{max-width:none}
  #talk .ch{left:16px}
}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'talk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Conversation');
  el.innerHTML = '<div class="bd"></div><img class="pt" alt=""><div class="ch"></div>'
    + '<div class="dlg"><div class="plate"><b class="nm"></b><span class="role"></span></div>'
    + '<div class="main"><div class="jp" lang="ja" aria-live="polite"></div><div class="sub"></div>'
    + `<div class="ctl"><button type="button" class="ibtn again" aria-label="Replay (R)">${uiIcon('speaker', '#fff', 17)}</button><button type="button" class="btn ticket nx"><span class="tk"></span>${uiBtnLabel('つぎへ ▼', 'Next', '下一步')} <kbd>Space</kbd></button></div></div></div>`
    + `<button class="x ibtn" type="button" aria-label="Close (Esc)">${uiIcon('close', '#fff', 14)}<span>Esc</span></button>`;
  document.body.appendChild(el);
  return el;
})();
const talkQ = s => talkEl.querySelector(s);
// a soft silhouette, shown until the real portrait art exists
const TALK_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1000"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C5D0E6" stop-opacity=".55"/><stop offset="1" stop-color="#C5D0E6" stop-opacity=".15"/></linearGradient></defs><g fill="url(#g)" stroke="#fff" stroke-opacity=".35" stroke-width="3"><path d="M40 1000 C60 760 170 680 300 680 C430 680 540 760 560 1000Z M262 600 h76 v90 h-76z"/><ellipse cx="300" cy="470" rx="140" ry="175"/></g><text x="300" y="500" font-size="120" text-anchor="middle" fill="#fff" fill-opacity=".5" font-family="sans-serif" font-weight="700">?</text></svg>`);
const talkMissing = new Set();
function talkPortrait(who, face) {
  const tries = [face && `art/portraits/${who}-${face}.png`, `art/portraits/${who}.png`].filter(p => p && !talkMissing.has(p));
  const img = talkQ('.pt'), want = tries[0] || TALK_PLACEHOLDER;
  if (img.dataset.src === want) return;
  img.dataset.src = want;
  img.onerror = () => { talkMissing.add(want); img.dataset.src = ''; talkPortrait(who, face); };
  img.src = want;
}
// {漢字|かんじ} → <ruby>; returns tokens so the typewriter can reveal them one character at a time
function talkTokens(s) {
  const out = [];
  s.replace(/\{([^|}]+)\|([^}]+)\}|([^{]+)/g, (m, b, r, plain) => { if (b) out.push({ b, r }); else for (const ch of plain) out.push({ b: ch }); return m; });
  return out;
}
const talkRuby = toks => toks.map(t => t.r ? `<ruby>${t.b}<rt>${t.r}</rt></ruby>` : t.b.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))).join('');
// romaji (English track only) and translation as two lines; 328-settings.js hides them via .ro / .tr
const talkEsc = s => String(s || '').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
const talkSub = (o, tag = 'span') => (lang === 'en' && o.ro ? `<${tag} class="ro">${talkEsc(o.ro)}</${tag}>` : '') + `<${tag} class="tr">${talkEsc(lang === 'en' ? o.en : (o.zh || o.en))}</${tag}>`;
const TALK_ROLE = { tanaka: { en: 'teacher', zh: '老师' }, barista: { en: 'barista · カフェ みなと', zh: '店员 · カフェ みなと' }, ekiin: { en: 'station staff · みなと駅', zh: '站务员 · みなと駅' } };

function startTalk(script) {
  if (talking) return;
  if (typeof script === 'function') script = script();   // a spot can pick its script, e.g. by goal step (366)
  if (locked()) document.exitPointerLock();
  keys.clear(); hold.fwd = hold.back = 0;
  const met = talkMet.has(script.who);
  script = playerFill(script);   // your name goes into the lines (3275-passport.js)
  talking = { script, i: 0, known: met, typing: null };
  talkEl.dataset.who = script.who;
  talkEl.classList.toggle('live', !!people3d[script.who]);   // 3D people stay sharp in the world (315-people-3d.js)
  talkEl.classList.add('on'); requestAnimationFrame(() => talkEl.classList.add('show'));
  talkGo(met && script.again ? script.again : script.start || 0);
}
function endTalk() {
  if (!talking) return;
  clearInterval(talking.typing); clearTimeout(talking.waitVoice);
  stopVoice(); talkMicStop(); talkMicSay('');   // 3655-talk-mic.js
  talkEl.classList.remove('show'); talkQ('.pt').classList.remove('in');
  talking = null;
  setTimeout(() => { if (!talking) talkEl.classList.remove('on'); }, 350);
}
function talkFind(id) { const L = talking.script.lines; return typeof id === 'number' ? id : L.findIndex(l => l.id === id); }
function talkGo(id) {
  const T = talking, i = talkFind(id);
  if (!T || i < 0 || i >= T.script.lines.length) return endTalk();
  T.i = i; talkShow(T.script.lines[i]);
}
function talkShow(line, after) {
  const T = talking, S = T.script, by = line.by || 'npc';
  talkMicStop();   // 3655-talk-mic.js
  if (line.sfx && SFX_LINE[line.sfx]) SFX_LINE[line.sfx]();   // a sound with the line, e.g. the bell (3690-sound-effects.js)
  const name = by === 'me' ? (lang === 'en' ? 'あなた' : 'あなた') : by === 'narr' ? '' : T.known ? S.name : '？？？';
  talkQ('.nm').textContent = name;
  const role = by === 'me' ? (lang === 'en' ? 'you' : '你') : by === 'npc' && T.known && TALK_ROLE[S.who] ? TALK_ROLE[S.who][lang] || TALK_ROLE[S.who].en : '';
  talkQ('.role').textContent = role; talkQ('.dlg').dataset.by = by;
  if (line.pay) walletPay(line.pay);    // 327-hud.js
  if (line.goal) goalReach(goalAt(line.goal));  // 329-goal-sign.js
  diaryTalk(S.who, line);               // 3406-diary-log.js
  const pt = talkQ('.pt');
  if (people3d[S.who] || (by === 'narr' && !T.shown)) pt.classList.remove('in');   // 3D people need no portrait
  else { talkPortrait(S.who, line.face); pt.classList.add('in'); T.shown = true; }
  pt.classList.toggle('dim', by === 'me');
  talkQ('.ch').innerHTML = ''; talkQ('.nx').classList.remove('in');
  const sub = talkQ('.sub'); sub.classList.remove('in'); sub.innerHTML = talkSub(line);
  const toks = talkTokens(line.jp), jp = talkQ('.jp');
  let n = 0;
  clearInterval(T.typing);
  T.line = line; T.after = after; T.done = false; T.voiced = false; T.hold = !!line.wait;   // wait: the line stays until talkRelease()
  jp.innerHTML = '';
  T.finish = () => { clearTimeout(T.waitVoice); n = toks.length; jp.innerHTML = talkRuby(toks); };
  // the text types in step with the voice: each token weighs as much as its reading (漢字 → かんじ = 3),
  // and the whole line is spread over the length of the spoken clip
  const w = toks.map(t => /[。、！？!?…]/.test(t.b) ? 3 : (t.r || t.b).length), total = w.reduce((a, b) => a + b, 0) || 1;
  const startTyping = ms => {
    if (talking !== T || T.line !== line || T.done || T.typing) return;
    clearTimeout(T.waitVoice);
    // the clock is the voice itself (voicePos, 364-voice.js), so the text can never run ahead of the sound
    const span = ms ? ms * .85 : total * 38 * uiTextMul(), t0 = performance.now();
    T.voiced = !!ms;
    let pos = 0;
    T.typing = setInterval(() => {
      const v = ms ? voicePos() : null;
      pos = Math.max(pos, v !== null ? v : performance.now() - t0);
      const f = pos / span * total;
      let k = 0, acc = 0; while (k < toks.length && acc + w[k] <= f) acc += w[k++];
      if (k !== n) { n = k; jp.innerHTML = talkRuby(toks.slice(0, n)); }
      if (n >= toks.length || (ms && performance.now() - t0 > 400 && !voiceSpeaking())) talkFinish();   // the voice stopped: show the rest now
    }, 30);
  };
  T.typing = null;
  if (by === 'npc' || by === 'me') {                       // 364-voice.js (a clicked reply is said in your own voice)
    T.waitVoice = setTimeout(() => startTyping(null), 4000);  // the voice never came: type anyway
    speak(line.jp, by === 'me' ? 'me' : S.who, undefined, startTyping);
  } else startTyping(null);
  talkPrefetch(line, after);
}
// fetch the voice of the lines that can come next (after this one, or after each reply), so they start without a wait
function talkPrefetch(line, after) {
  const T = talking, L = T.script.lines, ids = [];
  if (after !== undefined) ids.push(after);
  else if (line.choices) line.choices.forEach(c => ids.push(c.next !== undefined ? c.next : T.i + 1));
  else if (!line.end) ids.push(line.next !== undefined ? line.next : T.i + 1);
  ids.forEach(id => { const n = L[talkFind(id)]; if (n && (n.by || 'npc') !== 'narr') voicePrefetch(n.jp, n.by === 'me' ? 'me' : T.script.who); });
  if (line.choices) line.choices.forEach(c => c.jp && voicePrefetch(c.jp, 'me'));   // your replies too (a new name is made by the voice helper)
}
// should a 3D person's mouth move? with a voice: only while it sounds; without one: while the text types
function talkMouth(T) {
  return !!(T && T.line && (T.line.by || 'npc') === 'npc' && (T.voiced ? voiceSpeaking() : T.typing && !T.done));
}
function talkFinish() {
  const T = talking; if (!T || T.done) return;
  clearInterval(T.typing); T.finish(); T.done = true;
  talkQ('.sub').classList.add('in');
  const line = T.line;
  if (line.introduce) T.known = true, talkMet.add(T.script.who);
  if (line.choices && !T.after) {
    // each reply is a 切符 ticket with a neutral number; the mic pill sits on top of them
    talkQ('.ch').innerHTML = line.choices.map((c, k) => `<button type="button" class="rp ticket" data-k="${k}"><span class="tk"></span><span class="num">${k + 1}</span><span class="tx"><span class="j" lang="ja">${talkRuby(talkTokens(c.jp))}</span>${talkSub(c, 'small')}</span></button>`).join('');
    talkQ('.ch').prepend(talkMicEl); talkMicSay('');
    talkEl.style.setProperty('--dlg-h', talkQ('.dlg').offsetHeight + 'px');
    // the mic waits for Space / M before it listens (3655-talk-mic.js)
  } else if (!T.hold) talkQ('.nx').classList.add('in');
}
// a `wait` line (e.g. the barista making your coffee) moves on by itself when the scene is done
function talkRelease() { const T = talking; if (!T || !T.hold) return; T.hold = false; talkFinish(); talkNext(); }
// the picked ticket turns green (or pink for a gentle miss, choice.miss) and the others fade, then the story goes on
function talkMark(k, cls) { talkQ('.ch').querySelectorAll('.rp').forEach(b => b.classList.add(+b.dataset.k === k ? cls : 'dim')); }
function talkChoose(k, now) {
  const T = talking, c = T && T.done && T.line.choices && !T.after && T.line.choices[k];
  if (!c || (T.picked && !now)) return;
  const go = () => { if (talking !== T) return; T.picked = false; talkShow({ by: 'me', jp: c.jp, ro: c.ro, en: c.en, zh: c.zh }, c.next); };   // you say your reply
  if (now) return go();
  T.picked = true; talkMicStop();
  talkMark(k, c.miss ? 'miss' : 'ok');
  if (c.reward) stampReward(c.reward);   // 3685-stamp-reward.js
  setTimeout(go, c.miss ? 900 : 650);
}
function talkNext() {
  const T = talking; if (!T) return;
  if (T.hold) return;                                                       // something is still happening
  if (!T.done) return talkFinish();
  if (T.line.choices && !T.after) return;                                   // waiting for a reply
  if (T.after !== undefined) return talkGo(T.after);
  if (T.line.end) { const L = T.line; confidenceAdd(1); endTalk(); if (L.time) timeFade(L.time); if (L.then) L.then(); return; }   // time: fade to it (2805); then: what happens next (3689)                 // a finished conversation: 自信 +1 (327-hud.js)
  talkGo(T.line.next !== undefined ? T.line.next : T.i + 1);
}
talkEl.addEventListener('click', e => {
  if (e.target.closest('.x')) return endTalk();
  if (e.target.closest('.again')) return talkReplay();
  if (e.target.closest('.mk')) return;
  const b = e.target.closest('.ch .rp');
  if (b) return talkChoose(+b.dataset.k);
  talkNext();
});
// while talking, the keyboard belongs to the conversation (no walking, no other E actions)
addEventListener('keydown', e => {
  if (!talking) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') endTalk();
  else if (k === ' ' || k === 'enter' || k === 'e') talkNext();
  else if (k >= '1' && k <= '9') talkChoose(+k - 1);
  else if (k === 'm') talkMicPress();   // hold M to say your reply out loud (3655-talk-mic.js)
  else if (k === 'r') talkReplay();
}, true);
addEventListener('keyup', e => { if (e.key.toLowerCase() === 'm') talkMicRelease(); }, true);   // let go: the mic closes
// ♪ / R: hear the other person's line again
function talkReplay() { const T = talking; if (T && T.line && (T.line.by || 'npc') === 'npc') speak(T.line.jp, T.script.who); }
// a place in the world where pressing E starts a conversation
function addTalkSpot(x, z, reach, verb, script, y = 0) {
  addAction(x, z, reach, () => verb, () => startTalk(script), () => !talking, y);
}
