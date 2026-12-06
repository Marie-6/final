// ---------------------------------------------------------------- さき and りょう's chat over coffee (the people: 368988)
// Two friends in the armchair nook of カフェ みなと, only at noon (昼). They talk with each other, not with you: walk
// near and you overhear them. Each line is spoken in the speaker's voice and shown
// with furigana and the translation under it, as a caption low on the screen. cafePairSay(line) shows one; cafePairBubble(dt)
// counts it down.
VOICES.saki = 'Hina'; BUILTIN_VOICE.saki = { like: /kyoko|o-ren|nanami|ayumi|haruka|female/i, pitch: 1.1 };   // 364-voice.js
VOICES.ryo = 'Satoshi'; BUILTIN_VOICE.ryo = { like: /otoya|hattori|ichiro|keita|male/i, pitch: .95 };
// who: the speaker · face: theirs while saying it · act: theirs · re: the listener's reaction (face + act)
const CAFE_PAIR_LINES = [
  { who: 'saki', face: 'smile', jp: 'ここの コーヒー、おいしいね。', ro: 'Koko no kōhī, oishii ne.', en: 'The coffee here is good, isn’t it?', zh: '这里的咖啡真好喝呢。', re: { act: 'nod' } },
  { who: 'ryo', jp: 'うん。ぼくは {毎日|まいにち} {来|き}てるよ。', ro: 'Un. Boku wa mainichi kiteru yo.', en: 'Yeah. I come here every day.', zh: '嗯。我每天都来。' },
  { who: 'saki', face: 'surprised', jp: '{毎日|まいにち}？ すごいね！', ro: 'Mainichi? Sugoi ne!', en: 'Every day? Wow!', zh: '每天？好厉害！', re: { face: 'smile' } },
  { who: 'ryo', jp: '{今日|きょう}の {昼|ひる}ごはんは {何|なに}を {食|た}べた？', ro: 'Kyō no hirugohan wa nani o tabeta?', en: 'What did you have for lunch today?', zh: '今天午饭吃了什么？' },
  { who: 'saki', face: 'smile', jp: 'サンドイッチ。りょうくんは？', ro: 'Sandoitchi. Ryō-kun wa?', en: 'A sandwich. How about you, Ryō?', zh: '三明治。阿亮呢？' },
  { who: 'ryo', jp: 'まだ。コーヒーだけ。', ro: 'Mada. Kōhī dake.', en: 'Nothing yet. Just coffee.', zh: '还没。只喝了咖啡。', re: { face: 'surprised' } },
  { who: 'saki', face: 'annoyed', jp: 'えー！ ちゃんと {食|た}べて！', ro: 'Ē! Chanto tabete!', en: 'What! Eat properly!', zh: '欸！要好好吃饭啊！' },
  { who: 'ryo', face: 'smile', act: 'nod', jp: 'はい、はい。あとで ラーメンを {食|た}べるよ。', ro: 'Hai, hai. Ato de rāmen o taberu yo.', en: 'Okay, okay. I’ll have ramen later.', zh: '好啦好啦。待会儿去吃拉面。' },
  { who: 'saki', face: 'smile', jp: 'いいね！ わたしも {行|い}きたい！', ro: 'Ii ne! Watashi mo ikitai!', en: 'Nice! I want to go too!', zh: '好啊！我也想去！' },
  { who: 'ryo', face: 'smile', act: 'nod', jp: 'じゃあ、いっしょに {行|い}こう。', ro: 'Jā, issho ni ikō.', en: 'Then let’s go together.', zh: '那就一起去吧。', re: { face: 'smile', act: 'nod' } },
];
const CAFE_PAIR_NAME = { saki: { jp: 'さき', en: 'Saki', zh: '早纪' }, ryo: { jp: 'りょう', en: 'Ryō', zh: '亮' } };
// so the voice harvest (3699) saves their lines too, one script per speaker
const CAFE_PAIR_TALKS = ['saki', 'ryo'].map(who => ({ who, lines: CAFE_PAIR_LINES.filter(l => l.who === who) }));
// shown as a caption low on the screen (above the action prompt), like overheard subtitles, not over their heads
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
#cafePair{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 128px);z-index:3;pointer-events:none;opacity:0;
  transform:translate(-50%,6px);transition:opacity .3s,transform .3s;max-width:min(560px,calc(100% - 32px));
  background:rgba(16,24,42,.62);-webkit-backdrop-filter:blur(8px) saturate(1.1);backdrop-filter:blur(8px) saturate(1.1);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);color:#fff;border-radius:12px;padding:5px 16px 7px;font:700 16px var(--font);text-align:center}
#cafePair.on{opacity:1;transform:translate(-50%,0)}
#cafePair b{display:block;font-size:10px;font-weight:700;opacity:.75;letter-spacing:.06em;margin-bottom:1px}
#cafePair b::before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#E0A458;margin-right:6px;vertical-align:1px}
#cafePair.ryo b::before{background:#7FA7C9}
#cafePair small{display:block;font-size:11px;font-weight:600;opacity:.75;margin-top:1px}
#cafePair rt{font-size:9px;opacity:.8}
body.shot #cafePair{display:none}
` }));
const cafePairEl = Object.assign(document.createElement('div'), { id: 'cafePair' });
document.body.appendChild(cafePairEl);
let cafePairT = 0, cafePairSayT = 0;
// shows and speaks one line; returns how long to leave it up (seconds) through onLen once the voice's length is known
function cafePairSay(l, onLen) {
  const jp = l.jp.replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>'), N = CAFE_PAIR_NAME[l.who];
  cafePairEl.className = l.who;
  cafePairEl.innerHTML = `<b>${N.jp} · ${lang === 'en' ? N.en : N.zh}</b>${jp}<small>${lang === 'en' ? `${l.ro} · ${l.en}` : l.zh}</small>`;
  const est = voiceClean(l.jp).length * .13;
  cafePairT = est + 2.2; cafePairSayT = est;
  const h = cafePairHold = { req: -1, at: performance.now(), started: false };
  speak(l.jp, l.who, undefined, ms => { h.started = true; if (ms) { cafePairSayT = ms / 1000; cafePairT = ms / 1000 + 2.2; } if (onLen) onLen(cafePairT); });
  h.req = cafePairReq = voiceReq;   // this line's voice (cafePairLevel sets its volume)
  return cafePairT;
}
let cafePairHold = null;   // the line being said, for voiceHeld (364): still loading or playing counts as speaking
const cafePairSpeaking = () => cafePairSayT > 0 || voiceHeld(cafePairHold);
const cafePairShowing = () => cafePairT > 0;
function cafePairHide() { cafePairT = 0; cafePairSayT = 0; cafePairHold = null; cafePairEl.classList.remove('on'); }
// show: whether you are close enough to make out the words (from across the room you hear them, but no caption)
function cafePairBubble(dt, show = true) {
  cafePairT -= dt; cafePairSayT -= dt;
  if (voiceHeld(cafePairHold)) cafePairT = Math.max(cafePairT, 2.2);   // the caption stays while the voice runs longer than guessed
  cafePairEl.classList.toggle('on', cafePairT > 0 && !SHOT && !talking && show);
}
// how loud they are from where you stand (d, metres): full right beside them, about half at 3 m, a fifth at 5 m, a murmur
// from across the room. Turns down the voice element (364) while it is their line; anyone else's line starts at full volume.
const cafePairVolume = d => Math.max(.04, Math.min(1, 1 / (1 + ((d - 1.2) / 2) ** 2)));
let cafePairReq = -1;
function cafePairLevel(d) { if (cafePairReq === voiceReq && cafePairSpeaking()) voiceEl.volume = cafePairVolume(d); }
