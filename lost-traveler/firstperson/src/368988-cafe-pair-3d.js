// ---------------------------------------------------------------- さき and りょう in 3D, chatting over coffee (their lines: 368987)
// Only at noon (昼): the two friends sit in the armchairs of the café's window nook (160-cafe.js), a cup of coffee in hand,
// turned a little toward each other. When you are in the café they talk (louder the closer you are, the caption within about 3.5 m): one line at a time, the speaker's mouth
// moves and the other one listens, nods, smiles. If you walk away they pause; come back after a while and they start over.
// Their armchairs are taken while they are there (you can't sit on them); at other times of day the nook is free again.
const CAFE_PAIR_LOOK = {   // (also their night selves at the ramen shop, 368989)
  saki: { skin: '#F1CFB2', hair: '#3A2A22', hairStyle: 'bob', lashes: true, lips: '#C9776E', shirt: '#E9D6B8', pants: '#5A6B4E', shoes: '#4A3A30', scale: .96 },
  ryo: { skin: '#E4BC98', hair: '#1F1A17', shirt: '#8A9A74', pants: '#3E4656', shoes: '#2E2A26', glasses: true, scale: 1.02 },
};
const CAFE_PAIR = { saki: makePerson3d(CAFE_PAIR_LOOK.saki), ryo: makePerson3d(CAFE_PAIR_LOOK.ryo) };
for (const P of Object.values(CAFE_PAIR)) { scene.add(P.root); P.root.visible = false; P.sit = true; }
{
  const S = { placed: false, on: false, i: 0, wait: 2, away: 99, line: null, seats: [], heads: {}, sipIn: { saki: 3, ryo: 6 }, sipper: null, sipAt: 0, sinceSip: { saki: 0, ryo: 0 } };
  const rigs = { saki: cafeSipRig(CAFE_PAIR.saki), ryo: cafeSipRig(CAFE_PAIR.ryo) };   // cup and saucer, and the sip (3689875)
  if (params.has('debug')) window.cafePairSip = { rigs, sip: cafeSip, keys: CAFE_SIP_KEYS };   // ?debug: cafePairSip.sip(cafePairSip.rigs.saki)
  const other = who => who === 'saki' ? 'ryo' : 'saki';
  const atLips = R => cafeSipping(R) && R.t < 3;   // the cup is still up at the mouth (3689875: tipped back from it at 2.95 s)
  people3dStage.push(dt => {
    if (!S.placed) {
      if (!cafeDoor.reg) return;
      // the nook: low table at (lx, lz - .25), armchairs .7 m either side, .25 m back (160-cafe.js)
      const lx = cafeDoor.x + 2.5, lz = cafeDoor.zb - 1.5;
      S.lx = lx; S.lz = lz;
      for (const [who, sx] of [['saki', -1], ['ryo', 1]]) {
        const P = CAFE_PAIR[who], ax = lx + sx * .7, az = lz + .25;
        const face = Math.atan2(lx - ax, lz - .05 - az);   // toward the table, turned a little more toward the friend
        P.root.position.set(ax + Math.sin(face) * .04, .70 + .02 - .82, az + Math.cos(face) * .04); P.root.rotation.y = face;   // hips on the cushion (.70)
        S[who] = { face, x: ax, z: az };
        const k = seats.findIndex(s => Math.hypot(s.x - ax, s.z - az) < .2); if (k >= 0) S.seats.push(seats[k]);
        S.heads[who] = new THREE.Vector3(ax, 1.2, az);
      }
      S.placed = true;
    }
    // here only at noon (and not while you are sitting in one of their armchairs)
    const here = current === 'hiru' && !(seated && S.seats.includes(seated.seat));
    if (here !== S.on) {
      S.on = here;
      for (const P of Object.values(CAFE_PAIR)) P.root.visible = here;
      for (const s of S.seats) { const k = seats.indexOf(s); if (here && k >= 0) seats.splice(k, 1); else if (!here && k < 0) seats.push(s); }
      if (!here) { cafePairHide(); S.line = null; S.i = 0; S.wait = 2; }
    }
    if (!here) return;
    const inCafe = player.pos.x > cafeDoor.x && player.pos.z > cafeDoor.za && player.pos.z < cafeDoor.zb;
    // you hear them from anywhere in the café, quieter the farther you are (cafePairLevel); the caption only up close
    const dist = Math.hypot(player.pos.x - S.lx, player.pos.z - S.lz), near = inCafe, close = inCafe && dist < 3.5;
    // step away mid-line and it stops (their voice and the caption); they pick that line up again when you come back
    if (!near && S.line && cafePairShowing()) {
      if (cafePairSpeaking()) stopVoice();
      cafePairHide(); S.i = (S.i + CAFE_PAIR_LINES.length - 1) % CAFE_PAIR_LINES.length; S.wait = 1; S.sipper = null;
    }
    if (!near) { if ((S.away += dt) > 20) { S.i = 0; S.wait = 1.5; } }
    else S.away = 0;
    // the listener sips their coffee while the other one talks: it starts as the line does and is set down about when it ends
    if (S.sipper && (S.sipAt -= dt) <= 0) { if (near && !atLips(rigs[other(S.sipper)])) cafeSip(rigs[S.sipper]); S.sipper = null; }   // (fine while the speaker's own cup is going down)
    // the next line when the last one is done (they hold the chat while you talk to someone or walk off)
    // (the reply comes as soon as the voice ends: the old caption stays up until the new one replaces it)
    if (near && !talking && !cafePairSpeaking() && !atLips(rigs[CAFE_PAIR_LINES[S.i].who]) && (S.wait -= dt) <= 0) {   // (a speaker swallows first; they can talk while the cup goes down)
      const l = CAFE_PAIR_LINES[S.i];
      S.line = l; cafePairSay(l);
      const P = CAFE_PAIR[l.who], L = CAFE_PAIR[other(l.who)];
      P.face = l.face || ''; if (l.act) setTimeout(() => P.act(l.act), 400);
      L.face = (l.re && l.re.face) || '';
      if (l.re && l.re.act) setTimeout(() => L.act(l.re.act), 900 + Math.random() * 500);
      S.i = (S.i + 1) % CAFE_PAIR_LINES.length;
      S.wait = S.i === 0 ? 9 : .15 + Math.random() * .3;   // after the last line, a quiet pause over their coffee before it starts again
      // does the listener sip during this line? Now and then, and each of them at least every third time they listen
      const lis = other(l.who);
      if (++S.sinceSip[lis] >= 3 || Math.random() < .45) { S.sinceSip[lis] = 0; S.sipper = lis; S.sipAt = .1 + Math.random() * .15; }
    }
    if (S.line && !cafePairShowing()) { S.line = null; for (const P of Object.values(CAFE_PAIR)) P.face = ''; }
    const who = S.line && S.line.who;
    for (const w of ['saki', 'ryo']) {
      const P = CAFE_PAIR[w], o = other(w);
      P.speaking = who === w && cafePairSpeaking();
      // a sip of coffee now and then: never in the middle of their own line, and not both at once
      // close by, a sip only fits while the other one still has a long way to go in their line (or in the pause after the last)
      const room = !near || (who ? who !== w && cafePairSayT > CAFE_SIP_LEN + .3 : S.i === 0 && S.wait > CAFE_SIP_LEN);
      if (room && !cafeSipping(rigs[w]) && !cafeSipping(rigs[o]) && (S.sipIn[w] -= dt) <= 0) { cafeSip(rigs[w]); S.sipIn[w] = 7 + Math.random() * 6; }
      P.update(dt, cafeSipping(rigs[w]) ? null : S.heads[o]);   // they look at each other (or ahead, at the cup, while drinking)
      cafeSipPose(rigs[w], dt);   // cup on the saucer in the lap, or the sip
    }
    cafePairBubble(dt, close); cafePairLevel(dist);
  });
}
