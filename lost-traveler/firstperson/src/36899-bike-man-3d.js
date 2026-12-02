// ---------------------------------------------------------------- the bike man (自転車のおじさん): rides along the street, or pushes his bike
// A grey-haired man on a ママチャリ (a city bike with a wire basket in front: a shopping bag with a leek sticking out).
// He rides along the left edge of the road (Japan keeps left), pedalling; swerves round the parked cars; stops before the
// 踏切; rings his bell (チリンチリン) and goes round you if you stand in his way; U-turns at each end of the street.
// Now and then he brakes, gets off and pushes the bike along the sidewalk for a while, then wheels it back onto the road,
// gets on and rides again. All of it is one stage function (people3dStage, 315); his joints come from P.rig (315).
const BIKER3D = makePerson3d({ skin: '#E6BE98', hair: '#9A958F', shirt: '#7D8C6A', pants: '#4A4A52', shoes: '#3A322C', glasses: true });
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
  const RIDE_X = 3.2, PASS_X = 1.8, PUSH_X = 4.38;      // road edge (inside the curb at 3.6), passing a parked car, sidewalk
  const Z_HI = 50, Z_LO = -224;                          // U-turn points (a parked car sits at z = 58)
  const PARKED = [[2.95, 58], [-2.95, -60], [2.95, -106], [-2.95, -162]];   // parked cars at the road edge (260)
  const XING = -132;                                     // the 踏切: he stops before it, whichever way he goes
  const RIDE_ROOT = [0, .06, -.22], PUSH_ROOT = [.36, 0, -.12];   // where the man stands in the rig: on the saddle / beside the bike
  const S = {
    mode: 'ride', x: -RIDE_X, z: 30, dir: -1, v: 3.5, yaw: Math.PI, w: 1, t: 0, dist: 45,
    spin: 0, crankA: 0, walkPh: 0, foot: 0, bellCd: 0, stopped: null, phi: 0, zc: 0, r: RIDE_X, tilt: 0,
  };
  if (params.has('debug')) window.BIKER = S;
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

  // ---------------- a map of the sidewalk, from the collision boxes (320): where the bike fits beside him, every 25 cm.
  // Poles and trees stand at the curb (x ≈ 4.05), shop fronts, machines and parked bikes along the wall (≈ 4.9), so he
  // steers the bike between them; where both sides pinch, the cell is NaN and he doesn't push through there.
  const ZT0 = Z_LO - 12, ZT1 = Z_HI + 12, STEP = .25;
  let walkMap = null;
  const buildWalkMap = () => {
    walkMap = {};
    for (const side of [-1, 1]) {
      const band = colliders.filter(b => b.max.y > .45 && b.min.y < 1.6 && (side > 0 ? b.max.x : -b.min.x) > 3.3 && (side > 0 ? b.min.x : -b.max.x) < 5.8);
      const lane = [], curb = [];
      for (let z = ZT0; z <= ZT1; z += STEP) {
        const near = band.filter(b => b.max.z > z - 1 && b.min.z < z + 1);
        const free = (x, zz, r) => !near.some(b => x > b.min.x - r && x < b.max.x + r && zz > b.min.z - r && zz < b.max.z + r);
        let best = NaN;
        for (let k = 0; k <= 14; k++) {                   // try 4.4 first, then step outward: 4.35, 4.45, 4.3, 4.5 …
          const bx = 4.4 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .05;
          if (bx < 4.12 || bx > 4.7) continue;
          const X = side * bx, PXm = side * (bx + .36);
          if (free(X, z, .3) && free(X, z - .6, .1) && free(X, z + .6, .1) && free(PXm, z, .2)) { best = bx; break; }
        }
        lane.push(best); curb.push(free(side * 3.85, z, .3) ? 1 : 0);
      }
      walkMap[side] = { lane, curb };
    }
    if (params.has('debug')) window.BIKER_MAP = walkMap;
  };
  const cell = z => Math.round((z - ZT0) / STEP);
  const sideLane = z => walkMap[S.dir].lane[cell(z)] ?? NaN;
  // how far ahead (up to len) the sidewalk stays passable from z on
  const clearFor = (z, len) => { for (let d = 0; d <= len; d += STEP) if (Number.isNaN(sideLane(z + S.dir * d))) return d; return len; };
  const curbClear = (z, len) => { for (let d = 0; d <= len; d += STEP) if (!walkMap[S.dir].curb[cell(z + S.dir * d)]) return false; return true; };

  const step = dt0 => {
    const dt = Math.min(dt0, .05);
    if (!walkMap) { if (!colliders.length) return; buildWalkMap(); }
    const px = S.x, pz = S.z;
    let wantV = 0, lane = S.x, latK = .35;
    S.bellCd -= dt;
    const ahead = (player.pos.z - S.z) * S.dir, lat = Math.abs(player.pos.x - S.x);

    switch (S.mode) {
      case 'ride': {
        wantV = 4.2; S.dist -= S.v * dt;
        lane = carBeside(S.z, 8, 3.2) ? S.dir * PASS_X : S.dir * RIDE_X;
        // someone in the way: ring the bell and go round on the road side, or stop if there's no room
        if (lat < 1.1 && ahead > 0 && ahead < 9) {
          if (S.bellCd <= 0) { chirin(); S.bellCd = 5; }
          const round = player.pos.x - S.dir * 1.4;
          if (Math.abs(round) > .9 && Math.sign(round) === S.dir) { lane = round; wantV = 2; }
          if (ahead < 2.4 && lat < .8) wantV = 0;
        }
        // stop before the 踏切 (once)
        const stopZ = XING - S.dir * 6.5, toStop = (stopZ - S.z) * S.dir;
        if (S.stopped !== stopZ && toStop > -1 && toStop < 9) {
          const vMax = Math.sqrt(2 * 2.2 * Math.max(0, toStop - .1));   // brake evenly to the line
          S.v = Math.min(S.v, vMax); wantV = Math.min(wantV, vMax);
          if (toStop < .3 && S.v < .3) { S.mode = 'wait'; S.t = 1.6; S.stopped = stopZ; }
        }
        if (Math.abs(S.z - XING) > 20) S.stopped = null;
        if ((S.z - (S.dir > 0 ? Z_HI : Z_LO)) * S.dir > 0) { S.mode = 'turn'; S.phi = 0; S.zc = S.z; S.r = Math.abs(S.x); }
        else if (S.dist <= 0 && remaining() > 60 && !carBeside(S.z, 12, 8) && Math.abs(S.z - XING) > 15 && Math.abs(S.x - S.dir * RIDE_X) < .1
          && curbClear(S.z + 2, 5) && clearFor(S.z + S.dir * 2, 16) >= 16) S.mode = 'brake';
        break;
      }
      case 'wait': wantV = 0; lane = S.x; if ((S.t -= dt) <= 0) S.mode = 'ride'; break;
      case 'brake': wantV = 0; lane = S.x; if (S.v < .05) { S.mode = 'off'; S.t = 0; } break;
      case 'off': S.v = 0; S.t += dt; S.w = 1 - ease(S.t / .9);
        if (S.t >= .9) { S.mode = 'push'; S.dist = Math.min(22 + Math.random() * 18, clearFor(S.z, 60) - 4); }
        break;
      case 'push': {
        // follow the sidewalk map a little ahead, so he turns the bike before a pole, not into it
        const want = sideLane(S.z + S.dir * .8), up = Math.abs(S.x) > 3.9;
        wantV = 1.1; lane = S.dir * (Number.isNaN(want) ? PUSH_X : want); latK = up ? .8 : .55; S.dist -= S.v * dt;
        if (lat < .9 && ahead > 0 && ahead < 2.6) wantV = 0;
        if ((S.dist <= 0 || remaining() < 14 || clearFor(S.z, 3) < 3) && !carBeside(S.z, 10, 2) && Math.abs(S.z - XING) > 12 && curbClear(S.z, 3)) S.mode = 'toRoad';
        break;
      }
      case 'toRoad':
        wantV = 1.0; lane = S.dir * RIDE_X; latK = .55;
        if (lat < .9 && ahead > 0 && ahead < 2.6) wantV = 0;
        if (Math.abs(S.x - lane) < .04) { S.mode = 'on'; S.t = -1; }
        break;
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
    const footWant = S.w > .95 && S.v < .25 && (S.mode === 'wait' || S.mode === 'ride' || S.mode === 'brake') ? 1 : 0;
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
    const near = Math.hypot(camera.position.x - S.x, camera.position.z - S.z) < 7;
    P.update(dt, near ? camera.position : null);
    const w = S.w, hop = Math.sin(Math.PI * w) * .08;
    const R = [mix(PUSH_ROOT[0], RIDE_ROOT[0], w), mix(PUSH_ROOT[1], RIDE_ROOT[1], w) + hop, mix(PUSH_ROOT[2], RIDE_ROOT[2], w)];
    P.root.position.set(...R); P.root.rotation.set(0, 0, 0);
    const walking = S.mode === 'push' || S.mode === 'toRoad' || (S.mode === 'on' && S.t < 0);
    if (walking) S.walkPh += dt * S.v * 7.4;
    const amp = walking ? Math.min(1, S.v / .9) : 0, sw = Math.sin(S.walkPh) * amp;
    const upY = .82 + Math.abs(Math.cos(S.walkPh)) * .018 * amp * (1 - w), L = mix(.06, .42, w);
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
      if (i === 0) { A.sh.rotation.set(shx, 0, shz); A.el.rotation.set(elx, 0, 0); return; }
      A.sh.rotation.set(mix(-sw * A.s * .35, shx, w), 0, mix(A.s * .09, shz, w));
      A.el.rotation.set(mix(-.25, elx, w), 0, 0);
    });
  };
  people3dStage.push(step);
  if (params.has('debug')) window.BIKER_STEP = step;   // to fast-forward him from the console
}
