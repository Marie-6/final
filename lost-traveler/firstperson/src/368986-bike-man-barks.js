// ---------------------------------------------------------------- the bike man's one-liners when you block his way (36899)
// Stand in front of やまださん for more than ~5 s and he either asks you to move (politely, then less politely) or goes
// round you with a quick "excuse me". Each line is spoken in his voice and shown in a small navy-glass bubble over his head
// (it follows him on screen and fades out). bikeBark(key) says one; bikeBarkUpdate(headPos, dt) moves the bubble;
// bikeBarkSpeaking() is true while the line is being said, so his mouth moves with it.
const BIKE_BARKS = {
  toori: { jp: 'すみません、{通|とお}ります！', ro: 'Sumimasen, tōrimasu!', en: 'Excuse me, coming through!', zh: '不好意思，借过！' },
  doite: { jp: 'あのう… ちょっと どいて ください。', ro: 'Anō… chotto doite kudasai.', en: 'Um… could you move a little, please?', zh: '那个……请让一下。' },
  abunai: { jp: 'もう！ あぶないですよ！', ro: 'Mō! Abunai desu yo!', en: 'Come on! That’s dangerous!', zh: '真是的！很危险哦！' },
  shitsurei: { jp: 'おっと、{失礼|しつれい}。', ro: 'Otto, shitsurei.', en: 'Oops, excuse me.', zh: '哎呀，失礼了。' },
};
const BIKE_BARK_TALK = { who: 'bikeman', lines: Object.values(BIKE_BARKS) };   // so the voice harvest (3699) saves them too
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
#bikeBark{position:fixed;left:0;top:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .25s;
  background:rgba(16,24,42,.78);-webkit-backdrop-filter:blur(10px) saturate(1.1);backdrop-filter:blur(10px) saturate(1.1);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 8px 24px rgba(10,16,30,.35);color:#fff;border-radius:14px;
  padding:7px 14px 8px;font:700 16px var(--font);white-space:nowrap;text-align:center;border-left:3px solid #8FB06A}
#bikeBark.on{opacity:1}
#bikeBark small{display:block;font-size:11px;font-weight:600;opacity:.75;margin-top:1px}
#bikeBark rt{font-size:9px;opacity:.8}
#bikeBark::after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:rgba(16,24,42,.78)}
` }));
const bikeBarkEl = Object.assign(document.createElement('div'), { id: 'bikeBark' });
document.body.appendChild(bikeBarkEl);
let bikeBarkT = 0, bikeBarkSayT = 0;
const _bikeBarkV = new THREE.Vector3();
function bikeBark(key) {
  const b = BIKE_BARKS[key]; if (!b) return;
  const jp = b.jp.replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
  bikeBarkEl.innerHTML = `${jp}<small>${lang === 'en' ? `${b.ro} · ${b.en}` : b.zh}</small>`;
  bikeBarkT = 3.6;
  bikeBarkSayT = 0;
  speak(b.jp, 'bikeman', undefined, ms => { bikeBarkSayT = ms ? ms / 1000 : voiceClean(b.jp).length * .13; });   // mouth moves while the voice plays
}
const bikeBarkSpeaking = () => bikeBarkSayT > 0;
function bikeBarkUpdate(headPos, dt) {
  bikeBarkT -= dt; bikeBarkSayT -= dt;
  let show = bikeBarkT > 0 && !SHOT && !talking;
  if (show) {
    _bikeBarkV.copy(headPos).project(camera);
    if (_bikeBarkV.z > 1 || camera.position.distanceTo(headPos) > 30) show = false;
    else bikeBarkEl.style.transform = `translate(${(_bikeBarkV.x * .5 + .5) * innerWidth}px, ${(-_bikeBarkV.y * .5 + .5) * innerHeight}px) translate(-50%, calc(-100% - 10px))`;
  }
  bikeBarkEl.classList.toggle('on', show);
}
