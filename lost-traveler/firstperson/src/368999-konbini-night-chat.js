// ---------------------------------------------------------------- at night (夜): ディエゴ and やまださん chatting in みなとマート
// ディエゴ (the student, 368947) leaves the 初級クラス, and やまださん (the bike man, 36899) parks his ママチャリ on the
// sidewalk outside the konbini (left of the door) and goes in. The two of them stand in the aisle by the magazine rack
// and talk with each other, not with you: walk in and you overhear them, like さき and りょう in the café at noon
// (368987: cafePairSay shows each line as a caption with furigana and speaks it in the speaker's voice).
// Hooks: the student's stage stops early at night (368947), the bike man's step parks his bike (36899).
CAFE_PAIR_NAME.student = { jp: 'ディエゴ', en: 'Diego', zh: '迭戈' };
CAFE_PAIR_NAME.bikeman = { jp: 'やまだ', en: 'Yamada', zh: '山田' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#cafePair.bikeman b::before{background:#7FA7C9}' }));
// who: the speaker · face: theirs while saying it · act: theirs · re: the listener's reaction (face + act)
const KONBINI_NIGHT_LINES = [
  { who: 'bikeman', face: 'smile', act: 'wave', jp: 'おう、ディエゴくん。こんばんは。', ro: 'Ō, Diego-kun. Konbanwa.', en: 'Oh, Diego. Good evening.', zh: '哦，迭戈。晚上好。', re: { face: 'surprised' } },
  { who: 'student', face: 'smile', act: 'bow', jp: 'あ、やまださん！ こんばんは。{今日|きょう}も {自転車|じてんしゃ}ですか？', ro: 'A, Yamada-san! Konbanwa. Kyō mo jitensha desu ka?', en: 'Oh, Mr. Yamada! Good evening. On your bike again today?', zh: '啊，山田先生！晚上好。今天也骑自行车吗？' },
  { who: 'bikeman', face: 'smile', jp: 'うん。{毎日|まいにち} {乗|の}ってるよ。ディエゴくんは {何|なに}を {買|か}うの？', ro: 'Un. Mainichi notteru yo. Diego-kun wa nani o kau no?', en: 'Yep. I ride it every day. What are you buying, Diego?', zh: '嗯，我每天都骑。迭戈你买什么？' },
  { who: 'student', jp: '{晩|ばん}ごはんです。おにぎりと コーヒー。', ro: 'Bangohan desu. Onigiri to kōhī.', en: 'Dinner. Onigiri and coffee.', zh: '晚饭。饭团和咖啡。', re: { face: 'surprised' } },
  { who: 'bikeman', face: 'surprised', jp: 'また コーヒー？ {夜|よる}、{寝|ね}られないよ。', ro: 'Mata kōhī? Yoru, nerarenai yo.', en: 'Coffee again? You won’t be able to sleep tonight.', zh: '又喝咖啡？晚上会睡不着的哦。' },
  { who: 'student', face: 'smile', jp: '{宿題|しゅくだい}が ありますから…', ro: 'Shukudai ga arimasu kara…', en: 'I have homework, so…', zh: '因为还有作业……', re: { act: 'nod' } },
  { who: 'bikeman', face: 'smile', act: 'nod', jp: 'そうか。がんばってね。', ro: 'Sō ka. Ganbatte ne.', en: 'I see. Good luck with it.', zh: '这样啊。加油哦。' },
  { who: 'student', face: 'smile', jp: 'ありがとうございます。やまださんは？', ro: 'Arigatō gozaimasu. Yamada-san wa?', en: 'Thank you. How about you, Mr. Yamada?', zh: '谢谢。山田先生呢？' },
  { who: 'bikeman', face: 'smile', jp: 'ぼくは おでん。{寒|さむ}いからね。', ro: 'Boku wa oden. Samui kara ne.', en: 'Oden for me. Because it’s cold.', zh: '我买关东煮。因为天冷嘛。', re: { face: 'smile' } },
  { who: 'student', face: 'smile', jp: 'いいですね！ ぼくも おでんを {食|た}べたいです。', ro: 'Ii desu ne! Boku mo oden o tabetai desu.', en: 'Nice! I want to eat oden too.', zh: '真好！我也想吃关东煮。' },
  { who: 'bikeman', face: 'smile', act: 'nod', jp: 'じゃあ、いっしょに {買|か}おう。', ro: 'Jā, issho ni kaō.', en: 'Then let’s buy some together.', zh: '那就一起买吧。', re: { face: 'smile', act: 'nod' } },
];
// so the voice harvest (3699) saves their lines too, one script per speaker (in the voices they already have)
const KONBINI_NIGHT_TALKS = ['student', 'bikeman'].map(who => ({ who, lines: KONBINI_NIGHT_LINES.filter(l => l.who === who) }));
const konbiniNightOn = () => current === 'yoru' && !!KONBINI.fx;

// ---- the bike man's step (36899) calls this first: at night his bike stands outside and he is inside (true: skip the ride)
const KNIGHT = { bike: false, on: false, home: null, S: { i: 0, wait: 1.5, line: null, away: 0 } };
function konbiniNightBike(S, rig, lamp) {
  const night = konbiniNightOn();
  if (night && !KNIGHT.bike) {   // parked on the sidewalk left of the door, along the curb, the stand down (a slight lean)
    KNIGHT.bike = true; S.mode = 'night'; S.v = 0; S.x = -4.55; S.z = -20.3; S.yaw = Math.PI; S.tilt = 0; S.foot = 0;
    rig.position.set(S.x, .15, S.z); rig.rotation.set(0, S.yaw, .07);
    lamp.emissiveIntensity = 0;
    scene.add(BIKER3D.root);   // he leaves the bike: the stage below puts him in the shop
    for (const L of BIKER3D.rig.legs) L.hip.rotation.z = 0;
    for (const A of BIKER3D.rig.arms) A.hand.rotation.set(0, 0, 0);
    BIKER3D.root.scale.setScalar(1);
  }
  if (!night && KNIGHT.bike) {   // morning: back on the saddle, riding off from the konbini (the left lane, toward -z)
    KNIGHT.bike = false; rig.add(BIKER3D.root);
    Object.assign(S, { mode: 'ride', x: -2.5, z: -20.3, dir: -1, v: 0, yaw: Math.PI, w: 1, dist: 45, faced: false, facing: false, plan: null, around: null, blockT: 0, asked: false });
  }
  return night;
}

// ---- the two of them in the shop: the aisle between the magazine rack (x ≈ -6.4) and the shelves (x ≈ -9), facing each other
{
  const F = .16, spot = { student: [-7.15, -10.55], bikeman: [-7.95, -9.75] };
  const P = { student: STUDENT3D, bikeman: BIKER3D }, other = w => (w === 'student' ? 'bikeman' : 'student');
  const heads = {}, mid = new THREE.Vector3();
  for (const w of ['student', 'bikeman']) heads[w] = new THREE.Vector3(spot[w][0], F + 1.5, spot[w][1]);
  mid.set((spot.student[0] + spot.bikeman[0]) / 2, 0, (spot.student[1] + spot.bikeman[1]) / 2);
  // やまださん's basket at his feet: a red konbini かご with a can of beer and a bottle of tea in it
  const kago = new THREE.Group(); scene.add(kago); kago.visible = false;
  kago.position.set(spot.bikeman[0] - .3, F, spot.bikeman[1] + .3); kago.rotation.y = .5;
  { const red = std('#D8382E', { roughness: .5 });
    box(.42, .02, .3, red, 0, .01, 0, kago, false);
    for (const s of [-1, 1]) { box(.42, .22, .015, red, 0, .11, s * .15, kago, false); box(.015, .22, .3, red, s * .21, .11, 0, kago, false); }
    cyl(.033, .033, .12, std('#D9B44A', { roughness: .3, metalness: .6 }), -.08, .08, .02, 12, kago, false);
    cyl(.035, .035, .2, std('#7FA86A', { roughness: .2 }), .08, .12, -.03, 12, kago, false); }
  kago.traverse(m => { if (m.isMesh) dynamic.add(m); });
  const K = KNIGHT.S;
  people3dStage.push(dt => {
    const here = konbiniNightOn();
    if (here !== KNIGHT.on) {
      KNIGHT.on = here; kago.visible = here;
      const S = STUDENT3D;
      if (here) {   // ディエゴ stands up from his desk and comes here (he keeps his seat to go back to in the morning)
        KNIGHT.home = { pos: S.root.position.clone(), ry: S.root.rotation.y };
        S.sit = false;
      } else {
        cafePairHide(); K.line = null; K.i = 0; K.wait = 1.5;
        if (KNIGHT.home) { S.sit = true; S.root.position.copy(KNIGHT.home.pos); S.root.rotation.y = KNIGHT.home.ry; }
        for (const w of ['student', 'bikeman']) { P[w].face = ''; P[w].speaking = false; }
      }
    }
    if (!here) return;
    for (const w of ['student', 'bikeman']) {
      const [x, z] = spot[w], o = spot[other(w)];
      P[w].root.position.set(x, F, z); P[w].root.rotation.set(0, Math.atan2(o[0] - x, o[1] - z), 0);
    }
    const near = inKonbini(player.pos.x, player.pos.z), dist = Math.hypot(player.pos.x - mid.x, player.pos.z - mid.z), close = near && dist < 3.5;
    // step out mid-line and it stops; they pick that line up again when you come back (after a long while away, from the top)
    if (!near && K.line && cafePairShowing()) {
      if (cafePairSpeaking()) stopVoice();
      cafePairHide(); K.i = (K.i + KONBINI_NIGHT_LINES.length - 1) % KONBINI_NIGHT_LINES.length; K.wait = 1;
    }
    if (!near) { if ((K.away += dt) > 20) { K.i = 0; K.wait = 1.5; } } else K.away = 0;
    if (near && !talking && !cafePairSpeaking() && (K.wait -= dt) <= 0) {
      const l = KONBINI_NIGHT_LINES[K.i], S = P[l.who], L = P[other(l.who)];
      K.line = l; cafePairSay(l);
      S.face = l.face || ''; if (l.act) setTimeout(() => S.act(l.act), 400);
      L.face = (l.re && l.re.face) || '';
      if (l.re && l.re.act) setTimeout(() => L.act(l.re.act), 900 + Math.random() * 500);
      K.i = (K.i + 1) % KONBINI_NIGHT_LINES.length;
      K.wait = K.i === 0 ? 10 : .15 + Math.random() * .3;   // after the last line, a quiet moment before it starts again
    }
    if (K.line && !cafePairShowing()) { K.line = null; P.student.face = P.bikeman.face = ''; }
    const who = K.line && K.line.who;
    for (const w of ['student', 'bikeman']) {
      P[w].speaking = who === w && cafePairSpeaking();
      P[w].update(dt, heads[other(w)]);   // they look at each other
    }
    cafePairBubble(dt, close); cafePairLevel(dist);
  });
}
// ---- testing: ?debug&title=0&jump=konbini-night puts you inside みなとマート at night, by the door
if (params.has('debug') && params.get('jump') === 'konbini-night') (function jumpToKonbiniNight() {
  if (document.getElementById('loading') || document.body.classList.contains('title') || document.body.classList.contains('intro')) return setTimeout(jumpToKonbiniNight, 300);
  setTime('yoru'); seated = null; eyeY = 1.62;
  player.pos.set(-6.9, 0, -14.6); player.fy = .16; frame.fy = .16;
  player.yaw = Math.atan2(-6.9 + 7.55, -14.6 + 10.15); player.pitch = -.05;   // toward the two of them (yaw = atan2 of you − them, as in 368947)
})();
