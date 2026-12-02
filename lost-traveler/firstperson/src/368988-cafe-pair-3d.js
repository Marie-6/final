// ---------------------------------------------------------------- さき and りょう in 3D, chatting over coffee (their lines: 368987)
// Only at noon (昼): the two friends sit in the armchairs of the café's window nook (160-cafe.js), a cup of coffee in hand,
// turned a little toward each other. When you are in the café and near, they talk: one line at a time, the speaker's mouth
// moves and the other one listens, nods, smiles. If you walk away they pause; come back after a while and they start over.
// Their armchairs are taken while they are there (you can't sit on them); at other times of day the nook is free again.
const CAFE_PAIR = {
  saki: makePerson3d({ skin: '#F1CFB2', hair: '#3A2A22', hairStyle: 'bob', lashes: true, lips: '#C9776E', shirt: '#E9D6B8', pants: '#5A6B4E', shoes: '#4A3A30', scale: .96 }),
  ryo: makePerson3d({ skin: '#E4BC98', hair: '#1F1A17', shirt: '#8A9A74', pants: '#3E4656', shoes: '#2E2A26', glasses: true, scale: 1.02 }),
};
const _cafePairHead = new THREE.Vector3();
for (const P of Object.values(CAFE_PAIR)) { scene.add(P.root); P.root.visible = false; P.sit = true; }
{
  const S = { placed: false, on: false, i: 0, wait: 2, away: 99, line: null, seats: [], heads: {}, sipIn: { saki: 3, ryo: 6 } };
  const white = std('#F6F3EE', { roughness: .35 }), coffee = std('#3A2116');
  for (const P of Object.values(CAFE_PAIR)) {   // a cup in the right hand (its axis along the hand's local z, see 315)
    const cup = new THREE.Group(); cup.position.set(.01, -.035, .03); cup.rotation.x = Math.PI / 2; P.hands[0].add(cup);
    mesh(new THREE.CylinderGeometry(.036, .033, .085, 16), white, 0, 0, 0, cup, false);
    mesh(new THREE.CylinderGeometry(.031, .031, .004, 16), coffee, 0, .036, 0, cup, false);
    const h = mesh(new THREE.TorusGeometry(.02, .006, 8, 12, Math.PI), white, .036, 0, 0, cup, false); h.rotation.z = -Math.PI / 2;
    cup.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });   // moves with the hand: never merged (300)
  }
  const other = who => who === 'saki' ? 'ryo' : 'saki';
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
    // you overhear them when you are inside the café and within a few metres
    const inCafe = player.pos.x > cafeDoor.x && player.pos.z > cafeDoor.za && player.pos.z < cafeDoor.zb;
    const near = inCafe && Math.hypot(player.pos.x - S.lx, player.pos.z - S.lz) < 6.5;
    if (!near) { if ((S.away += dt) > 20) { S.i = 0; S.wait = 1.5; } }
    else S.away = 0;
    // the next line when the last one is done (they hold the chat while you talk to someone or walk off)
    if (near && !talking && !cafePairShowing() && (S.wait -= dt) <= 0) {
      const l = CAFE_PAIR_LINES[S.i];
      S.line = l; cafePairSay(l);
      const P = CAFE_PAIR[l.who], L = CAFE_PAIR[other(l.who)];
      P.face = l.face || ''; if (l.act) setTimeout(() => P.act(l.act), 400);
      L.face = (l.re && l.re.face) || '';
      if (l.re && l.re.act) setTimeout(() => L.act(l.re.act), 900 + Math.random() * 500);
      S.i = (S.i + 1) % CAFE_PAIR_LINES.length;
      S.wait = S.i === 0 ? 9 : .5 + Math.random() * .6;   // after the last line, a quiet pause over their coffee before it starts again
    }
    if (S.line && !cafePairShowing()) { S.line = null; for (const P of Object.values(CAFE_PAIR)) P.face = ''; }
    const who = S.line && S.line.who;
    for (const w of ['saki', 'ryo']) {
      const P = CAFE_PAIR[w], o = other(w);
      P.speaking = who === w && cafePairSpeaking();
      // a sip of coffee now and then, never in the middle of their own line
      if (who !== w && !P.gesture && (S.sipIn[w] -= dt) <= 0) { P.act('sip'); S.sipIn[w] = 6 + Math.random() * 6; }
      P.update(dt, S.heads[o]);   // they look at each other
      // between sips the cup rests in front of the chest, forearm raised
      if (!P.gesture || P.gesture.name !== 'sip') { const hand = P.hands[0], el = hand.parent, sh = el.parent; sh.rotation.x = -.45; el.rotation.x = -1.3; hand.rotation.x = .35; }
    }
    if (who) { const h = S.heads[who]; cafePairBubble(_cafePairHead.set(h.x, h.y + .25, h.z), dt); } else cafePairBubble(S.heads.saki, dt);
  });
}
