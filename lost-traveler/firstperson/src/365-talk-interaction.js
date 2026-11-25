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
// Look (design/08-ui-style.md): the dialogue is a long 切符 ticket (speaker on the stub), replies are tickets numbered 1–3.
const talkMet = new Set();
let talking = null;
const talkEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#talk{position:fixed;inset:0;z-index:20;display:none;color:var(--ink2);font-family:var(--font);user-select:none;-webkit-user-select:none;--stub-bg:#FFCECE;--hair:#2A2420;--face-bg:var(--sky)}
#talk[data-who="barista"]{--stub-bg:#C1DCCA;--hair:#3B2A20;--face-bg:var(--pink)}
#talk.on{display:block}
#talk .bd{position:absolute;inset:0;background:rgba(42,30,20,.18);backdrop-filter:blur(6px) saturate(.85);-webkit-backdrop-filter:blur(6px) saturate(.85);opacity:0;transition:opacity .35s}
#talk.show .bd{opacity:1}
#talk.live .bd{backdrop-filter:none;-webkit-backdrop-filter:none;background:rgba(42,30,20,.08)}
#talk .pt{position:absolute;right:5vw;bottom:0;height:min(94vh,1150px);max-width:62vw;object-fit:contain;object-position:bottom right;opacity:0;transform:translateX(48px);transition:opacity .45s,transform .45s,filter .3s;pointer-events:none;filter:drop-shadow(0 10px 30px rgba(0,0,0,.35))}
#talk .pt.in{opacity:1;transform:none}
#talk .pt.dim{filter:brightness(.55) drop-shadow(0 10px 30px rgba(0,0,0,.35))}
#talk .dlg{position:absolute;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));width:min(1040px,calc(100% - 32px));min-height:176px;display:grid;grid-template-columns:var(--stub) 1fr;
  --stub:210px;--n:12px;--tk-bg:linear-gradient(90deg,var(--stub-bg) var(--stub),var(--paper) var(--stub));
  --mi:radial-gradient(circle at var(--stub) 0,#0000 var(--n),#000 calc(var(--n) + .5px)) top/100% 51% no-repeat,radial-gradient(circle at var(--stub) 100%,#0000 var(--n),#000 calc(var(--n) + .5px)) bottom/100% 51% no-repeat;
  --mo:radial-gradient(circle at calc(var(--stub) + 2px) 2px,#0000 calc(var(--n) - 2px),#000 calc(var(--n) - 1.5px)) top/100% 51% no-repeat,radial-gradient(circle at calc(var(--stub) + 2px) calc(100% - 2px),#0000 calc(var(--n) - 2px),#000 calc(var(--n) - 1.5px)) bottom/100% 51% no-repeat;
  opacity:0;transform:translate(-50%,16px);transition:opacity .3s,transform .3s}
#talk.show .dlg{opacity:1;transform:translateX(-50%)}
#talk .stub{margin:16px 0;padding:2px 14px 2px 22px;border-right:2px dashed rgba(27,33,64,.35);display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-width:0}
#talk .stub small{font:700 11px var(--latin);letter-spacing:.14em;color:var(--brown)}
#talk .face{width:58px;height:58px;border-radius:50%;border:2px solid var(--ink2);background:var(--face-bg);position:relative;overflow:hidden;flex:none}
#talk .face::before{content:'';position:absolute;left:20%;top:28%;width:60%;height:70%;border-radius:50%;background:#F2D2B0}
#talk .face::after{content:'';position:absolute;left:15%;top:14%;width:70%;height:40%;border-radius:50%;background:var(--hair)}
#talk .dlg[data-by="me"]{--stub-bg:var(--kraft)}
#talk .dlg[data-by="me"] .face{--face-bg:var(--paper);--hair:#5A4A3A}
#talk .dlg[data-by="narr"]{--stub-bg:var(--paper)}
#talk .dlg[data-by="narr"] .stub > *{visibility:hidden}
#talk .nm{font:900 20px var(--font);line-height:1.3;white-space:nowrap}
#talk .role{font:500 12px var(--latin);color:var(--brown)}
#talk .main{padding:20px 26px 16px 28px;display:flex;flex-direction:column;min-width:0}
#talk .jp{font:900 clamp(22px,2.5vw,34px) var(--font);line-height:1.9;min-height:1.9em}
#talk .jp rt{font-size:.4em;font-weight:700;color:var(--tomato)}
#talk .sub{min-height:1.4em;opacity:0;transition:opacity .25s}
#talk .sub.in,body.trans-now #talk .sub{opacity:1}
#talk .sub .ro{display:block;font:500 15px var(--latin)}
#talk .sub .tr{display:block;font:600 clamp(16px,1.5vw,19px) var(--latin)}
#talk .ctl{margin-top:auto;display:flex;justify-content:flex-end;align-items:center;gap:10px;padding-top:8px}
#talk .nx{visibility:hidden}
#talk .nx.in{visibility:visible;animation:talkNx 1.2s ease-in-out infinite}
@keyframes talkNx{50%{transform:translateY(-3px)}}
#talk .x{position:absolute;top:-14px;right:-14px;width:34px;height:34px;font-size:14px}
#talk .ch{position:absolute;left:max(16px,calc(50% - 520px));bottom:calc(var(--dlg-h,180px) + 40px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:flex-start;gap:12px;width:min(560px,calc(100% - 32px))}
#talk .ch .rp{display:flex;align-items:center;width:100%;text-align:left;padding:9px 24px 9px 16px;background:none;border:0;color:var(--ink2);font-family:var(--font);transition:transform .15s;--n:10px}
#talk .ch .rp .no{flex:none;width:36px;height:36px;border-radius:50%;border:3px solid var(--ink2);background:var(--paper);display:grid;place-items:center;font:700 16px var(--latin);margin-right:14px}
#talk .ch .rp .tx{border-left:2px dashed rgba(27,33,64,.35);padding-left:16px;min-width:0}
#talk .ch .rp .j{display:block;font:900 clamp(16px,1.6vw,20px) var(--font);line-height:1.8}
#talk .ch .rp rt{font-size:.45em}
#talk .ch .rp small{display:block;font:600 13px var(--latin)}
#talk .ch .rp:hover,#talk .ch .rp:focus-visible{--tk-bg:var(--sun);transform:translateX(8px) rotate(-1deg);outline:none}
#talk .ch .rp.ok{--tk-bg:var(--matcha);transform:translateX(8px)}
#talk .ch .rp.miss{--tk-bg:var(--pink);transform:rotate(1.5deg);animation:talkWiggle .4s}
#talk .ch .rp.dim{opacity:.45;transform:none}
#talk .ch .rp.miss::after,#talk .ch .rp.heard::after{position:absolute;top:50%;display:grid;place-items:center;border-radius:50%}
#talk .ch .rp.miss::after{content:'?';right:-14px;width:38px;height:38px;margin-top:-19px;background:var(--sun);border:2px solid var(--ink2);font:900 20px var(--latin);transform:rotate(12deg)}
#talk .ch .rp.heard::after{content:'きこえた';right:-22px;width:66px;height:66px;margin-top:-33px;background:var(--paper);border:4px solid var(--hanko);color:var(--hanko);font:900 12px var(--font);transform:rotate(-14deg);animation:stampSlam .3s}
@keyframes talkWiggle{25%{transform:rotate(-2deg)}75%{transform:rotate(3deg)}}
@media (max-width:640px){
  #talk .pt{right:-6vw;max-width:96vw;height:78vh}
  #talk .dlg{--stub:92px}
  #talk .stub{padding:2px 8px 2px 12px}
  #talk .face{width:38px;height:38px}
  #talk .nm{font-size:15px;white-space:normal}
  #talk .stub small,#talk .role{display:none}
  #talk .main{padding:14px 14px 12px 16px}
  #talk .ch{left:16px}
}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'talk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Conversation');
  el.innerHTML = '<div class="bd"></div><img class="pt" alt=""><div class="ch"></div>'
    + '<div class="dlg ticket"><span class="tk"></span><div class="stub"><small>FROM</small><div class="face"></div><b class="nm"></b><span class="role"></span></div>'
    + '<div class="main"><div class="jp" lang="ja" aria-live="polite"></div><div class="sub"></div>'
    + '<div class="ctl"><button type="button" class="ibtn again" aria-label="Replay (R)">♪</button><button type="button" class="btn ticket nx"><span class="tk"></span>つぎへ <kbd>Space</kbd></button></div></div>'
    + '<button class="x ibtn" type="button" aria-label="Close (Esc)">✕</button></div>';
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
const TALK_ROLE = { tanaka: { en: 'teacher', zh: '老师' }, barista: { en: 'barista · カフェ みなと', zh: '店员 · カフェ みなと' } };

function startTalk(script) {
  if (talking) return;
  if (locked()) document.exitPointerLock();
  keys.clear(); hold.fwd = hold.back = 0;
  const met = talkMet.has(script.who);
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
  const name = by === 'me' ? (lang === 'en' ? 'あなた' : 'あなた') : by === 'narr' ? '' : T.known ? S.name : '？？？';
  talkQ('.nm').textContent = name;
  const role = by === 'me' ? (lang === 'en' ? 'you' : '你') : by === 'npc' && T.known && TALK_ROLE[S.who] ? TALK_ROLE[S.who][lang] || TALK_ROLE[S.who].en : '';
  talkQ('.role').textContent = role; talkQ('.dlg').dataset.by = by;
  if (line.pay) walletPay(line.pay);    // 327-hud.js
  if (line.goal) goalReach(line.goal);  // 329-goal-sign.js
  const pt = talkQ('.pt');
  if (people3d[S.who] || (by === 'narr' && !T.shown)) pt.classList.remove('in');   // 3D people need no portrait
  else { talkPortrait(S.who, line.face); pt.classList.add('in'); T.shown = true; }
  pt.classList.toggle('dim', by === 'me');
  talkQ('.ch').innerHTML = ''; talkQ('.nx').classList.remove('in');
  const sub = talkQ('.sub'); sub.classList.remove('in'); sub.innerHTML = talkSub(line);
  const toks = talkTokens(line.jp), jp = talkQ('.jp');
  let n = 0;
  clearInterval(T.typing);
  T.line = line; T.after = after; T.done = false; T.hold = !!line.wait;   // wait: the line stays until talkRelease()
  jp.innerHTML = '';
  T.finish = () => { clearTimeout(T.waitVoice); n = toks.length; jp.innerHTML = talkRuby(toks); };
  // the text types in step with the voice: each token weighs as much as its reading (漢字 → かんじ = 3),
  // and the whole line is spread over the length of the spoken clip
  const w = toks.map(t => /[。、！？!?…]/.test(t.b) ? 3 : (t.r || t.b).length), total = w.reduce((a, b) => a + b, 0) || 1;
  const startTyping = ms => {
    if (talking !== T || T.line !== line || T.done || T.typing) return;
    clearTimeout(T.waitVoice);
    const span = ms ? ms * .92 : total * 38 * uiTextMul(), t0 = performance.now();
    T.typing = setInterval(() => {
      const f = (performance.now() - t0) / span * total;
      let k = 0, acc = 0; while (k < toks.length && acc + w[k] <= f) acc += w[k++];
      if (k !== n) { n = k; jp.innerHTML = talkRuby(toks.slice(0, n)); }
      if (n >= toks.length) talkFinish();
    }, 30);
  };
  T.typing = null;
  if (by === 'npc') {                                       // 364-voice.js (your own replies stay silent)
    T.waitVoice = setTimeout(() => startTyping(null), 4000);  // the voice never came: type anyway
    speak(line.jp, S.who, undefined, startTyping);
  } else startTyping(null);
}
function talkFinish() {
  const T = talking; if (!T || T.done) return;
  clearInterval(T.typing); T.finish(); T.done = true;
  talkQ('.sub').classList.add('in');
  const line = T.line;
  if (line.introduce) T.known = true, talkMet.add(T.script.who);
  if (line.choices && !T.after) {
    // each reply is a 切符 ticket with a neutral number; the mic pill sits on top of them
    talkQ('.ch').innerHTML = line.choices.map((c, k) => `<button type="button" class="rp ticket" data-k="${k}"><span class="tk"></span><span class="no">${k + 1}</span><span class="tx"><span class="j" lang="ja">${talkRuby(talkTokens(c.jp))}</span>${talkSub(c, 'small')}</span></button>`).join('');
    talkQ('.ch').prepend(talkMicEl); talkMicSay('');
    talkEl.style.setProperty('--dlg-h', talkQ('.dlg').offsetHeight + 'px');
    talkMicListen();   // say your reply out loud (3655-talk-mic.js)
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
  if (T.line.end) { confidenceAdd(1); return endTalk(); }                 // a finished conversation: 自信 +1 (327-hud.js)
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
  else if (k === 'm') talkMicToggle();   // 3655-talk-mic.js
  else if (k === 'r') talkReplay();
}, true);
// ♪ / R: hear the other person's line again
function talkReplay() { const T = talking; if (T && T.line && (T.line.by || 'npc') === 'npc') speak(T.line.jp, T.script.who); }
// a place in the world where pressing E starts a conversation
function addTalkSpot(x, z, reach, verb, script, y = 0) {
  addAction(x, z, reach, () => verb, () => startTalk(script), () => !talking, y);
}
