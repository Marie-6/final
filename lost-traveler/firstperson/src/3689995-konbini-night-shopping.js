// ---------------------------------------------------------------- at night: ディエゴ and やまださん in みなとマート (what they say: 368999)
// First they chat in the aisle between the magazine rack and the shelves, facing each other. When the chat is over each
// takes a red basket on the right arm and goes from shelf to shelf, reaching for things with the free (left) hand and
// putting them in the basket. ディエゴ takes his to the register after a minute, やまださん after two (?nightShop=.2: five
// times sooner, for testing). At the register they talk with the clerk (KONBINI_NIGHT_PAY, overheard with captions and
// voices when you're inside), pay and walk out through the automatic door with a white bag: ディエゴ up the street and
// gone for the night, やまださん round to his bike (368999 konbiniNightBike), and off he rides.
// No walking through things: every walk is planned round the shop's colliders (368998 navGrid), and while walking they
// stop for each other and for you, then go round if you stay in the way.
{
  const F = .16, K = KONBINI, X = d => K.fx - d, spot = { student: [-7.15, -10.55], bikeman: [-7.95, -9.75] };
  const P = { student: STUDENT3D, bikeman: BIKER3D }, WHO = ['student', 'bikeman'], other = w => (w === 'student' ? 'bikeman' : 'student');
  const SCALE = +params.get('nightShop') || 1, SHOP_S = { student: 60, bikeman: 120 }, SPEED = { student: .75, bikeman: .62 };
  // the shop and the sidewalk in front of it, up to the curb
  const nav = navGrid({ x0: -16.3, x1: -3.75, z0: -24.3, z1: -5.7, cell: .12, r: .3 });
  // shelf stops: [depth into the shop, z, facing, height of the shelf he reaches into (above the floor)]. Each starts
  // toward his own side of the aisle (ディエゴ toward the counter, やまださん toward the window end), so they don't cross
  const stops = w => w === 'student' ? [
    [5.5, K.dz + 3.0, Math.PI, 1.0],          // snacks
    [8.4, K.dz + 3.3, -Math.PI / 2, 1.2, 1],  // a can of coffee from the drinks fridges (1: behind a glass door)
    [4.0, K.zb - 1.5, 0, .95],                // onigiri in the open chilled case
    [6.0, K.dz + 6.25, Math.PI, 1.1],         // bread
  ] : [
    [.95, K.dz + 6.6, Math.PI / 2, .8],       // a magazine from the rack
    [4.6, K.dz + 4.2, 0, 1.0],                // cup noodles
    [8.4, K.dz + .6, -Math.PI / 2, 1.25, 1],  // a beer from the fridges
    [5.2, K.dz - .3, Math.PI, .7],            // everyday goods
  ];
  const regSpot = () => [X(3.6), K.za + 3.3, Math.PI];   // in front of the clerk's register, facing him
  const heads = {}, mid = new THREE.Vector3();
  for (const w of WHO) heads[w] = new THREE.Vector3(spot[w][0], F + 1.5, spot[w][1]);
  mid.set((spot.student[0] + spot.bikeman[0]) / 2, 0, (spot.student[1] + spot.bikeman[1]) / 2);
  const red = std('#D8382E', { roughness: .5 }), keep = g => g.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });
  // やまださん's basket at his feet while they chat, with a can of beer and a bottle of tea in it
  const kago = new THREE.Group(); scene.add(kago); kago.visible = false;
  kago.position.set(spot.bikeman[0] - .3, F, spot.bikeman[1] + .3); kago.rotation.y = .5;
  box(.42, .02, .3, red, 0, .01, 0, kago, false);
  for (const s of [-1, 1]) { box(.42, .22, .015, red, 0, .11, s * .15, kago, false); box(.015, .22, .3, red, s * .21, .11, 0, kago, false); }
  cyl(.033, .033, .12, std('#D9B44A', { roughness: .3, metalness: .6 }), -.08, .08, .02, 12, kago, false);
  cyl(.035, .035, .2, std('#7FA86A', { roughness: .2 }), .08, .12, -.03, 12, kago, false);
  keep(kago);
  // the basket on the right arm (like the おばあさん's, 368965); what he picks up goes in it, one thing per shelf
  const basketOn = w => {
    const b = new THREE.Group(); P[w].hands[0].add(b); b.position.set(-.06, -.17, 0); b.visible = false;
    const W = .22, H = .15, L = .32;
    box(W, .015, L, red, 0, -H, 0, b, false);
    for (const s of [-1, 1]) { box(.012, H, L, red, s * W / 2, -H / 2, 0, b, false); box(W, H, .012, red, 0, -H / 2, s * L / 2, b, false); }
    for (const z of [-.05, .05]) box(.012, .02, .012, std('#B02A22'), 0, 0, z, b, false);
    const goods = [];   // [in the basket, the same thing in his left hand on the way there]
    const put = (geo, mat, x, y, z) => {
      const m = mesh(geo, mat, x, y, z, b, false); m.visible = false;
      const h = mesh(geo, mat, 0, -.06, .03, P[w].hands[1], false); h.visible = false;
      goods.push([m, h]);
    };
    if (w === 'student') {
      put(new THREE.BoxGeometry(.12, .04, .1), std('#E39B2F', { roughness: .5 }), -.03, -.12, .06);        // a bag of chips
      put(new THREE.CylinderGeometry(.03, .03, .1, 10), std('#3A2A22', { roughness: .35, metalness: .5 }), .05, -.1, -.06);   // coffee
      put(new THREE.BoxGeometry(.08, .03, .07), std('#F4F2EA', { roughness: .8 }), -.05, -.12, -.08);      // onigiri (in their film)
      put(new THREE.BoxGeometry(.1, .05, .08), std('#E8C27A', { roughness: .7 }), .05, -.11, .09);         // a bread roll
    } else {
      put(new THREE.BoxGeometry(.11, .015, .15), std('#C95B4A', { roughness: .6 }), .05, -.13, .09);       // a magazine
      put(new THREE.CylinderGeometry(.055, .045, .07, 12), std('#E8E4DA', { roughness: .5 }), -.05, -.11, -.08);   // cup noodles
      put(new THREE.CylinderGeometry(.033, .033, .12, 10), std('#D9B44A', { roughness: .3, metalness: .6 }), .05, -.09, -.07);   // a beer
      put(new THREE.BoxGeometry(.12, .05, .09), std('#7FB3D6', { roughness: .6 }), -.03, -.12, .07);       // tissues
    }
    keep(b); for (const [, h] of goods) keep(h);
    return { b, goods };
  };
  // the white plastic bag they walk out with, in the right hand (where the basket was)
  const bagOn = w => {
    const g = new THREE.Group(); P[w].hands[0].add(g); g.position.set(0, -.18, 0); g.visible = false;
    const white = std('#F7F7F4', { roughness: .7, transparent: true, opacity: .93 });
    box(.24, .2, .12, white, 0, -.06, 0, g, false);
    for (const s of [-1, 1]) box(.02, .1, .02, white, s * .05, .07, 0, g, false);   // the handles
    keep(g); return g;
  };
  const gear = { student: { ...basketOn('student'), bag: bagOn('student') }, bikeman: { ...basketOn('bikeman'), bag: bagOn('bikeman') } };
  let R = { student: { mode: 'chat' }, bikeman: { mode: 'chat' } };
  const pos = w => [P[w].root.position.x, P[w].root.position.z];
  const arrived = w => { const Q = P[w]; return !R[w].held && (!Q.target || (!Q.path.length && Math.hypot(Q.target.x - Q.root.position.x, Q.target.y - Q.root.position.z) < .03)); };
  // walk to (x, z) round everything (and round `avoid`), turning to `face` there; then = more points to walk after it (outside)
  const walkTo = (w, x, z, face, avoid = [], then = []) => {
    const S = R[w], pts = nav.path(pos(w), [x, z], avoid);
    if (!pts) return false;
    S.goal = [x, z, face, then]; S.held = null;
    const all = [...pts, ...then], last = all[all.length - 1];
    P[w].goTo(last[0], last[1], then.length ? null : face, all.slice(0, -1));
    return true;
  };
  // a fridge: stand square in front of the nearest glass door (it's hinged on its -z edge and swings out beside you, 179)
  const goStop = w => {
    const s = stops(w)[R[w].i], S = R[w];
    S.door = s[4] ? K.fridge.reduce((a, d) => Math.abs(d.z - s[1]) < Math.abs(a.z - s[1]) ? d : a) : null;
    const [x, z] = S.door ? nav.snap(S.door.x + .25, S.door.z) : nav.snap(X(s[0]), s[1]);
    walkTo(w, x, z, s[2]); S.phase = 'walk';
  };
  const doorShut = S => { if (S.door) { S.door.target = 0; S.door.hold = false; } };
  const startShop = w => {
    Object.assign(R[w], { mode: 'shop', t: 0, i: 0, phase: 'walk', reach: -1, blockT: 0 });
    P[w].speed = SPEED[w]; P[w].face = '';
    gear[w].b.visible = true; for (const g of gear[w].goods) g[0].visible = g[1].visible = false;
    if (w === 'bikeman') kago.visible = false;   // he picks his basket up off the floor
    goStop(w);
  };
  // out through the door: ディエゴ onto the sidewalk and up the street along the おばあさん's clear line (36896 makeRoute),
  // やまださん round to the far side of his bike, where he stands to walk it (36899 PUSH_ROOT)
  let west = null;
  const goOut = w => {
    R[w].mode = 'out'; P[w].speed = .8;
    const B = KNIGHT.park;
    if (w === 'bikeman') { walkTo(w, B.x - .36, B.z + .12, Math.PI, [-.6, 0, .6].map(d => ({ x: B.x, z: B.z + d, r: .3 }))); return; }   // not through the bike itself
    west = west || WALKER3D.makeRoute(-1);
    const on = west.filter(p => p[1] > -6.5);   // from the end of the konbini's front, up the street
    const [ex, ez] = nav.snap(-4.9, -7.0);
    if (!walkTo(w, ex, ez, null, [], on)) P[w].goTo(on[on.length - 1][0], on[on.length - 1][1], null, [[X(1.4), K.dz], [X(-1), K.dz], ...on.slice(0, -1)]);
  };
  const doorNear = () => WHO.some(w => R[w].mode === 'out' && Math.abs(P[w].root.position.x - K.fx) < 2.2 && Math.abs(P[w].root.position.z - K.dz) < 1.6);

  // ---- not walking into anyone: someone (the other one, or you) close in front → stop; still there after a moment → go round
  const _v = new THREE.Vector3();
  const giveWay = (w, dt) => {
    const Q = P[w], S = R[w];
    const tgt = S.held ? S.held.target : Q.target;
    if (!tgt || (!S.held && arrived(w))) return;
    const [px, pz] = pos(w), dx = tgt.x - px, dz = tgt.y - pz, d = Math.hypot(dx, dz) || 1;
    const obs = [];
    const o = other(w); if (R[o].mode !== 'gone' && P[o].root.visible) obs.push(pos(o));
    if (player.fy < 1) obs.push([player.pos.x, player.pos.z]);
    let block = null;
    for (const [ox, oz] of obs) { const vx = ox - px, vz = oz - pz, r = Math.hypot(vx, vz); if (r < .85 && (vx * dx + vz * dz) / (r * d) > .25) block = [ox, oz]; }
    if (block && !S.held) { S.held = { target: Q.target.clone(), path: Q.path.slice(), face: Q.faceAngle }; Q.target = null; Q.path = []; S.blockT = 0; }   // stop where he is
    if (!block && S.held) { Q.target = S.held.target; Q.path = S.held.path; Q.faceAngle = S.held.face; S.held = null; return; }   // the way is clear: on he goes
    if (!block) return;
    // when the two of them meet, やまださん gives way first (and goes round sooner); for you they wait a little longer
    const mine = block[0] === player.pos.x && block[1] === player.pos.z ? 1.6 : w === 'bikeman' ? .5 : 1.4;
    if ((S.blockT += dt) > mine && S.goal) {
      S.blockT = 0;
      const [gx, gz, face, then] = S.goal, held = S.held;
      if (!walkTo(w, gx, gz, face, [{ x: block[0], z: block[1], r: .75 }], then)) S.held = held;   // no way round: keep waiting
    }
  };

  // ---- reaching into a shelf with the free left hand (the basket stays on the right arm): the hand goes from where it
  // hangs to the shelf in front of him, picks the thing up and brings it back down to the basket (two-bone IK: 3689875)
  const REACH_LEN = 1.7, _a = new THREE.Vector3(), _b = new THREE.Vector3(), _t = new THREE.Vector3(), _q = new THREE.Quaternion();
  const reachPose = (w, dt) => {
    const S = R[w]; if (S.reach < 0) return;
    const Q = P[w], A = Q.rig.arms[1], up = Q.rig.upper, G = gear[w].goods[S.i];
    S.reach += dt; const k = Math.min(1, S.reach / REACH_LEN);
    Q.root.updateMatrixWorld(true);
    if (!S.rest) { A.hand.getWorldPosition(_a); S.rest = up.worldToLocal(_a).clone(); }   // where the hand hangs now
    const s = stops(w)[S.i], f = Q.root.rotation.y;
    _b.set(Q.root.position.x + Math.sin(f) * .42 + Math.cos(f) * .08, F + s[3], Q.root.position.z + Math.cos(f) * .42 - Math.sin(f) * .08);   // the shelf, in front and a little to his left
    up.worldToLocal(_b);
    const e = k < .4 ? (k / .4) : k < .55 ? 1 : 1 - (k - .55) / .45, env = e * e * (3 - 2 * e);
    _t.lerpVectors(S.rest, _b, env);
    CAFE_SIP.reach(A, _t, _q.identity());
    if (G) { G[1].visible = k > .4 && k < .9; if (k >= .9) G[0].visible = true; }   // in his hand from the shelf, then into the basket
    if (k >= 1) { S.reach = -1; S.rest = null; doorShut(S); }   // and the fridge door swings shut
  };

  // ---- the register: their lines with the clerk, one after the other (each when the last one's voice is done)
  const payTick = (w, dt) => {
    const Q = P[w], S = R[w], G = gear[w], clerk = people3d.tenin, lines = KONBINI_NIGHT_PAY[w];
    if (S.wait > 0) { S.wait -= dt; return; }
    if (talking || cafePairSpeaking() || cookSpeaking()) return;   // (or the clerk's own いらっしゃいませ, 36985 cookSay)
    if (S.j < lines.length) {
      const l = lines[S.j++], inside = inKonbini(player.pos.x, player.pos.z);
      KNIGHT.payLine = l;
      if (inside) { ramenCapT = 0; cafePairSay(l); S.wait = .25; }            // overheard: the caption and the voice (the next line when it's done)
      else S.wait = 1.2 + voiceClean(l.jp).length * .12;       // you're outside: it goes on without you
      if (l.who !== 'tenin') { Q.face = l.face || ''; if (l.act) setTimeout(() => Q.act(l.act), 300); }
      if (l.clerk && clerk) setTimeout(() => clerk.act(l.clerk), 300);
      if (l.do === 'basket') { Q.act('offer'); setTimeout(() => { G.b.visible = false; }, 900); }   // the basket onto the counter
      if (l.do === 'pay') setTimeout(() => Q.act('offer'), 500);   // the card / the 千円 note
      if (l.do === 'press') setTimeout(() => Q.act('point'), 500);   // the age button on the screen
      if (l.do === 'bag') setTimeout(() => { G.bag.visible = true; }, 1200);
      return;
    }
    if ((S.leave = (S.leave || 0) + dt) > 1.2) { KNIGHT.payLine = null; KNIGHT.atReg = null; KNIGHT.paying = null; Q.face = ''; G.bag.visible = true; goOut(w); }
  };

  const shop = (w, dt) => {
    const Q = P[w], S = R[w], G = gear[w];
    Q.root.position.y = inKonbini(Q.root.position.x, Q.root.position.z) ? F : .15;
    if (S.mode === 'shop') {
      S.t += dt;
      if (S.phase === 'walk' && arrived(w)) { S.phase = 'browse'; S.dwell = 9 + Math.random() * 8; S.pick = 1.5 + Math.random() * 2; }
      else if (S.phase === 'browse') {
        const want = S.reach < 0 && G.goods[S.i] && !G.goods[S.i][0].visible;
        if (S.door && want && S.pick < .8) { S.door.hold = true; S.door.target = 1; }   // opens the glass door first (it stays open while he reaches: 179)
        if ((S.pick -= dt) <= 0 && want) { S.pick = 99; S.reach = 0; S.rest = null; }
        if ((S.dwell -= dt) <= 0 && S.reach < 0) {
          if (S.t >= SHOP_S[w] * SCALE && !KNIGHT.atReg) {   // his time's up and the register is free
            S.phase = 'toReg'; KNIGHT.atReg = w; const [x, z, f] = regSpot(); walkTo(w, x, z, f);
          } else if (S.t >= SHOP_S[w] * SCALE) S.dwell = 3;   // someone's paying: a little longer at this shelf
          else { S.i = (S.i + 1) % stops(w).length; goStop(w); }
        }
      } else if (S.phase === 'toReg' && arrived(w)) { S.phase = 'pay'; S.j = 0; S.wait = .4; S.leave = 0; KNIGHT.paying = Q; }   // the clerk is his now (36987: you can't talk to him meanwhile)
      else if (S.phase === 'pay') payTick(w, dt);
    } else if (S.mode === 'out' && arrived(w)) {
      S.mode = 'gone'; G.bag.visible = false; Q.target = null; Q.path = [];
      if (w === 'student') Q.root.visible = false;   // off up the street, home for the night
      else KNIGHT.gone = true;   // the bag into the bike's basket; his step (36899) takes him from here
    }
  };

  const C = KNIGHT.S, LAST = KONBINI_NIGHT_LINES[KONBINI_NIGHT_LINES.length - 1];
  people3dStage.push(dt => {
    const here = konbiniNightOn();
    if (here !== KNIGHT.on) {
      KNIGHT.on = here; kago.visible = here;
      const S = STUDENT3D;
      for (const w of WHO) if (R[w].door) doorShut(R[w]);   // (a fridge door he was holding open)
      R = { student: { mode: 'chat' }, bikeman: { mode: 'chat' } };
      for (const w of WHO) {
        P[w].target = null; P[w].path = []; P[w].face = ''; P[w].speaking = false;
        gear[w].b.visible = gear[w].bag.visible = false; for (const g of gear[w].goods) g[0].visible = g[1].visible = false;
      }
      if (K.guestNear === doorNear) K.guestNear = null;
      cafePairHide(); C.line = null; C.i = 0; C.wait = 1.5; KNIGHT.payLine = KNIGHT.atReg = KNIGHT.paying = null;
      if (here) {   // ディエゴ stands up from his desk and comes here (he keeps his seat to go back to in the morning)
        KNIGHT.home = { pos: S.root.position.clone(), ry: S.root.rotation.y };
        S.sit = false; S.root.visible = true;
      } else {
        KNIGHT.gone = false;
        if (KNIGHT.home) { S.sit = true; S.root.visible = true; S.root.position.copy(KNIGHT.home.pos); S.root.rotation.y = KNIGHT.home.ry; }
      }
    }
    if (!here) return;
    const near = inKonbini(player.pos.x, player.pos.z);
    let ear = mid;   // where the talking is: the chat spot, or the register
    if (R.student.mode === 'chat') {
      for (const w of WHO) {
        const [x, z] = spot[w], o = spot[other(w)];
        P[w].root.position.set(x, F, z); P[w].root.rotation.set(0, Math.atan2(o[0] - x, o[1] - z), 0);
      }
      // step out mid-line and it stops; they pick that line up again when you come back (after a long while away, from the top)
      if (!near && C.line && cafePairShowing()) {
        if (cafePairSpeaking()) stopVoice();
        cafePairHide(); C.i = Math.max(0, C.i - 1); C.wait = 1;
      }
      if (!near) { if ((C.away += dt) > 20) { C.i = 0; C.wait = 1.5; } } else C.away = 0;
      if (near && !talking && !cafePairSpeaking() && !cookSpeaking() && C.i < KONBINI_NIGHT_LINES.length && (C.wait -= dt) <= 0) {
        const l = KONBINI_NIGHT_LINES[C.i], S = P[l.who], L = P[other(l.who)];
        C.line = l; ramenCapT = 0; cafePairSay(l);   // the clerk's caption (same spot) gives way
        S.face = l.face || ''; if (l.act) setTimeout(() => S.act(l.act), 400);
        L.face = (l.re && l.re.face) || '';
        if (l.re && l.re.act) setTimeout(() => L.act(l.re.act), 900 + Math.random() * 500);
        C.i++; C.wait = .15 + Math.random() * .3;
      }
      if (C.line && !cafePairShowing()) {
        const done = C.line === LAST; C.line = null; P.student.face = P.bikeman.face = '';
        if (done) { startShop('student'); setTimeout(() => { if (R.bikeman.mode === 'chat' && konbiniNightOn()) startShop('bikeman'); }, 1500); }   // the chat is over: off to the shelves
      }
    } else {
      for (const w of WHO) if (R[w].mode !== 'chat') { giveWay(w, dt); shop(w, dt); }
      K.guestNear = WHO.some(w => R[w].mode === 'out') ? doorNear : K.guestNear === doorNear ? null : K.guestNear;
      if (KNIGHT.atReg) { const [x, z] = regSpot(); ear = _v.set(x, 0, z); }
    }
    const who = KNIGHT.payLine ? KNIGHT.payLine.who : C.line && C.line.who;
    for (const w of WHO) {
      if (R[w].mode === 'gone') continue;   // ディエゴ's gone home; やまださん's on his bike (36899 runs him)
      const Q = P[w], S = R[w];
      Q.speaking = who === w && cafePairSpeaking();
      const youNear = Math.hypot(player.pos.x - Q.root.position.x, player.pos.z - Q.root.position.z) < 2.2;
      const look = S.mode === 'chat' ? heads[other(w)] : S.phase === 'pay' ? people3d.tenin && people3d.tenin.root.position.clone().setY(F + 1.5) : youNear ? camera.position : null;
      Q.update(dt, look);   // they look at each other; at the register at the clerk; shopping, at you if you come close
      if (S.mode === 'shop') reachPose(w, dt);   // after the stock pose: the left hand into the shelf
    }
    const dist = Math.hypot(player.pos.x - ear.x, player.pos.z - ear.z);
    // the shop is small and quiet at night: anywhere inside you hear them clearly (at least ~70%) and read the caption
    // only while you're in here: the caption box is shared with さき and りょう at the ramen shop (368989), also at night,
    // and ticking it from out there too would hide their caption and run its timer twice as fast
    if (near) { cafePairBubble(dt, true); cafePairLevel(Math.min(dist, 2.5)); }
  });
}
