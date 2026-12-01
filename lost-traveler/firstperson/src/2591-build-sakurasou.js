// ---------------------------------------------------------------- さくら荘: the guesthouse where you sleep on Day 1
// A two-story アパート set back 4 m from the street (left side, z -24 … -36) behind a low wall, with a small concrete yard.
// The gate and the さくら荘 sign are at the station end; steel stairs at the school end climb to a landing, and the
// second-floor corridor with its pink panel rail runs the whole length, so every upstairs door has floor in front of it.
// You can walk up: sakurasouY() gives the floor height of the stairs, the landing and the corridor (hook in floorAt, 190).
// 佐藤さん, the manager, lives in 101 by the gate (3689-talk-sato.js).
// Built with isolated() in 260, so it doesn't change the street's random numbers.
const SKS = { z0: -24, z1: -36, wall: -10.0, edge: -8.5, sx1: -7.3, foot: -30.0, top: -25.6, end: -24.4, far: -35.6, gate0: -31.7, gate1: -35.9, FY: 0, door: null };
function buildSakurasou() {
  const S = SKS, len = S.z0 - S.z1, zc = (S.z0 + S.z1) / 2;
  const T = sakurasouTextures(len);
  const brown = metal('#5A3E32'), trim = std('#6B4A3A'), wallC = '#F4ECE6';
  const B = building(-1, S.z0, S.z1, { h: 6.6, wall: wallC, style: 'plaster', floors: 2, cols: 8, doors: true, ground: 'none', groundH: 0, ac: 0, roof: false, setback: 4.0, depth: 8, lit: .6 });
  const FY = S.FY = B.f.floorH;
  S.bldg = B;                                                     // room 201 cuts itself out of it (2593)                                   // the second floor (2.85 m)
  claim(-1, 'wall', S.z1, S.z0);
  const noCol = m => (m.userData.noCollide = true, m);
  // yard, low front wall with a gate, a hedge behind the wall
  noCol(box(-6 - S.wall, .15, len, std('#ffffff', { map: T.yard }), (S.wall - 6) / 2, .075, zc, scene, false));
  box(.18, .95, S.z0 - S.gate0, std('#D8D2C8'), -6.05, .15 + .475, (S.z0 + S.gate0) / 2);
  box(.24, .06, S.z0 - S.gate0, std('#BFB7AA'), -6.05, 1.13, (S.z0 + S.gate0) / 2, scene, false);
  for (const z of [S.gate0, S.gate1]) { box(.3, 1.35, .3, std('#C9C1B4'), -6.05, .15 + .675, z); box(.36, .06, .36, std('#B3AA9C'), -6.05, 1.53, z, scene, false); }
  // the sign at the gate, facing the street: nothing in front of it
  cyl(.05, .05, .5, std('#6E4F3E'), -5.78, .4, S.gate0 - .02, 6);
  sign({ text: 'さくら荘', vertical: true, w: .5, h: 1.7, bg: '#FFF7EC', fg: '#C0466A', stripe: '#F4A9BE', frameColor: '#8A6A45', grad: true }, -5.78, 1.5, S.gate0 - .02, Math.PI / 2, hint.sakurasou);
  // second-floor corridor: deck, fascia, pink panel rail (open where the landing joins), posts down to the yard
  const deckX = (S.wall + S.edge) / 2, deckW = S.edge - S.wall;
  noCol(box(deckW, .2, S.end - S.far + .3, std('#CFCBC2'), deckX, FY - .1, (S.end + S.far) / 2 - .05));
  box(.08, .3, S.end - S.far + .3, trim, S.edge, FY - .15, (S.end + S.far) / 2 - .05, scene, false);
  const railLen = S.top - S.far - .2, railZ = (S.top + S.far) / 2 - .1;
  noCol(box(.06, 1.0, railLen, std('#ffffff', { map: T.rail }), S.edge, FY + .5, railZ));
  noCol(box(.1, .06, railLen, trim, S.edge, FY + 1.02, railZ, scene, false));
  noCol(box(deckW, 1.0, .06, std('#ffffff', { map: T.rail }), deckX, FY + .5, S.far - .2));
  for (const z of [S.end, -28.1, -31.6, S.far]) box(.12, FY, .12, brown, S.edge - .02, FY / 2, z);
  // landing at the school end, joining the corridor
  const lx = (S.edge + S.sx1) / 2, lw = S.sx1 - S.edge;
  noCol(box(lw, .2, S.end - S.top + .2, std('#CFCBC2'), lx, FY - .1, (S.end + S.top) / 2));
  noCol(box(.05, 1.0, S.end - S.top + .2, brown, S.sx1, FY + .5, (S.end + S.top) / 2, scene, false));
  box(.1, FY, .1, brown, S.sx1, FY / 2, S.end);
  // steel stairs: the foot faces the gate, they climb toward the school end
  const run = S.top - S.foot, n = 15, ang = Math.atan2(FY, run);
  for (let i = 0; i < n; i++) noCol(box(lw - .08, .05, run / n + .04, brown, lx, FY * (i + 1) / n - .025, S.foot + run * (i + .5) / n));
  const len2 = Math.hypot(run, FY);
  for (const dx of [-lw / 2 + .03, lw / 2 - .03]) { const s = noCol(box(.05, .22, len2, brown, lx + dx, FY / 2, S.foot + run / 2)); s.rotation.x = -ang; }
  const hr = noCol(box(.04, .04, len2, brown, S.sx1, FY / 2 + .9, S.foot + run / 2, scene, false)); hr.rotation.x = -ang;
  for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; noCol(box(.03, .9, .03, brown, S.sx1, FY * t + .45, S.foot + run * t, scene, false)); }
  // eaves over the corridor, a gutter and downpipe
  box(2.0, .12, len + .4, trim, S.wall + .9, 6.55, zc, scene, false);
  box(.12, .14, len + .4, std('#8A6A55'), S.wall + 1.9, 6.5, zc, scene, false);
  noCol(cyl(.05, .05, 6.5, std('#8A6A55'), S.edge + .05, 3.25, S.z1 + .15, 8));
  // by each door: a warm lamp, and a water heater on the ground floor
  const lamp = glowMat(null, null, .15, 2.4, { color: '#FFF3D6', emissive: 0xffe2a8 });
  for (const w of B.f.wins) if (w.door) {
    const z = -24 - w.u;
    box(.08, .12, .26, lamp, S.wall + .05, w.y + w.h + .25, z + .75, scene, false);
    if (w.f === 0 && z > S.gate0) box(.25, .6, .4, std('#F2F2EE'), S.wall + .13, 1.5, z - .85, scene, false);
    if (w.f === 0 && (!S.door || z < S.door.z)) S.door = { z, y: w.y };
  }
  // room numbers in order, from the gate end: 101–104 downstairs, 201–204 upstairs. Each plate covers the door
  // texture's own (random) number. 101 is 佐藤さん's, the manager's, with his name on it.
  const doors = B.f.wins.filter(w => w.door).map(w => ({ z: -24 - w.u, f: w.f, y: w.y }));
  for (const f of [0, 1]) doors.filter(d => d.f === f).sort((a, b) => a.z - b.z).forEach((d, i) => {
    const no = (f + 1) * 100 + i + 1; if (no === 201) return;   // 201 is a real door with its own plate (2593)
    const map = no === 101 ? T.plate : sakurasouNumber(no);
    const pl = mesh(new THREE.PlaneGeometry(no === 101 ? .62 : .5, .23), std('#ffffff', { map }), S.wall + .03, d.y + 1.67, d.z, scene, false); pl.rotation.y = Math.PI / 2;
  });
  // mailboxes against the far wall of the yard, pots by the gate
  for (let i = 0; i < 4; i++) box(.3, .28, .3, metal('#A9B0B8'), S.wall + .5 + i * .32, 1.0, S.z1 + .2, scene, false);
  plantPot(-6.4, .15, S.gate1 + .45, 1.1); plantPot(S.wall + .35, .15, S.door.z - 1.2, .9);   // by 101 (not by the stair foot), clear of its open door (36891)
  lampPositions.push(new THREE.Vector3(-6.3, 2.2, S.gate0));
}
// floor height at (x, z) for feet at `cur`: undefined = not here (use the ground), null = no floor (a wall of air)
function sakurasouY(x, z, cur) {
  const S = SKS;
  const rm = room201Y(x, z, cur); if (rm !== undefined) return rm;   // inside room 201 (2593)
  if (!S.FY || x < S.wall - .5 || x > -6.05 || z > S.z0 || z < S.z1) return undefined;
  const up = cur > 1.4;
  if (x > S.edge && x < S.sx1 && z > S.foot && z < S.top) {      // the stairs
    const h = .15 + (S.FY - .15) * (z - S.foot) / (S.top - S.foot);
    if (Math.abs(h - cur) < .7) return h;
    return !up && h > 1.9 ? undefined : null;                       // under the high end there's headroom
  }
  const r = up ? .3 : 0;                                          // upstairs, keep a body's width from the rails
  if (x > S.edge && x < S.sx1 - r && z >= S.top && z < S.end) return up ? S.FY : undefined;   // the landing
  if (x >= S.wall && x <= (z >= S.top ? S.edge : S.edge - r) && z < S.end && z > S.far + r) return up ? S.FY : undefined; // the corridor
  return up ? null : undefined;
}
