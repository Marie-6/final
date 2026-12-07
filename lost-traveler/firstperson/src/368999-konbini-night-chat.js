// ---------------------------------------------------------------- at night (夜): ディエゴ and やまださん chatting in みなとマート
// ディエゴ (the student, 368947) leaves the 初級クラス, and やまださん (the bike man, 36899) parks his ママチャリ on the
// sidewalk outside the konbini (left of the door) and goes in. The two of them stand in the aisle by the magazine rack
// and talk with each other, not with you: walk in and you overhear them, like さき and りょう in the café at noon
// (368987: cafePairSay shows each line as a caption with furigana and speaks it in the speaker's voice).
// After the chat each does their shopping and pays: ディエゴ after a minute, やまださん after two. This file: what they
// say, and the bike; the two of them in the shop (walking, picking things up, the register): 3689995-konbini-night-shopping.js.
// Hooks: the student's stage stops early at night (368947), the bike man's step parks his bike (36899), the clerk's mouth (36987).
CAFE_PAIR_NAME.student = { jp: 'ディエゴ', en: 'Diego', zh: '迭戈' };
CAFE_PAIR_NAME.bikeman = { jp: 'やまだ', en: 'Yamada', zh: '山田' };
CAFE_PAIR_NAME.tenin = { jp: '店員さん', en: 'Clerk', zh: '店员' };
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#cafePair.bikeman b::before{background:#7FA7C9}#cafePair.tenin b::before{background:#1F8F5A}' }));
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
  { who: 'bikeman', face: 'smile', act: 'nod', jp: 'いいね。じゃあ、{買|か}いもの しようか。', ro: 'Ii ne. Jā, kaimono shiyō ka.', en: 'Sounds good. Well then, shall we do our shopping?', zh: '好啊。那我们去买东西吧。', re: { face: 'smile', act: 'nod' } },
];
// the checkout at the register, overheard the same way (3689995 runs it). do: what happens on that line (the basket onto
// the counter, paying, the age button, the bag) · clerk: the clerk's gesture (36987) · act / face: the customer's
const KONBINI_NIGHT_PAY = {
  student: [
    { who: 'tenin', do: 'basket', jp: 'いらっしゃいませ。', ro: 'Irasshaimase.', en: 'Welcome.', zh: '欢迎光临。' },
    { who: 'tenin', jp: 'ふくろは いりますか？', ro: 'Fukuro wa irimasu ka?', en: 'Do you need a bag?', zh: '需要袋子吗？' },
    { who: 'student', act: 'nod', jp: 'はい、おねがいします。', ro: 'Hai, onegai shimasu.', en: 'Yes, please.', zh: '要，麻烦了。' },
    { who: 'tenin', jp: 'ぜんぶで {680円|ろっぴゃくはちじゅうえん}です。', ro: 'Zenbu de roppyaku-hachijū en desu.', en: 'That’s 680 yen altogether.', zh: '一共680日元。' },
    { who: 'student', do: 'pay', jp: 'カードで おねがいします。', ro: 'Kādo de onegai shimasu.', en: 'By card, please.', zh: '刷卡，麻烦了。' },
    { who: 'tenin', jp: 'はい。こちらに タッチして ください。', ro: 'Hai. Kochira ni tatchi shite kudasai.', en: 'Sure. Please tap here.', zh: '好的。请在这里刷一下。' },
    { who: 'tenin', do: 'bag', clerk: 'bow', jp: 'ありがとうございました！', ro: 'Arigatō gozaimashita!', en: 'Thank you very much!', zh: '谢谢惠顾！' },
    { who: 'student', act: 'bow', face: 'smile', jp: 'どうも。', ro: 'Dōmo.', en: 'Thanks.', zh: '谢谢。' },
  ],
  bikeman: [
    { who: 'tenin', do: 'basket', jp: 'いらっしゃいませ。', ro: 'Irasshaimase.', en: 'Welcome.', zh: '欢迎光临。' },
    { who: 'bikeman', jp: 'あと、おでんを ください。だいこんと たまご。', ro: 'Ato, oden o kudasai. Daikon to tamago.', en: 'And some oden, please. Daikon and an egg.', zh: '还有，请给我关东煮。萝卜和鸡蛋。' },
    { who: 'tenin', clerk: 'nod', jp: 'はい、だいこんと たまごですね。', ro: 'Hai, daikon to tamago desu ne.', en: 'Sure, daikon and an egg.', zh: '好的，萝卜和鸡蛋对吧。' },
    { who: 'tenin', jp: 'おさけが ありますので、{画面|がめん}の ボタンを おして ください。', ro: 'Osake ga arimasu node, gamen no botan o oshite kudasai.', en: 'There’s alcohol, so please press the button on the screen.', zh: '因为有酒，请按一下屏幕上的按钮。' },
    { who: 'bikeman', face: 'smile', do: 'press', jp: 'はいはい。もう {60歳|ろくじゅっさい}だよ。', ro: 'Hai hai. Mō rokujussai da yo.', en: 'Sure, sure. I’m already sixty.', zh: '好好。我都六十岁了。' },
    { who: 'tenin', jp: 'ぜんぶで {920円|きゅうひゃくにじゅうえん}です。', ro: 'Zenbu de kyūhyaku-nijū en desu.', en: 'That’s 920 yen altogether.', zh: '一共920日元。' },
    { who: 'bikeman', do: 'pay', jp: '{現金|げんきん}で。はい、{千円|せんえん}。', ro: 'Genkin de. Hai, sen en.', en: 'Cash. Here, a thousand yen.', zh: '付现金。给，一千日元。' },
    { who: 'tenin', do: 'bag', clerk: 'bow', jp: '{80円|はちじゅうえん}の おかえしです。ありがとうございました！', ro: 'Hachijū en no okaeshi desu. Arigatō gozaimashita!', en: 'Here’s your 80 yen change. Thank you very much!', zh: '找您80日元。谢谢惠顾！' },
    { who: 'bikeman', act: 'nod', jp: 'どうも。', ro: 'Dōmo.', en: 'Thanks.', zh: '谢谢。' },
  ],
};
// so the voice harvest (3699) saves their lines too, one script per speaker (in the voices they already have)
const KONBINI_NIGHT_TALKS = ['student', 'bikeman', 'tenin'].map(who => ({ who, lines: [...KONBINI_NIGHT_LINES, ...KONBINI_NIGHT_PAY.student, ...KONBINI_NIGHT_PAY.bikeman].filter(l => l.who === who) }));
// the clerk's mouth moves on his lines here too (36987)
function konbiniNightClerkSays() { return !!(KNIGHT.payLine && KNIGHT.payLine.who === 'tenin' && cafePairSpeaking()); }
const konbiniNightOn = () => current === 'yoru' && !!KONBINI.fx;

// ---- the bike man's step (36899) calls this first: at night his bike stands outside and he is inside (true: skip the ride).
// Once he has paid and walked back out to it (KNIGHT.gone), he swings on and rides the street again for the rest of the night.
const KNIGHT = { bike: false, on: false, gone: false, home: null, park: { x: -4.55, z: -20.3 }, payLine: null, atReg: null, paying: null, S: { i: 0, wait: 1.5, line: null, away: 0 } };
// a spot left of the door where the whole bike (1.8 m along the curb) and the man beside it stand clear of poles, bins and signs
function konbiniNightPark() {
  const hit = (x, z, r) => colliders.some(b => b.max.y > .35 && b.min.y < 1.7 && x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r);
  for (const z of [-20.3, -19.6, -21, -18.9, -21.7, -22.3]) {
    if ([-.9, -.45, 0, .45, .9].some(d => hit(-4.55, z + d, .14)) || hit(-4.91, z + .12, .3)) continue;
    KNIGHT.park.z = z; return;
  }
}
function konbiniNightBike(S, rig, lamp) {
  const night = konbiniNightOn() && !KNIGHT.gone, B = KNIGHT.park;
  if (night && !KNIGHT.bike) {   // parked on the sidewalk left of the door, along the curb, the stand down (a slight lean)
    konbiniNightPark();
    KNIGHT.bike = true; S.mode = 'night'; S.v = 0; S.x = B.x; S.z = B.z; S.yaw = Math.PI; S.tilt = 0; S.foot = 0;
    rig.position.set(S.x, .15, S.z); rig.rotation.set(0, S.yaw, .07);
    lamp.emissiveIntensity = 0;
    scene.add(BIKER3D.root);   // he leaves the bike: the stage below puts him in the shop
    for (const L of BIKER3D.rig.legs) L.hip.rotation.z = 0;
    for (const A of BIKER3D.rig.arms) A.hand.rotation.set(0, 0, 0);
    BIKER3D.root.scale.setScalar(1);
  }
  if (!night && KNIGHT.bike) {
    KNIGHT.bike = false; rig.add(BIKER3D.root);
    const reset = { dir: -1, v: 0, yaw: Math.PI, dist: 45, faced: false, facing: false, plan: null, around: null, blockT: 0, asked: false };
    if (KNIGHT.gone) Object.assign(S, reset, { mode: 'on', t: 0, w: 0, x: B.x, z: B.z });   // back from the shop: he swings onto the saddle where it stands
    else Object.assign(S, reset, { mode: 'ride', w: 1, x: -2.5, z: B.z });                   // morning: riding off from the konbini (the left lane, toward -z)
  }
  return night;
}

// ---- testing: ?debug&title=0&jump=konbini-night puts you inside みなとマート at night, by the door (&nightShop=.2: shopping five times quicker)
if (params.has('debug') && params.get('jump') === 'konbini-night') (function jumpToKonbiniNight() {
  if (document.getElementById('loading') || document.body.classList.contains('title') || document.body.classList.contains('intro')) return setTimeout(jumpToKonbiniNight, 300);
  setTime('yoru'); seated = null; eyeY = 1.62;
  player.pos.set(-6.9, 0, -14.6); player.fy = .16; frame.fy = .16;
  player.yaw = Math.atan2(-6.9 + 7.55, -14.6 + 10.15); player.pitch = -.05;   // toward the two of them (yaw = atan2 of you − them, as in 368947)
})();
