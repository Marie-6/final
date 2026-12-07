// ---------------------------------------------------------------- the bike man (自転車のおじさん): rides along the street, or pushes his bike
// A grey-haired man on a ママチャリ (a city bike with a wire basket in front: a shopping bag with a leek sticking out).
// He rides along the left edge of the road (Japan keeps left), pedalling; swerves round the parked cars; stops before the
// 踏切; rings his bell (チリンチリン) and goes round you if you stand in his way; U-turns at each end of the street.
// Now and then he brakes, gets off and walks the bike along the road edge for a while, then gets on and rides again.
// He never goes up on the sidewalk. Walk up to him and press E to talk (368985-talk-bike-man.js): he stops, puts a foot
// down (or stands by his bike) and turns to you, walking the bike round if you came up from behind. All of it is one stage function (people3dStage, 315); joints from P.rig.
const BIKER3D = makePerson3d({ skin: '#E6BE98', hair: '#9A958F', shirt: '#7D8C6A', pants: '#4A4A52', shoes: '#3A322C', glasses: true });
people3d.bikeman = BIKER3D;   // the talk (365) shows him in the world, not as a portrait
{
  const P = BIKER3D, J = P.rig;
  const rig = new THREE.Group(); scene.add(rig);          // bike + man; faces +z, ground at y = 0
  const bikeG = new THREE.Group(); rig.add(bikeG); rig.add(P.root);

  // ---------------- the bike
  const WR = .33, BB = [0, .28, .02], CR = .15;          // wheel radius, bottom bracket (crank centre), crank length
  const GRIP = s => [s * .275, .985, .23];               // handlebar grips (s = -1: his right hand, on the -x side)
  const frame = metal('#D9D2C3'), chrome = metal('#C3C7CE'), tire = std('#26262C'), dark = std('#34343A');
  const _up = new THREE.Vector3(0, 1, 0);
  const rod = (a, b, r, mat = frame, cast = true) => {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), len = d.length();
    const m = mesh(new THREE.CylinderGeometry(r, r, len, 8), mat, A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2, bikeG, cast);
    m.quaternion.setFromUnitVectors(_up, d.normalize()); return m;
  };
  const wheels = [-.5, .5].map(z => {
    const w = new THREE.Group(); w.position.set(0, WR, z); bikeG.add(w);
    mesh(new THREE.TorusGeometry(WR - .025, .028, 8, 28), tire, 0, 0, 0, w).rotation.y = Math.PI / 2;
    mesh(new THREE.TorusGeometry(WR - .055, .008, 4, 28), chrome, 0, 0, 0, w, false).rotation.y = Math.PI / 2;
    for (let i = 0; i < 8; i++) cyl(.004, .004, (WR - .055) * 2, chrome, 0, 0, 0, 3, w, false).rotation.x = i * Math.PI / 8;
    cyl(.025, .025, .1, chrome, 0, 0, 0, 8, w, false).rotation.z = Math.PI / 2;
    // the mudguard over the top half
    const fg = new THREE.Group(); fg.position.set(0, WR, z); fg.rotation.y = Math.PI / 2; bikeG.add(fg);
    mesh(new THREE.TorusGeometry(WR + .025, .02, 4, 18, Math.PI * .95), chrome, 0, 0, 0, fg, false).rotation.z = .08;
    return w;
  });
  // step-through frame, fork, stays
  const headTop = [0, .9, .36], headBot = [0, .66, .42], seatTop = [0, .74, -.19];
  rod(headTop, headBot, .026); rod(headBot, [0, .42, .22], .026); rod([0, .42, .22], BB, .026); rod(BB, seatTop, .024);
  for (const s of [-1, 1]) {
    rod([s * .05, BB[1], BB[2]], [s * .055, WR, -.5], .014);
    rod([s * .04, .7, -.18], [s * .055, WR, -.5], .013);
    rod([s * .035, .66, .42], [s * .05, WR, .5], .016);
  }
  rod(seatTop, [0, .78, -.22], .014, chrome);
  box(.15, .05, .25, std('#3A2A22', { roughness: .6 }), 0, .8, -.23, bikeG);       // saddle (top at .825)
  // swept-back handlebar, black grips, a little bell
  rod(headTop, [0, .98, .33], .018, chrome);
  for (const s of [-1, 1]) {
    rod([0, .98, .33], [s * .22, .99, .3], .013, chrome, false);
    rod([s * .22, .99, .3], [s * .24, .99, .27], .013, chrome, false);
    rod([s * .24, .99, .27], [s * .31, .98, .19], .02, dark, false);
  }
  mesh(new THREE.SphereGeometry(.025, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), chrome, .14, 1.0, .31, bikeG, false);
  // wire basket in front, with the day's shopping
  const wire = std('#ffffff', { map: canvasTex(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#DADDE2'; g.lineWidth = 3;
    for (let i = 2; i < w; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  }), transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .3 });
  const bk = new THREE.Group(); bk.position.set(0, .9, .6); bikeG.add(bk);
  box(.38, .012, .3, wire, 0, 0, 0, bk, false);
  for (const s of [-1, 1]) { box(.38, .22, .01, wire, 0, .11, s * .15, bk, false); box(.01, .22, .3, wire, s * .19, .11, 0, bk, false); }
  rod([0, .66, .44], [0, .9, .5], .01, chrome, false);
  box(.22, .2, .16, std('#F4F2EC'), -.04, .11, -.02, bk);                            // shopping bag
  const negi = new THREE.Group(); negi.position.set(.06, .1, .02); negi.rotation.set(-.3, 0, -.15); bk.add(negi);
  cyl(.02, .02, .18, std('#F2F0E6'), 0, .09, 0, 8, negi); cyl(.02, .016, .26, std('#6FA544'), 0, .31, 0, 8, negi);
  // rear rack, chain guard, chainring, lamp and reflector
  box(.14, .015, .3, chrome, 0, .72, -.46, bikeG, false);
  for (const s of [-1, 1]) rod([s * .06, .72, -.58], [s * .055, WR, -.5], .008, chrome, false);
  box(.015, .1, .6, frame, -.075, .3, -.22, bikeG, false).rotation.x = -.04;
  cyl(.09, .09, .012, dark, -.06, BB[1], BB[2], 16, bikeG, false).rotation.z = Math.PI / 2;
  const lampMat = new THREE.MeshStandardMaterial({ color: '#FFF6D8', emissive: '#FFE9A8', emissiveIntensity: .3, roughness: .3 });
  box(.07, .07, .07, std('#E8E4D8'), 0, .62, .47, bikeG, false);
  mesh(new THREE.CircleGeometry(.028, 16), lampMat, 0, .62, .506, bikeG, false);
  box(.06, .03, .012, std('#C62828', { emissive: '#7A1010' }), 0, .4, -.85, bikeG, false);
  // the crank turns; the pedals stay level
  const crank = new THREE.Group(); crank.position.set(...BB); bikeG.add(crank);
  cyl(.015, .015, .2, dark, 0, 0, 0, 6, crank, false).rotation.z = Math.PI / 2;
  box(.018, CR, .024, dark, -.085, CR / 2, 0, crank, false); box(.018, CR, .024, dark, .085, -CR / 2, 0, crank, false);
  const pedals = [[-.12, CR], [.12, -CR]].map(([x, y]) => { const p = new THREE.Group(); p.position.set(x, y, 0); crank.add(p); box(.09, .02, .06, dark, 0, 0, 0, p, false); return p; });
  bikeG.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });

  // ---------------- where he goes
  const RIDE_X = 2.5, PASS_X = 1.4, PUSH_X = 2.3;       // out from the curb (3.6) so you notice him, passing a parked car, walking the bike
  const Z_HI = 50, Z_LO = -224;                          // U-turn points (a parked car sits at z = 58)
  const PARKED = [[2.95, 58], [-2.95, -60], [2.95, -106], [-2.95, -162]];   // parked cars at the road edge (260)
  const XING = -132;                                     // the 踏切: he stops before it, whichever way he goes
  const RIDE_ROOT = [0, .06, -.22], PUSH_ROOT = [.36, 0, -.12];   // where the man stands in the rig: on the saddle / beside the bike
  const S = {
    mode: 'ride', x: -RIDE_X, z: 30, dir: -1, v: 3.5, yaw: Math.PI, w: 1, t: 0, dist: 45,
    blockT: 0, freeT: 0, plan: null, asked: false, around: null, nextAsk: 0, faceT: 0,
    spin: 0, crankA: 0, walkPh: 0, foot: 0, bellCd: 0, stopped: null, phi: 0, zc: 0, r: RIDE_X, tilt: 0,
  };
  if (params.has('debug')) window.BIKER = S;
  roadUsers.push({ get x() { return S.x; }, get z() { return S.z; }, r: .6 });   // so the cars (312) go round him
  const clamp1 = v => Math.max(-1, Math.min(1, v));
  const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const turnTo = (cur, want, k) => cur + Math.atan2(Math.sin(want - cur), Math.cos(want - cur)) * k;
  const carBeside = (z, ahead, behind) => PARKED.some(([cx, cz]) => Math.sign(cx) === S.dir && (cz - z) * S.dir < ahead && (cz - z) * S.dir > -behind);
  const remaining = () => S.dir > 0 ? Z_HI - S.z : S.z - Z_LO;
  const chirin = () => {
    const d = Math.hypot(camera.position.x - S.x, camera.position.z - S.z), vol = .09 * Math.max(0, 1 - d / 25);
    if (vol > .005) { sfxBell(2350, 0, vol, .7); sfxBell(2350, .17, vol, .9); }
  };

  // two-bone IK in the y–z plane: angle that points the limb at (vy, vz), how far the first bone swings off it, and the bend
  const ik = (vy, vz, L1, L2) => {
    const d = Math.min(L1 + L2 - .002, Math.max(.05, Math.hypot(vy, vz)));
    return [Math.atan2(-vz, -vy), Math.acos(clamp1((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))), Math.PI - Math.acos(clamp1((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)))];
  };
  // an arm (in the leaning upper body) reaching for a point given in the man's root frame
  const reach = (A, T, lean, upY) => {
    const sy = upY + .43 * Math.cos(lean), sz = .43 * Math.sin(lean);
    const vx = T[0] - A.s * .19, vy0 = T[1] - sy, vz0 = T[2] - sz, len = Math.hypot(vx, vy0, vz0);
    const vy = vy0 * Math.cos(lean) + vz0 * Math.sin(lean), vz = -vy0 * Math.sin(lean) + vz0 * Math.cos(lean);
    const [a, b, bend] = ik(vy, vz, .25, .24);
    return [a + b, Math.asin(clamp1(vx / len)), -bend];   // shoulder x, shoulder z, elbow x
  };
  const mix = (a, b, k) => a + (b - a) * k;

  // talk: a spot that follows him (110 actions read x, z live); only while he's riding or walking, not mid-turn or mid-mount
  const talkSpot = { x: 0, z: 0, reach: 3.2, word: () => 'hanasu', act: () => startTalk(BIKE_TALK), y: 0,
    when: () => !talking && ['ride', 'wait', 'brake', 'push'].includes(S.mode) };
  actions.push(talkSpot);
  let talkOn = false, lineSeen = null, actIn = 0, actName = null, viewMove = null;

  const _head = new THREE.Vector3();
  const step = dt0 => {
    const dt = Math.min(dt0, .05);
    if (konbiniNightBike(S, rig, lampMat)) return;   // at night: bike parked outside みなとマート, he's inside with ディエゴ (368999)
    const px = S.x, pz = S.z;
    let wantV = 0, lane = S.x, latK = .35, blocked = false;
    S.bellCd -= dt;
    const ahead = (player.pos.z - S.z) * S.dir, lat = Math.abs(player.pos.x - S.x);

    switch (S.mode) {
      case 'ride': {
        wantV = 4.2; S.dist -= S.v * dt;
        lane = carBeside(S.z, 8, 3.2) ? S.dir * PASS_X : S.dir * RIDE_X;
        if (lane === S.dir * PASS_X && Math.abs(S.x) > PASS_X + .3 && trafficNear(S.x, S.z, 14, 3)) { lane = S.x; wantV = 0; }   // a car (312) close by: wait before swerving out round the parked car
        // you're close ahead (on the road or the sidewalk edge): he slows down, so you can say hello
        if (lat < 3.2 && ahead > -1 && ahead < 8) wantV = Math.min(wantV, 1.6);
        // someone in the way: ring the bell and go round on the road side, or stop if there's no room
        // someone in the way: ring the bell, roll up and wait (after a while he asks, or goes round: see below)
        if (lat < 1.1 && ahead > 0 && ahead < 9) {
          if (S.bellCd <= 0) { chirin(); S.bellCd = 5; }
          if (ahead < 2.4 && lat < .8) { wantV = 0; blocked = true; }
        }
        // stop before the 踏切 (once)
        const stopZ = XING - S.dir * 6.5, toStop = (stopZ - S.z) * S.dir;
        if (S.stopped !== stopZ && toStop > -1 && toStop < 9) {
          const vMax = Math.sqrt(2 * 2.2 * Math.max(0, toStop - .1));   // brake evenly to the line
          S.v = Math.min(S.v, vMax); wantV = Math.min(wantV, vMax);
          if (toStop < .3 && S.v < .3) { S.mode = 'wait'; S.t = 1.6; S.stopped = stopZ; }
        }
        if (Math.abs(S.z - XING) > 20) S.stopped = null;
        if ((S.z - (S.dir > 0 ? Z_HI : Z_LO)) * S.dir > 0 && trafficNear(0, S.z, 30, 9)) wantV = 0;   // no U-turn across the road with a car (312) near
        else if ((S.z - (S.dir > 0 ? Z_HI : Z_LO)) * S.dir > 0) { S.mode = 'turn'; S.phi = 0; S.zc = S.z; S.r = Math.abs(S.x); }
        else if (S.dist <= 0 && remaining() > 60 && !carBeside(S.z, 12, 8) && Math.abs(S.z - XING) > 15 && Math.abs(S.x - S.dir * RIDE_X) < .1) S.mode = 'brake';
        break;
      }
      case 'wait': wantV = 0; lane = S.x; if ((S.t -= dt) <= 0) S.mode = 'ride'; break;
      case 'brake': wantV = 0; lane = S.x; if (S.v < .05) { S.mode = 'off'; S.t = 0; } break;
      case 'off': S.v = 0; S.t += dt; S.w = 1 - ease(S.t / .9);
        if (S.t >= .9) { S.mode = 'push'; S.dist = 18 + Math.random() * 18; }
        break;
      case 'push': {
        // walking the bike along the road edge (he stays on his side of the bike, toward the curb)
        wantV = 1.1; lane = S.dir * (carBeside(S.z, 6, 3.2) ? PASS_X - .3 : PUSH_X); latK = .55; S.dist -= S.v * dt;
        if (lat < .9 && ahead > 0 && ahead < 2.6) { wantV = 0; blocked = true; }
        if ((S.dist <= 0 || remaining() < 14) && !carBeside(S.z, 8, 4) && Math.abs(S.z - XING) > 12) { S.mode = 'on'; S.t = -1; }
        break;
      }
      case 'on':                                         // stop, then swing onto the saddle
        wantV = 0; lane = S.x;
        if (S.t < 0 && S.v < .05) S.t = 0;
        if (S.t >= 0) { S.v = 0; S.t += dt; S.w = ease(S.t / .9); if (S.t >= .9) { S.mode = 'ride'; S.dist = 70 + Math.random() * 80; } }
        break;
      case 'turn': {                                     // a half circle across the road, then back the other way
        wantV = 3;
        S.phi = Math.min(Math.PI, S.phi + S.v * dt / S.r);
        S.x = S.dir * S.r * Math.cos(S.phi); S.z = S.zc + S.dir * S.r * Math.sin(S.phi);
        if (S.phi >= Math.PI) { S.dir = -S.dir; S.mode = 'ride'; S.dist = Math.max(S.dist, 30 + Math.random() * 60); }
        break;
      }
    }
    // talking with you: he stops where he is (and doesn't ring at you)
    const T = talking && talking.script.who === 'bikeman' ? talking : null;
    // ---- blocked for more than ~5 s: half the time he asks you to move (politely, then less so, then goes round);
    // the other half he says 失礼 and goes round you on the side with more room
    const moving = S.mode === 'ride' || S.mode === 'push';
    if (blocked && !T && moving) { S.blockT += dt; S.freeT = 0; } else if ((S.freeT += dt) > 1.5 && !S.around) { S.blockT = 0; S.plan = null; }
    if (S.blockT > 5 && !S.plan) {
      S.plan = Math.random() < .5 ? 'ask' : 'around'; S.nextAsk = S.blockT + 5;
      if (S.plan === 'ask') bikeBark(Math.random() < .5 ? 'toori' : 'doite'); else { bikeBark('shitsurei'); P.face = 'smile'; S.faceT = 2; }
    }
    if (S.plan === 'ask' && S.blockT >= S.nextAsk) {
      if (!S.asked) { bikeBark('abunai'); P.face = 'annoyed'; S.faceT = 3; S.asked = true; S.nextAsk += 5; }
      else S.plan = 'around';
    }
    if (S.plan === 'around' && !S.around && moving) {
      const a = player.pos.x - S.dir * 1.3, b = player.pos.x + S.dir * 1.3;   // toward the middle of the road, or toward the curb
      S.around = { x: Math.abs(a) < 3.3 ? a : b };
    }
    if (S.around) {
      if (!moving || T || ahead < -1.2 || ahead > 6) { S.around = null; S.plan = null; S.asked = false; S.blockT = 0; }
      else {
        lane = S.around.x; latK = 1.2; wantV = S.mode === 'ride' ? 1.4 : .9;
        if (Math.abs(player.pos.x - S.x) < .6 && ahead > 0 && ahead < 1.2) wantV = 0;   // not straight into you
      }
    }
    // kept waiting: the brows come down after a few seconds (not when he's decided to go round with a 失礼)
    if (!T && S.blockT > 3.5 && S.plan !== 'around' && !S.around) { P.face = 'annoyed'; S.faceT = Math.max(S.faceT, 1.5); }
    if (S.faceT > 0 && (S.faceT -= dt) <= 0 && !T) P.face = '';
    if (T) { wantV = 0; lane = S.x; S.bellCd = 3; }
    // talking: once he has stopped he walks the bike round (a slow pivot, foot down) until you are within an easy turn
    // of his head, so he faces you even if you came up from behind; after the talk he turns back before setting off
    const road = S.dir > 0 ? 0 : Math.PI, pivot = want => {
      const d = Math.atan2(Math.sin(want - S.yaw), Math.cos(want - S.yaw));
      S.yaw += Math.max(-dt * 1.3, Math.min(dt * 1.3, d * Math.min(1, dt * 3)));   // eases in and out, never faster than ~75°/s
      return Math.abs(d);
    };
    if (T && S.v < .2) {
      const to = Math.atan2(player.pos.x - S.x, player.pos.z - S.z), off = Math.atan2(Math.sin(to - S.yaw), Math.cos(to - S.yaw));
      if (Math.abs(off) > .5 || S.facing) S.facing = pivot(to - Math.sign(off) * .4) > .02;
      S.faced = true;
    } else if (!T && S.faced) {
      wantV = 0;
      if (pivot(road) < .02) { S.yaw = road; S.faced = S.facing = false; }
    }
    S.v += (wantV - S.v) * Math.min(1, dt * (wantV > S.v ? 1.2 : 2.6));
    if (S.v < .01 && wantV === 0) S.v = 0;
    if (S.mode !== 'turn') {
      const maxDx = S.v * latK * dt;
      S.x += Math.max(-maxDx, Math.min(maxDx, lane - S.x));
      S.z += S.dir * S.v * dt;
    }
    // heading follows the way he actually moves
    const vx = (S.x - px) / dt, vz = (S.z - pz) / dt;
    if (Math.hypot(vx, vz) > .05) S.yaw = turnTo(S.yaw, Math.atan2(vx, vz), Math.min(1, dt * 8));
    // up the curb onto the sidewalk (.15 m) and back down
    const gy = .15 * ease((Math.abs(S.x) - 3.52) / .16);
    // one foot down when he stands still on the bike
    const footWant = S.w > .95 && S.v < .25 && (T || S.mode === 'wait' || S.mode === 'ride' || S.mode === 'brake') ? 1 : 0;
    S.foot += (footWant - S.foot) * Math.min(1, dt * 5);
    const lean = S.mode === 'turn' ? .2 * Math.sin(S.phi) : 0;
    S.tilt += (lean - .06 * S.foot - S.tilt) * Math.min(1, dt * 6);
    rig.position.set(S.x, gy, S.z); rig.rotation.set(0, S.yaw, S.tilt);

    // wheels roll; the crank turns while he pedals
    S.spin += S.v * dt / WR;
    for (const w of wheels) w.rotation.x = S.spin;
    if ((S.mode === 'ride' || S.mode === 'turn') && wantV >= S.v - .1) S.crankA += S.v * dt / WR * .5;
    crank.rotation.x = S.crankA; for (const p of pedals) p.rotation.x = -S.crankA;
    lampMat.emissiveIntensity = TIMES[current].night ? 2.2 : .3;

    // ---------------- the man
    talkSpot.x = S.x; talkSpot.z = S.z;
    _head.set(S.x, gy + 2.05, S.z); bikeBarkUpdate(_head, dt);   // his one-liners (368986)
    // talk: your view turns to him once; his face and gestures follow the lines (like the café guest, 36898)
    if (T && !talkOn) {
      talkOn = true;
      const dx = S.x - player.pos.x, dz = S.z - player.pos.z, yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(1.3 - camera.position.y, Math.hypot(dx, dz));
      viewMove = { t: 0, y0: player.yaw, dy: Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw)), p0: player.pitch, dp: pitch - player.pitch };
    }
    if (!T && talkOn) { talkOn = false; lineSeen = null; actName = null; P.face = ''; viewMove = null; }
    if (T && T.line !== lineSeen) {
      lineSeen = T.line; actIn = .35;
      if ((T.line.by || 'npc') === 'npc') { P.face = T.line.face || ''; actName = T.line.act || null; } else P.face = '';
    }
    if (actName && (actIn -= dt) <= 0 && S.v < .1) { P.act(actName); actName = null; }
    if (T && viewMove) {
      const M = viewMove; M.t = Math.min(1, M.t + dt); const e = M.t * M.t * (3 - 2 * M.t);
      player.yaw = M.y0 + M.dy * e; player.pitch = M.p0 + M.dp * e;
      if (M.t >= 1) viewMove = null;
    }
    P.speaking = talkMouth(T) || bikeBarkSpeaking();   // 365 / his one-liners (368986)
    const near = Math.hypot(camera.position.x - S.x, camera.position.z - S.z) < 7;
    P.update(dt, T || near ? camera.position : null);
    const w = S.w, hop = Math.sin(Math.PI * w) * .08;
    const R = [mix(PUSH_ROOT[0], RIDE_ROOT[0], w), mix(PUSH_ROOT[1], RIDE_ROOT[1], w) + hop, mix(PUSH_ROOT[2], RIDE_ROOT[2], w)];
    P.root.position.set(...R); P.root.rotation.set(0, 0, 0);
    const walking = S.mode === 'push' || (S.mode === 'on' && S.t < 0);
    if (walking) S.walkPh += dt * S.v * 7.4;
    const amp = walking ? Math.min(1, S.v / .9) : 0, sw = Math.sin(S.walkPh) * amp;
    const upY = .82 + Math.abs(Math.cos(S.walkPh)) * .018 * amp * (1 - w), L = mix(.06, T && S.v < .3 ? .16 : .42, w);
    J.upper.position.y = upY; J.upper.rotation.x = L;
    J.neck.rotation.x -= L * .8;                           // keep looking ahead while leaning over the handlebar
    // legs: pedalling (ride) or walking (push)
    J.legs.forEach((Lg, i) => {
      const a = S.crankA + (i ? Math.PI : 0);
      const ty = BB[1] + CR * Math.cos(a) + .04 - R[1] - .82, tz = BB[2] + CR * Math.sin(a) - R[2];
      const [al, b, bend] = ik(ty, tz, .4, .38);
      let hx = al - b, kx = bend, hz = 0;
      if (i === 1 && S.foot > 0) { hx = mix(hx, -.08, S.foot); kx = mix(kx, .06, S.foot); hz = .24 * S.foot; }
      const wx = (i ? sw : -sw) * .42, wk = Math.max(0, -Math.cos(S.walkPh + i * Math.PI)) * .55 * amp;
      Lg.hip.rotation.set(mix(wx, hx, w), 0, hz * w);
      Lg.knee.rotation.x = mix(wk, kx, w);
    });
    // arms: his right hand (-x) holds the grip on his side of the bike; the left swings, or holds the other grip when riding
    J.arms.forEach((A, i) => {
      const g = GRIP(A.s);
      const [shx, shz, elx] = reach(A, [g[0] - R[0], g[1] - R[1], g[2] - R[2]], L, upY);
      A.hand.rotation.set(-.3, 0, 0);
      if (i === 0) { if (P.gesture && P.gesture.name === 'wave') return; A.sh.rotation.set(shx, 0, shz); A.el.rotation.set(elx, 0, 0); return; }
      A.sh.rotation.set(mix(-sw * A.s * .35, shx, w), 0, mix(A.s * .09, shz, w));
      A.el.rotation.set(mix(-.25, elx, w), 0, 0);
    });
  };
  people3dStage.push(step);
  if (params.has('debug')) window.BIKER_STEP = step;   // to fast-forward him from the console
}
