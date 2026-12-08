// ---------------------------------------------------------------- さき and りょう at night: ramen at ラーメン一番 (the shop: 176, eating: 3689885)
// At noon they sit over coffee in the café (368988) and end up saying they'll go for ramen together (368987). At night
// (夜) they are at the second table for two in the middle of the ramen shop, a bowl each (miso for her, a 大盛り shōyu for
// him), eating with chopsticks between lines and still chatting. As in the café you hear them anywhere in the shop,
// louder the closer you are, and the caption shows anywhere inside the shop (it is one small room). Their lines use the café caption (cafePairSay, 368987).
// They are a second pair of figures with the same looks (CAFE_PAIR_LOOK), so the café cups and the chopsticks never mix.
const RAMEN_PAIR_LINES = [
  { who: 'saki', face: 'smile', jp: 'ここの ラーメン、おいしいね！', ro: 'Koko no rāmen, oishii ne!', en: 'The ramen here is good, isn’t it!', zh: '这里的拉面真好吃呢！', re: { act: 'nod' } },
  { who: 'ryo', face: 'smile', jp: 'うん。ぼくは {毎週|まいしゅう} {来|き}てるよ。', ro: 'Un. Boku wa maishū kiteru yo.', en: 'Yeah. I come here every week.', zh: '嗯。我每周都来。' },
  { who: 'saki', face: 'surprised', jp: 'コーヒーは {毎日|まいにち}、ラーメンは {毎週|まいしゅう}？', ro: 'Kōhī wa mainichi, rāmen wa maishū?', en: 'Coffee every day, and ramen every week?', zh: '咖啡每天，拉面每周？', re: { face: 'smile' } },
  { who: 'ryo', jp: 'さきちゃんは {何|なに}ラーメン？', ro: 'Saki-chan wa nani rāmen?', en: 'What kind of ramen did you get, Saki?', zh: '早纪吃的什么拉面？' },
  { who: 'saki', face: 'smile', jp: 'みそラーメン。りょうくんは？', ro: 'Miso rāmen. Ryō-kun wa?', en: 'Miso ramen. How about you, Ryō?', zh: '味噌拉面。阿亮呢？' },
  { who: 'ryo', face: 'smile', act: 'nod', jp: 'しょうゆ。それから {大盛|おおも}り！', ro: 'Shōyu. Sorekara ōmori!', en: 'Shōyu. And a large serving!', zh: '酱油的。还要大碗！', re: { face: 'surprised' } },
  { who: 'saki', face: 'surprised', jp: 'えー！ {多|おお}いね！', ro: 'Ē! Ōi ne!', en: 'Whoa! That’s a lot!', zh: '欸！好多啊！' },
  { who: 'ryo', jp: '{昼|ひる}ごはん、{食|た}べなかったから。', ro: 'Hirugohan, tabenakatta kara.', en: 'Because I didn’t eat lunch.', zh: '因为我没吃午饭嘛。', re: { face: 'annoyed' } },
  { who: 'saki', face: 'annoyed', jp: 'もう…。{明日|あした}は ちゃんと {食|た}べてね。', ro: 'Mō…. Ashita wa chanto tabete ne.', en: 'Honestly… Eat properly tomorrow, okay?', zh: '真是的……明天要好好吃饭哦。' },
  { who: 'ryo', face: 'smile', act: 'nod', jp: 'はい、はい。{明日|あした}も ラーメン！', ro: 'Hai, hai. Ashita mo rāmen!', en: 'Okay, okay. Ramen again tomorrow!', zh: '好啦好啦。明天也吃拉面！', re: { face: 'smile' } },
];
// the second chat: plans for the weekend
const RAMEN_PAIR_LINES_2 = [
  { who: 'ryo', jp: 'さきちゃん、{週末|しゅうまつ}は {何|なに}を する？', ro: 'Saki-chan, shūmatsu wa nani o suru?', en: 'Saki, what are you doing this weekend?', zh: '早纪，周末做什么？' },
  { who: 'saki', jp: 'うーん、まだ わからない。りょうくんは？', ro: 'Ūn, mada wakaranai. Ryō-kun wa?', en: 'Hmm, I don’t know yet. How about you, Ryō?', zh: '嗯……还不知道。阿亮呢？' },
  { who: 'ryo', face: 'smile', jp: '{海|うみ}に {行|い}きたいな。', ro: 'Umi ni ikitai na.', en: 'I’d like to go to the sea.', zh: '我想去海边。', re: { face: 'surprised' } },
  { who: 'saki', face: 'smile', jp: '{海|うみ}！ いいね！ {電車|でんしゃ}で {行|い}く？', ro: 'Umi! Ii ne! Densha de iku?', en: 'The sea! Nice! Shall we go by train?', zh: '海边！好啊！坐电车去吗？' },
  { who: 'ryo', act: 'nod', jp: 'うん。{電車|でんしゃ}で すぐだよ。', ro: 'Un. Densha de sugu da yo.', en: 'Yeah. It’s not far by train.', zh: '嗯。坐电车很快就到。' },
  { who: 'saki', face: 'smile', jp: 'じゃあ、わたしは おにぎりを {作|つく}るね！', ro: 'Jā, watashi wa onigiri o tsukuru ne!', en: 'Then I’ll make rice balls!', zh: '那我来做饭团！', re: { face: 'smile' } },
  { who: 'ryo', face: 'smile', jp: 'やった！ ぼくは {飲|の}み{物|もの}を {買|か}うよ。', ro: 'Yatta! Boku wa nomimono o kau yo.', en: 'Yay! I’ll buy the drinks.', zh: '太好了！我来买饮料。' },
  { who: 'saki', jp: '{何時|なんじ}に {会|あ}う？', ro: 'Nanji ni au?', en: 'What time shall we meet?', zh: '几点见面？' },
  { who: 'ryo', jp: '{九時|くじ}は どう？', ro: 'Kuji wa dō?', en: 'How about nine?', zh: '九点怎么样？', re: { face: 'annoyed' } },
  { who: 'saki', face: 'annoyed', jp: 'うーん、{十時|じゅうじ}が いい。{朝|あさ}は ねむいから。', ro: 'Ūn, jūji ga ii. Asa wa nemui kara.', en: 'Hmm, ten is better. I’m sleepy in the morning.', zh: '嗯……十点比较好。早上很困嘛。', re: { face: 'smile' } },
  { who: 'ryo', face: 'smile', act: 'nod', jp: 'いいよ。じゃあ、{十時|じゅうじ}に {駅|えき}で。', ro: 'Ii yo. Jā, jūji ni eki de.', en: 'Sure. Then ten o’clock, at the station.', zh: '好啊。那就十点车站见。', re: { face: 'smile', act: 'nod' } },
];
// the third chat: hot soup, and his glasses steam up
const RAMEN_PAIR_LINES_3 = [
  { who: 'ryo', face: 'surprised', jp: 'あつっ！', ro: 'Atsu!', en: 'Ow, hot!', zh: '好烫！', re: { face: 'surprised' } },
  { who: 'saki', jp: 'だいじょうぶ？ ゆっくり {食|た}べて。', ro: 'Daijōbu? Yukkuri tabete.', en: 'Are you okay? Eat slowly.', zh: '没事吧？慢慢吃。' },
  { who: 'ryo', face: 'smile', jp: 'ラーメンは あつい ときが いちばん おいしいから。', ro: 'Rāmen wa atsui toki ga ichiban oishii kara.', en: 'Ramen tastes best when it’s hot, you know.', zh: '拉面要趁热吃才最好吃嘛。' },
  { who: 'saki', face: 'surprised', jp: 'あ、りょうくん、メガネが {白|しろ}い！', ro: 'A, Ryō-kun, megane ga shiroi!', en: 'Oh, Ryō, your glasses are all white!', zh: '啊，阿亮，你的眼镜都白了！' },
  { who: 'ryo', face: 'surprised', jp: 'え？ ほんとだ。なにも {見|み}えない！', ro: 'E? Honto da. Nani mo mienai!', en: 'Huh? You’re right. I can’t see a thing!', zh: '诶？真的。什么都看不见！', re: { face: 'smile' } },
  { who: 'saki', face: 'smile', act: 'offer', jp: 'ふふ。はい、ティッシュ。', ro: 'Fufu. Hai, tisshu.', en: 'Hehe. Here, a tissue.', zh: '呵呵。给，纸巾。' },
  { who: 'ryo', face: 'smile', act: 'nod', jp: 'ありがとう。', ro: 'Arigatō.', en: 'Thanks.', zh: '谢谢。' },
  { who: 'saki', face: 'smile', jp: 'ここ、また {来|こ}ようね。', ro: 'Koko, mata koyō ne.', en: 'Let’s come here again.', zh: '下次再来这里吧。', re: { act: 'nod' } },
  { who: 'ryo', face: 'smile', jp: 'うん。{今度|こんど}は ぎょうざも {食|た}べよう。', ro: 'Un. Kondo wa gyōza mo tabeyō.', en: 'Yeah. Next time let’s have gyōza too.', zh: '嗯。下次也吃饺子吧。', re: { face: 'smile', act: 'nod' } },
];
// one after the other, with a quiet pause over their bowls between them
const RAMEN_PAIR_CHATS = [RAMEN_PAIR_LINES, RAMEN_PAIR_LINES_2, RAMEN_PAIR_LINES_3];
for (const T of CAFE_PAIR_TALKS) for (const C of RAMEN_PAIR_CHATS) T.lines.push(...C.filter(l => l.who === T.who));   // so the voice harvest (3699) has them too
const RAMEN_PAIR = { saki: makePerson3d(CAFE_PAIR_LOOK.saki), ryo: makePerson3d(CAFE_PAIR_LOOK.ryo) };
for (const P of Object.values(RAMEN_PAIR)) { scene.add(P.root); P.root.visible = false; P.sit = true; }
{
  const S = { placed: false, on: false, c: 0, i: 0, prev: null, eater: null, eatIn: 0, sinceBite: { saki: 0, ryo: 0 }, wait: 2, away: 99, line: null, seats: [], heads: {}, rigs: {}, biteIn: { saki: 1.5, ryo: 4 } };
  const other = who => who === 'saki' ? 'ryo' : 'saki';
  if (params.has('debug')) window.ramenPair = { S, P: RAMEN_PAIR, bite: ramenBite };   // ?debug: ramenPair.bite(ramenPair.S.rigs.ryo)
  people3dStage.push(dt => {
    if (!S.placed) {
      const T = RAMEN.pairTable; if (!T) return;   // once the shop is built (176)
      S.bowls = new THREE.Group(); S.bowls.visible = false; scene.add(S.bowls);
      // she sits on the stool on the door side, he on the far side, facing each other across the table
      for (const [who, sx, kind] of [['saki', -1, 'miso'], ['ryo', 1, 'shoyu']]) {
        const P = RAMEN_PAIR[who], ax = T.x + sx * .6, face = Math.atan2(-sx, 0);
        P.root.position.set(ax + Math.sin(face) * .04, T.seat + .02 - .82, T.z); P.root.rotation.y = face;   // hips on the stool
        const bowl = ramenBowl(S.bowls, T.x + sx * .2, T.y, T.z, kind, false);
        if (who === 'ryo') bowl.scale.setScalar(1.15);   // 大盛り
        S.rigs[who] = ramenEatRig(P, bowl);
        const k = seats.findIndex(s => Math.hypot(s.x - ax, s.z - T.z) < .2); if (k >= 0) S.seats.push(seats[k]);
        S.heads[who] = new THREE.Vector3(ax, 1.3, T.z);
      }
      S.bowls.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; dynamic.add(o); } });
      S.T = T; S.placed = true;
    }
    // here only at night (and not while you are sitting on one of their stools)
    const here = current === 'yoru' && !(seated && S.seats.includes(seated.seat));
    if (here !== S.on) {
      S.on = here;
      for (const P of Object.values(RAMEN_PAIR)) P.root.visible = here;
      S.bowls.visible = here;
      for (const s of S.seats) { const k = seats.indexOf(s); if (here && k >= 0) seats.splice(k, 1); else if (!here && k < 0) seats.push(s); }
      if (!here) { if (S.line) cafePairHide(); S.line = null; S.i = 0; S.wait = 2; }
    }
    if (!here) return;
    // you hear them anywhere in the shop, louder the closer you are (cafePairLevel), with the caption
    const dist = Math.hypot(player.pos.x - S.T.x, player.pos.z - S.T.z), near = inRamen(player.pos.x, player.pos.z), close = near;   // caption anywhere in the shop
    // step away mid-line and it stops; they pick that line up again after
    if (!near && S.line && cafePairShowing()) {
      if (cafePairSpeaking() && cafePairReq === voiceReq) stopVoice();   // (only their own voice, not the cook's goodbye)
      cafePairHide(); if (S.prev) [S.c, S.i] = S.prev; S.wait = 1; S.eater = null;
    }
    // the cook (36985) waits until their line is said, then talks: their caption, already spoken, makes room for his
    // (same spot on screen). Nothing is rewound, and they don't go on until he's done (ramenCapT, below).
    if (near && ramenCapT > 0 && S.line && cafePairShowing() && !cafePairSpeaking()) cafePairHide();
    if (!near) { if ((S.away += dt) > 20) { S.i = 0; S.wait = 1.5; } }   // (away a while: the chat they were on, from its start)
    else S.away = 0;
    // the listener eats while the other one talks: the bite starts just after the line does and is swallowed about when it
    // ends, then they answer
    if (S.eater && (S.eatIn -= dt) <= 0) { if (near) ramenBite(S.rigs[S.eater]); S.eater = null; }
    // the next line when the last one is done (a speaker swallows their bite first)
    // (the reply comes as soon as the voice ends: the old caption stays up until the new one replaces it)
    if (near && !talking && ramenCapT <= 0 && !cookSpeaking() && !cookQueue.length && !cafePairSpeaking() && !ramenBiting(S.rigs[RAMEN_PAIR_CHATS[S.c][S.i].who]) && (S.wait -= dt) <= 0) {
      const C = RAMEN_PAIR_CHATS[S.c], l = C[S.i];
      S.prev = [S.c, S.i];
      S.line = l; cafePairSay(l);
      const P = RAMEN_PAIR[l.who], L = RAMEN_PAIR[other(l.who)];
      P.face = l.face || ''; if (l.act) setTimeout(() => P.act(l.act), 400);
      L.face = (l.re && l.re.face) || '';
      if (l.re && l.re.act) setTimeout(() => L.act(l.re.act), 900 + Math.random() * 500);
      S.i++;
      if (S.i >= C.length) { S.i = 0; S.c = (S.c + 1) % RAMEN_PAIR_CHATS.length; }   // that chat is over: on to the next one
      S.wait = S.i === 0 ? 9 : .15 + Math.random() * .3;   // between chats, a quiet pause over their bowls
      // does the listener eat during this line? Often, and each of them at least every third time they listen
      const lis = other(l.who);
      if (++S.sinceBite[lis] >= 3 || Math.random() < .45) { S.sinceBite[lis] = 0; S.eater = lis; S.eatIn = .25 + Math.random() * .35; }
    }
    if (S.line && !cafePairShowing()) { S.line = null; for (const P of Object.values(RAMEN_PAIR)) P.face = ''; }
    const who = S.line && S.line.who;
    for (const w of ['saki', 'ryo']) {
      const P = RAMEN_PAIR[w], R = S.rigs[w];
      P.speaking = who === w && cafePairSpeaking();
      // a bite now and then, never in the middle of their own line
      // close by, a bite only fits while the other one still has a long way to go in their line (or in the pause after the
      // last line), so the reply is never held up by a mouthful
      const room = !near || (who ? who !== w && cafePairSayT > RAMEN_EAT.LEN + .3 : S.i === 0 && S.wait > RAMEN_EAT.LEN);
      if (room && !ramenBiting(R) && (S.biteIn[w] -= dt) <= 0) { ramenBite(R); S.biteIn[w] = 3.5 + Math.random() * 4.5; }
      P.update(dt, ramenBiting(R) ? null : S.heads[other(w)]);   // they look at each other (or down at the bowl, eating)
      ramenEatPose(R, dt);
    }
    cafePairBubble(dt, close); cafePairLevel(dist);
  });
}
