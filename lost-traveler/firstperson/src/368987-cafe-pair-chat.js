// ---------------------------------------------------------------- さき and りょう's chat over coffee (the people: 368988)
// Two friends in the armchair nook of カフェ みなと, only at noon (昼). They talk with each other, not with you: walk
// near and you overhear them. Each line is spoken in the speaker's voice and shown in a small glass bubble over their head,
// with furigana and the translation under it. cafePairSay(line, headPos) shows one; cafePairBubble(headPos, dt) moves it.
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
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
#cafePair{position:fixed;left:0;top:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .25s;max-width:340px;
  background:rgba(16,24,42,.78);-webkit-backdrop-filter:blur(10px) saturate(1.1);backdrop-filter:blur(10px) saturate(1.1);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 8px 24px rgba(10,16,30,.35);color:#fff;border-radius:14px;
  padding:6px 14px 8px;font:700 16px var(--font);text-align:center;border-left:3px solid #E0A458}
#cafePair.ryo{border-left-color:#7FA7C9}
#cafePair.on{opacity:1}
#cafePair b{display:block;font-size:10px;font-weight:700;opacity:.7;letter-spacing:.06em;margin-bottom:1px}
#cafePair small{display:block;font-size:11px;font-weight:600;opacity:.75;margin-top:1px}
#cafePair rt{font-size:9px;opacity:.8}
#cafePair::after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:rgba(16,24,42,.78)}
` }));
const cafePairEl = Object.assign(document.createElement('div'), { id: 'cafePair' });
document.body.appendChild(cafePairEl);
let cafePairT = 0, cafePairSayT = 0;
const _cafePairV = new THREE.Vector3();
// shows and speaks one line; returns how long to leave it up (seconds) through onLen once the voice's length is known
function cafePairSay(l, onLen) {
  const jp = l.jp.replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>'), N = CAFE_PAIR_NAME[l.who];
  cafePairEl.className = l.who;
  cafePairEl.innerHTML = `<b>${N.jp} · ${lang === 'en' ? N.en : N.zh}</b>${jp}<small>${lang === 'en' ? `${l.ro} · ${l.en}` : l.zh}</small>`;
  const est = voiceClean(l.jp).length * .13;
  cafePairT = est + 2.2; cafePairSayT = est;
  speak(l.jp, l.who, undefined, ms => { if (ms) { cafePairSayT = ms / 1000; cafePairT = ms / 1000 + 2.2; } if (onLen) onLen(cafePairT); });
  return cafePairT;
}
const cafePairSpeaking = () => cafePairSayT > 0;
const cafePairShowing = () => cafePairT > 0;
function cafePairHide() { cafePairT = 0; cafePairSayT = 0; cafePairEl.classList.remove('on'); }
function cafePairBubble(headPos, dt) {
  cafePairT -= dt; cafePairSayT -= dt;
  let show = cafePairT > 0 && !SHOT && !talking;
  if (show) {
    _cafePairV.copy(headPos).project(camera);
    if (_cafePairV.z > 1) show = false;
    else cafePairEl.style.transform = `translate(${(_cafePairV.x * .5 + .5) * innerWidth}px, ${(-_cafePairV.y * .5 + .5) * innerHeight}px) translate(-50%, calc(-100% - 10px))`;
  }
  cafePairEl.classList.toggle('on', show);
}
