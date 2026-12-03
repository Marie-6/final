// ================================================================ ラーメン 一番 (walk-in)
// The ramen shop on the right side of the street, between the office block (z -12) and the tall block (z -22).
// From the street: the wafu front of 120 (noren, red lanterns, menu board) without its lattice, and glass windows (177).
// Inside, x runs from the street wall (6) to the kitchen's back wall, z from -22 to -12:
//   the door, a wooden 引き戸 you open yourself, in the middle of the front, the 券売機 just inside to the right,
//   a small L-shaped counter with six tall stools in the back-left corner under a little tiled roof, the open kitchen
//   inside the L with its pots of soup, three small tables with benches along the right wall, two tables for two in the
//   middle, beer crates by the window.
const RAMEN = { fx: 0, za: 0, zb: 0, xb: 0, xMax: 0, steam: [] };
function inRamen(x, z) { return RAMEN.fx && x > RAMEN.fx + .1 && x < RAMEN.xb && z > RAMEN.za && z < RAMEN.zb; }

// a bowl of ramen with its toppings; y is the table top
function ramenBowl(parent, x, y, z, kind = 'shoyu', withSticks = true) {
  const T = ramenTex(), g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const white = std('#FBF8F1', { roughness: .3 });
  const side = new THREE.Mesh(new THREE.CylinderGeometry(.115, .06, .08, 24, 1, true), std('#ffffff', { map: T.bowl, roughness: .3, side: THREE.DoubleSide }));
  side.position.y = .055; g.add(side);
  cyl(.06, .05, .016, white, 0, .008, 0, 18, g, false);
  if (!kind) return g;                     // an empty bowl, waiting
  const soup = mesh(new THREE.CircleGeometry(.108, 24), std('#ffffff', { map: T.broth[kind], roughness: .25 }), 0, .085, 0, g, false); soup.rotation.x = -Math.PI / 2;
  const pork = cyl(.04, .04, .012, std('#C98A6E', { roughness: .5 }), -.035, .09, .03, 16, g, false); pork.rotation.x = .12;
  cyl(.041, .041, .008, std('#8E4E34'), -.035, .088, .03, 16, g, false).rotation.x = .12;
  const nori = box(.07, .09, .004, std('#1F2A22', { roughness: .6 }), .0, .11, -.075, g, false); nori.rotation.x = -.35;
  const egg = mesh(new THREE.SphereGeometry(.024, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#F7F1E2'), .045, .084, .035, g, false); egg.scale.set(1, .7, 1.25);
  const yolk = mesh(new THREE.CircleGeometry(.012, 12), std('#E8902A', { roughness: .3 }), .045, .1, .035, g, false); yolk.rotation.x = -Math.PI / 2;
  const nar = mesh(new THREE.CircleGeometry(.022, 16), std('#ffffff', { map: T.naruto }), .03, .089, -.03, g, false); nar.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 3; i++) box(.012, .008, .045, std('#B98A3E'), -.06 + i * .016, .089, -.02, g, false);   // menma
  if (withSticks) for (const dz of [-.012, .012]) box(.24, .008, .008, std('#E6CB98'), .0, .099, .13 + dz, g, false);
  return g;
}
// a small maneki-neko, waving
function manekiNeko(parent, x, y, z, ry = 0, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  const w = std('#FBF8F1', { roughness: .35 }), red = std('#C8322B', { roughness: .4 }), gold = std('#E2B23A', { roughness: .3, metalness: .5 });
  mesh(new THREE.SphereGeometry(.09, 14, 10), w, 0, .09, 0, g, false).scale.set(1, 1.05, .85);
  mesh(new THREE.SphereGeometry(.075, 14, 10), w, 0, .22, .01, g, false);
  for (const sx of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(.025, .045, 4), w, sx * .045, .29, .0, g, false); ear.rotation.z = -sx * .3; }
  mesh(new THREE.TorusGeometry(.06, .01, 6, 16), red, 0, .155, .01, g, false).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(.014, 8, 6), gold, 0, .14, .07, g, false);
  const paw = cyl(.02, .022, .09, w, .07, .26, .02, 8, g, false); paw.rotation.z = -.25;
  const coin = box(.05, .07, .01, gold, -.03, .09, .08, g, false); coin.rotation.z = .2;
  for (const sx of [-1, 1]) box(.012, .004, .002, std('#222'), sx * .03, .23, .083, g, false);
}

function buildRamenShop(B) {
  const fx = B.fx, za = Math.min(B.uToZ(0), B.uToZ(B.len)) + .2, zb = Math.max(B.uToZ(0), B.uToZ(B.len)) - .2;
  const xb = fx + 8.2, H = B.groundH, dz = B.zc, zc = (za + zb) / 2, F = .16;      // F: the floor
  const G = new THREE.Group(); scene.add(G);
  const T = ramenTex();
  const tex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
  const plaster = std('#EADCC0', { roughness: .95 }), darkWood = std('#ffffff', { map: tex(T.darkGrain, 1, 1), roughness: .6 }), beamM = std('#3A2618', { roughness: .7 });
  const steel = std('#C9CED4', { roughness: .3, metalness: .75 }), steelDark = std('#8A9098', { roughness: .4, metalness: .7 });
  const white = std('#FBF8F1', { roughness: .3 }), glassM = new THREE.MeshStandardMaterial({ color: '#E4F2F8', transparent: true, opacity: .35, roughness: .05, depthWrite: false });
  Object.assign(RAMEN, { fx, za, zb, xb, xMax: fx + 4.6 });

  // ---------- room: tiled floor, plank ceiling with dark beams
  const fl = mesh(new THREE.PlaneGeometry(xb - fx, zb - za + .2), std('#ffffff', { map: tex(T.floor, (xb - fx) / 1.2, (zb - za) / 1.2), roughness: .55 }), (fx + xb) / 2, F, zc, G, false); fl.rotation.x = -Math.PI / 2;
  const ce = mesh(new THREE.PlaneGeometry(xb - fx, zb - za + .2), std('#ffffff', { map: tex(T.ceiling, (xb - fx) / 2, (zb - za) / 2) }), (fx + xb) / 2, H - .02, zc, G, false); ce.rotation.x = Math.PI / 2;
  box(xb - fx, .1, zb - za + .2, std('#2A1E18'), (fx + xb) / 2, H + .04, zc, G);
  for (let x = fx + 1.1; x < xb; x += 1.6) box(.2, .24, zb - za, beamM, x, H - .13, zc, G, false);

  // side walls: dark wood wainscot to 1.1 m, warm plaster above, a rail on top of the wainscot
  const wallSet = (len, cx, cz, rot) => {
    const w = new THREE.Group(); w.position.set(cx, 0, cz); w.rotation.y = rot; G.add(w);
    box(len, H, .2, plaster, 0, H / 2, -.1, w);
    box(len, .95, .04, std('#ffffff', { map: tex(T.wainscot, Math.max(1, Math.round(len / .9)), 1) }), 0, F + .475, .02, w);
    box(len, .06, .08, beamM, 0, F + .97, .03, w); box(len, .12, .06, beamM, 0, F + .06, .03, w);
  };
  // the left wall: wainscot by the window, white tiles behind the counter where the kitchen is (from fx + 2.9, see the counter)
  wallSet(2.9, fx + 1.45, za - .1, 0);
  box(xb - fx - 2.9, 2.1 - F, .2, std('#ffffff', { map: tex(T.kTile, (xb - fx - 2.9) / .5, (2.1 - F) / .5), roughness: .25 }), (fx + 2.9 + xb) / 2, (2.1 + F) / 2, za - .1, G);
  box(xb - fx - 2.9, H - 2.1, .2, plaster, (fx + 2.9 + xb) / 2, (2.1 + H) / 2, za - .1, G);
  wallSet(xb - fx, (fx + xb) / 2, zb + .1, Math.PI);                                  // the right wall
  // the back wall: white tiles behind the kitchen (the counter's long leg ends at za + 2.9), wainscot and plaster in the dining room
  const kb = za + 2.9;
  box(.2, 2.1 - F, kb - za + .1, std('#ffffff', { map: tex(T.kTile, (kb - za) / .5, (2.1 - F) / .5), roughness: .25 }), xb + .1, (2.1 + F) / 2, (za - .1 + kb) / 2, G);
  box(.2, H - 2.1, kb - za + .1, plaster, xb + .1, (2.1 + H) / 2, (za - .1 + kb) / 2, G);
  wallSet(zb + .1 - kb, xb + .1, (kb + zb + .1) / 2, -Math.PI / 2);

  // ---------- the street wall, from inside: plaster with big glass windows (you see the counter from the street),
  // the door in the middle. The outside of the front (frames, sashes, posters) is 177-ramen-street-front.js.
  const DW = 1.05, d0 = dz - DW, d1 = dz + DW;
  const outWall = std(shade('#EFE6D6', .95)), wy0 = 1.15, wy1 = 2.4;
  RAMEN.win = []; RAMEN.wy0 = wy0; RAMEN.wy1 = wy1; RAMEN.DW = DW;
  for (const [a, b] of [[za - .1, d0], [d1, zb + .1]]) {
    const len = b - a, m = (a + b) / 2, wm = [plaster, outWall, plaster, plaster, plaster, plaster];
    // the window: wide on the counter side, narrower past the ticket machine on the other
    const w0 = a < dz ? a + .35 : d1 + 1.4, w1 = b - .35;
    RAMEN.win.push([w0, w1]);
    box(.16, wy0, len, wm, fx + .08, wy0 / 2, m, G);                                  // below the window
    box(.16, H - wy1, len, wm, fx + .08, (wy1 + H) / 2, m, G);                        // above it
    for (const [p, q] of [[a, w0], [w1, b]]) box(.16, wy1 - wy0, q - p, wm, fx + .08, (wy0 + wy1) / 2, (p + q) / 2, G);   // either side
    box(.03, wy1 - wy0, w1 - w0, glassM, fx + .1, (wy0 + wy1) / 2, (w0 + w1) / 2, G, false);
    box(.04, .95, len, std('#ffffff', { map: tex(T.wainscot, Math.max(1, Math.round(len / .9)), 1) }), fx + .18, F + .475, m, G, false);
    box(.06, .06, len, beamM, fx + .19, F + .97, m, G, false);
    // dark frame and a sill on the inside
    for (const y of [wy0, wy1]) box(.08, .06, w1 - w0 + .1, beamM, fx + .19, y, (w0 + w1) / 2, G, false);
    for (const z of [w0, w1]) box(.08, wy1 - wy0, .06, beamM, fx + .19, (wy0 + wy1) / 2, z, G, false);
    box(.16, .04, w1 - w0 + .1, beamM, fx + .24, wy0 - .02, (w0 + w1) / 2, G, false);
  }
  box(.16, H - 2.4, 2 * DW, [plaster, outWall, plaster, plaster, plaster, plaster], fx + .08, (2.4 + H) / 2, dz, G);
  for (const z of [d0, d1]) box(.24, 2.4 - F, .08, beamM, fx + .08, (2.4 + F) / 2, z, G);
  box(.24, .08, 2 * DW + .08, beamM, fx + .08, 2.4, dz, G);
  box(.24, .012, 2 * DW, steelDark, fx + .08, F + .006, dz, G, false).userData.noCollide = true;   // the door track: you walk over it

  // the door: a fixed panel on the inner track, and a sliding panel on the outer track that slides over it
  const doorFace = std('#ffffff', { map: T.door, roughness: .7 }), doorEdge = std('#3E2A1E');
  const DH = 2.4 - F - .02;
  box(.04, DH, DW, [doorFace, doorFace, doorEdge, doorEdge, doorEdge, doorEdge], fx + .13, F + DH / 2, dz - DW / 2, G);
  {
    const p = group(fx + .04, F, dz + DW / 2);
    box(.04, DH, DW, [doorFace, doorFace, doorEdge, doorEdge, doorEdge, doorEdge], 0, DH / 2, 0, p);
    p.traverse(o => { if (o.isMesh) o.userData.noCollide = true; }); dynAll(p);
    const d = { g: p, x: fx + .06, z0: dz, z1: d1, home: dz + DW / 2, dir: -1, slide: DW - .04, open: 0, target: 0 };
    slideDoors.push(d); RAMEN.door = d;
    addAction(fx + .06, dz + DW / 2, 1.8, () => d.target ? 'shimeru' : 'akeru', () => { d.target = 1 - d.target; });
  }
  sign({ lines: [{ t: 'いらっしゃいませ', size: .55, color: '#5B3A2E' }], w: 1.2, h: .22, bg: '#FFF8EC', fg: '#5B3A2E', frame: false }, fx + .21, 2.7, dz, Math.PI / 2, hint.irasshai);

  // ---------- the ticket machine (券売機), just inside to the right, and the sign asking you to use it
  { const mz = d1 + .85, mx = fx + .45;
    box(.52, 1.78, .8, std('#D9DDE2', { roughness: .4, metalness: .3 }), mx, F + .89, mz, G);
    box(.56, .08, .84, steelDark, mx, F + 1.82, mz, G, false);
    sign({ tex: T.kenbaiki, w: .66, h: 1.1, frameColor: '#B5BAC1', day: .5, night: .8 }, mx + .27, F + 1.12, mz, Math.PI / 2, hint.kenbaiki);
    box(.08, .1, .3, std('#2A2E36'), mx + .28, F + .42, mz, G, false);                 // the ticket and change tray
    RAMEN.machine = { x: mx + .27, z: mz };
    addAction(mx + .5, mz, 1.6, () => 'shokken', () => openTicketMachine());          // 361-ramen-ticket-machine.js
    sign({ lines: [{ t: '食券を', size: .3, color: '#B8322B' }, { t: 'お買い求めください', size: .2, color: '#3A2A22' }], w: .8, h: .42, bg: '#FFF8EC', fg: '#3A2A22', frameColor: '#6E4F3E' }, fx + .2, 2.4, mz, Math.PI / 2, hint.shokken);
  }

  // ---------- the counter: a small L in the back-left corner, six tall stools. The long leg runs along the left wall
  // under a little tiled roof hung with menu tags and lanterns; the short leg turns back toward the wall at its front end.
  // The kitchen is inside the L, against the left wall.
  //   kxA: the short leg's kitchen side (the kitchen runs from here to the back wall)
  //   kz:  the long leg's kitchen side, zf: its customers' face, xA: the short leg's customers' face
  const cd = .7, kxA = fx + 3.6, xA = kxA - cd, kz = za + 2.2, zf = kz + cd;
  const topM = std('#ffffff', { map: tex(T.hinoki, 2, 1), roughness: .4 }), topM2 = std('#ffffff', { map: tex(T.hinoki, 1, 1), roughness: .4 });
  const lenA = xb + .1 - xA, lenB = kz - za + .1;
  const frontA = std('#ffffff', { map: tex(T.slats, lenA / 1.2, 1), roughness: .7 }), frontB = std('#ffffff', { map: tex(T.slats, lenB / 1.2, 1), roughness: .7 });
  const sideM = (front, i) => { const a = [darkWood, darkWood, darkWood, darkWood, darkWood, darkWood]; a[i] = front; return a; };
  // long leg (along x): body, top overhanging toward the customers, a raised ledge on the kitchen side
  box(lenA, .86, cd, sideM(frontA, 4), xA + lenA / 2, F + .43, kz + cd / 2, G);
  box(lenA, .06, cd + .14, topM, xA + lenA / 2, F + .89, kz + (cd + .14) / 2, G);
  box(lenA - cd, .3, .3, sideM(frontA, 4), kxA + (lenA - cd) / 2, F + 1.07, kz + .15, G);
  box(lenA - cd, .04, .36, topM, kxA + (lenA - cd) / 2, F + 1.24, kz + .15, G);
  // short leg (along z), from the wall to the long leg
  box(cd, .86, lenB, sideM(frontB, 1), xA + cd / 2, F + .43, za - .1 + lenB / 2, G);
  box(cd + .14, .06, lenB, topM2, xA + (cd - .14) / 2, F + .89, za - .1 + lenB / 2, G);
  box(.3, .3, lenB + .3, sideM(frontB, 1), kxA - .15, F + 1.07, za - .1 + (lenB + .3) / 2, G);
  box(.36, .04, lenB + .3, topM2, kxA - .15, F + 1.24, za - .1 + (lenB + .3) / 2, G);
  // foot rails
  box(xb - .3 - (xA + .3), .05, .05, steelDark, (xA + .3 + xb - .3) / 2, F + .25, zf + .05, G, false);
  box(.05, .05, kz - za - .3, steelDark, xA - .05, F + .25, (za + .2 + kz - .1) / 2, G, false);

  // six tall stools with red seats: four along the long leg (facing the wall), two at the short leg (facing the back)
  const legM = std('#6E4A30'), redSeat = std('#B8392E', { roughness: .55 });
  const stool = (x, z, ry, top = .72) => {
    const s = group(x, F, z, ry); G.add(s);
    cyl(.18, .17, .05, legM, 0, top - .045, 0, 18, s); cyl(.17, .17, .05, redSeat, 0, top - .005, 0, 18, s);
    for (const [a, b] of [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]]) { const l = box(.04, top - .05, .04, legM, a, (top - .05) / 2, b, s); l.rotation.set(b * .5, 0, -a * .5); }
    for (const [a, b, rot] of [[0, -.14, 0], [0, .14, 0], [-.14, 0, Math.PI / 2], [.14, 0, Math.PI / 2]]) box(.28, .03, .03, legM, a, .28, b, s, false).rotation.y = rot;
    box(.3, .04, .04, legM, 0, top * .55, .14, s, false);             // the high footrest
  };
  RAMEN.stools = [];
  const stools = [];                                 // { x, z, dx, dz }: where, and which way the counter is
  for (let i = 0; i < 4; i++) stools.push({ x: kxA + .3 + i * 1.05, z: zf + .55, dx: 0, dz: -1 });
  for (const z of [za + .6, za + 1.55]) stools.push({ x: xA - .55, z, dx: 1, dz: 0 });
  for (const s of stools) { stool(s.x, s.z, Math.atan2(s.dx, s.dz)); addSeat(s.x, s.z, Math.atan2(s.dx, s.dz), 1.42); RAMEN.stools.push(seats[seats.length - 1]); }
  // on the ledges: chopsticks and the condiments, turned toward the customers
  const conds = [['#7A2A1A', 'rayu'], ['#E8E2D2', 'kosho'], ['#3A2418', null], ['#D8C9A0', null]];
  const caddy = (x, z, ry) => {
    const c = group(x, F + 1.26, z, ry); G.add(c);       // in here the customers are toward -x
    box(.12, .1, .2, darkWood, 0, .05, -.12, c, false);
    for (let k = 0; k < 10; k++) box(.006, .2, .006, std('#E6CB98'), -.03 + (k % 5) * .015, .14, -.2 + Math.floor(k / 5) * .04 + (k % 5) * .02, c, false);
    sign({ lines: [{ t: '割り箸', size: .55, color: '#FFFFFF' }], w: .18, h: .06, bg: '#3A2418', fg: '#FFF', frame: false }, -.065, .05, -.12, -Math.PI / 2, hint.waribashi, c);
    conds.forEach(([col, h], k) => {
      const bz = .04 + k * .06;
      cyl(.022, .022, .11, std(col, { roughness: .3 }), 0, .055, bz, 10, c, false);
      cyl(.014, .018, .03, std('#D8433F'), 0, .125, bz, 8, c, false);
      if (h) sign({ lines: [{ t: h === 'rayu' ? 'ラー油' : 'こしょう', size: .5, color: '#3A2A22' }], w: .09, h: .035, bg: '#FFF8EC', fg: '#3A2A22', frame: false }, -.025, .06, bz, -Math.PI / 2, hint[h], c);
    });
  };
  caddy((stools[0].x + stools[1].x) / 2, kz + .15, Math.PI / 2);
  caddy((stools[2].x + stools[3].x) / 2, kz + .15, Math.PI / 2);
  caddy(kxA - .15, (stools[4].z + stools[5].z) / 2, 0);
  stools.forEach((s, i) => {
    const px = -s.dz, pz = s.dx;                       // sideways along the counter
    if (i % 2 === 1) cyl(.035, .03, .1, glassM, s.x + s.dx * .67 + px * .12, F + .97, s.z + s.dz * .67 + pz * .12, 10, G, false);
    if (i === 2) { const pm = box(.2, .004, .28, std('#FFF8EC'), s.x + s.dx * .77 - px * .05, F + .925, s.z + s.dz * .77 - pz * .05, G, false); pm.rotation.y = Math.atan2(s.dx, s.dz) + .1; }
  });
  ramenBowl(G, kxA + 2.6, F + 1.26, kz + .15, 'miso', false);     // just made, on the ledge, ready to hand over

  // the little roof over the long leg: posts, a tiled slope, a wooden fascia with the shop's name,
  // menu tags (木札) hanging over the ledge, red lanterns at the corners, small lamps underneath
  const rz0 = kz - .2, rz1 = zf + .35, rY = 2.5;
  for (const x of [kxA + .05, xb - .1]) box(.1, rY - 1.26 - F, .1, beamM, x, (rY + F + 1.26) / 2, kz + .05, G);
  const rt = roofTileTex.clone(); rt.needsUpdate = true; rt.repeat.set(lenA / 1.2, 1);
  const roof = box(lenA, .08, rz1 - rz0 + .2, [std('#4E5260'), std('#4E5260'), std('#fff', { map: rt, roughness: .6 }), beamM, std('#4E5260'), std('#4E5260')], xA + lenA / 2, rY + .25, (rz0 + rz1) / 2, G, false);
  roof.rotation.x = .32;
  box(lenA, .3, .08, beamM, xA + lenA / 2, rY + .05, rz1, G, false);
  sign({ lines: [{ t: 'ラーメン 一番', size: .62, color: '#2A1C14', font: '"Klee One"', weight: 600 }], w: 1.5, h: .3, bg: '#E6CB98', fg: '#2A1C14', frameColor: '#4A3426' }, kxA + 1.8, rY + .05, rz1 + .06, 0, hint.ichiban);
  const tags = [['醤油ラーメン', '780円', 'shoyuRamen'], ['味噌ラーメン', '850円', 'misoRamen'], ['塩ラーメン', '780円', 'shioRamen'], ['とんこつラーメン', '880円', 'tonkotsu'],
                ['つけ麺', '880円', 'tsukemen'], ['替え玉', '150円', 'kaedama'], ['餃子', '380円', 'gyoza'], ['チャーハン', '600円', 'chahan'], ['ライス', '150円', 'raisu'], ['生ビール', '500円', 'namaBiru']];
  box(lenA - cd, .05, .05, beamM, kxA + (lenA - cd) / 2, rY - .12, kz + .2, G, false);
  tags.forEach(([name, price, h], i) => {
    sign({ tex: T.tag(name, price), w: .22, h: .66, frameColor: '#5A3A26' }, kxA + .3 + (xb - .45 - kxA - .3) * i / (tags.length - 1), rY - .5, kz + .23, 0, hint[h]);
  });
  const lanternM = (text, body, ink) => { const t = T.lantern(text, body, ink); return glowMat(t, t, .6, 1.6, { roughness: .9 }); };
  const lantern = (x, z, m, y = 2.45, r = .2, top = H) => {
    cyl(.006, .006, top - y - r * 1.3, std('#222'), x, (top + y + r * 1.3) / 2, z, 4, G, false);
    const l = mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z, G, false); l.scale.y = 1.3;
    for (const dy of [r * 1.25, -r * 1.25]) cyl(r * .55, r * .55, .05, std('#1E1A18'), x, y + dy, z, 12, G, false);
  };
  const redL = lanternM('ラーメン', '#C8322B', '#FFFFFF'), whiteL = lanternM('一番', '#F4EEDF', '#B8322B');
  lantern(kxA + .25, rz1 + .1, redL, rY - .45, .17, rY - .1); lantern(xb - .35, rz1 + .1, redL, rY - .45, .17, rY - .1);
  const warm = glowMat(null, null, 1.2, 2.2, { color: '#FFE2B0', emissive: 0xffc070 });
  for (let i = 0; i < 3; i++) { const x = kxA + 1.0 + i * 1.3; box(.36, .14, .14, std('#4A3426'), x, rY - .17, rz1 - .1, G, false); box(.32, .1, .1, warm, x, rY - .2, rz1 - .1, G, false); }

  // ---------- the kitchen inside the L
  // along the left wall: a fridge, the range with three stockpots under a hood, the noodle boiler
  const bz = za + .38, bEnd = xb - .9, bLen = bEnd - kxA;
  box(bLen, .86, .7, steel, kxA + bLen / 2, F + .43, bz, G);
  box(bLen, .04, .72, steelDark, kxA + bLen / 2, F + .88, bz, G, false);
  box(.62, 1.9 - .86, .7, steel, kxA + .36, F + .86 + (1.9 - .86) / 2, bz, G);          // the fridge rises above the counter
  box(.03, .5, .03, steelDark, kxA + .62, F + 1.35, bz + .36, G, false);
  const potM = std('#B9BEC6', { roughness: .25, metalness: .85 });
  [[kxA + 1.2, .24, .5, 'tonkotsu'], [kxA + 1.85, .19, .42, 'shoyu'], [kxA + 2.4, .17, .36, 'miso']].forEach(([x, r, h, k]) => {
    cyl(r + .03, r + .03, .06, std('#2A2E36'), x, F + .92, bz, 14, G, false);       // burner
    cyl(r, r, h, potM, x, F + .95 + h / 2, bz, 20, G);
    const top = mesh(new THREE.CircleGeometry(r - .01, 20), std('#ffffff', { map: T.broth[k], roughness: .2 }), x, F + .95 + h - .03, bz, G, false); top.rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) box(.08, .03, .03, potM, x + s * (r + .03), F + .95 + h - .06, bz, G, false);
    for (let i = 0; i < 6; i++) { const p = mesh(new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }), x, F + .95 + h, bz, scene, false); p.userData.noCollide = true; dynamic.add(p); RAMEN.steam.push({ m: p, x, y: F + .95 + h, z: bz, r, d: i / 6 }); }
  });
  { const l = cyl(.008, .008, .5, steel, kxA + 1.2, F + 1.55, bz + .08, 6, G, false); l.rotation.x = .4; }   // ladle in the big pot
  { const x = kxA + 3.25;                                                    // the noodle boiler with its baskets (てぼ)
    box(.8, .1, .62, steelDark, x, F + .93, bz, G);
    const water = mesh(new THREE.PlaneGeometry(.66, .5), std('#DCE8E6', { roughness: .1, metalness: .1 }), x, F + .985, bz, G, false); water.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 4; i++) { const tx = x - .24 + i * .16; cyl(.06, .05, .16, std('#A9AEB6', { roughness: .4, metalness: .6, wireframe: true }), tx, F + 1.0, bz + .05, 10, G, false); const hnd = box(.015, .015, .3, steel, tx, F + 1.1, bz + .3, G, false); hnd.rotation.x = -.3; }
    for (let i = 0; i < 5; i++) { const p = mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }), x, F + 1.0, bz, scene, false); p.userData.noCollide = true; dynamic.add(p); RAMEN.steam.push({ m: p, x, y: F + 1.0, z: bz, r: .25, d: i / 5 }); }
  }
  box(1.9, .5, .9, steel, kxA + 1.8, 2.75, za + .45, G, false);              // the hood
  box(1.96, .06, .95, steelDark, kxA + 1.8, 2.48, za + .47, G, false);
  // a work table along the inside of the long leg: bowls lined up, tare pots, green onion
  box(lenA - cd - .2, .82, .5, steel, kxA + .05 + (lenA - cd - .2) / 2, F + .41, kz - .3, G);
  for (let i = 0; i < 4; i++) ramenBowl(G, kxA + .5 + i * .3, F + .83, kz - .3, i === 0 ? 'tonkotsu' : null, false);
  for (let i = 0; i < 3; i++) cyl(.07, .07, .12, steelDark, kxA + 2.0 + i * .2, F + .89, kz - .3, 12, G, false);
  box(.3, .02, .2, std('#F2F0E8'), kxA + 3.2, F + .84, kz - .3, G, false);
  for (let i = 0; i < 18; i++) cyl(.008, .008, .01, std('#6FB040'), kxA + 3.1 + rand() * .2, F + .86, kz - .35 + rand() * .1, 6, G, false);
  // shelves of bowls and jars on the tiled wall above the noodle boiler
  for (const y of [1.95, 2.35]) {
    box(1.2, .03, .28, steel, xb - 1.3, y, za + .14, G, false);
    for (let x = xb - 1.8; x < xb - .8; x += range(.25, .32)) {
      if (rand() < .55) for (let k = 0; k < 4; k++) cyl(.1, .055, .07, std('#ffffff', { map: T.bowl, roughness: .3 }), x, y + .05 + k * .035, za + .14, 16, G, false);
      else cyl(.05, .05, .16, std(pick(['#E8D9B0', '#9A5A2A', '#E0C060', '#C8322B']), { roughness: .4 }), x, y + .095, za + .14, 10, G, false);
    }
  }
  // the doorway to the back, behind an indigo noren, at the end of the kitchen
  { const z = (bz + .37 + kz - .55) / 2;
    mesh(new THREE.PlaneGeometry(.8, 2.1), std('#1A1410'), xb - .005, F + 1.05, z, G, false).rotation.y = -Math.PI / 2;
    for (const s of [-1, 1]) box(.08, 2.15, .08, beamM, xb - .04, F + 1.075, z + s * .44, G, false);
    box(.04, .04, .9, beamM, xb - .1, 2.28, z, G, false);
    const nm = std('#ffffff', { map: T.noren, side: THREE.DoubleSide, roughness: .9 });
    for (let i = 0; i < 3; i++) { const q = mesh(new THREE.PlaneGeometry(.27, .8), nm, xb - .12, 1.86, z - .27 + i * .27, G, false); q.rotation.y = -Math.PI / 2; q.geometry = q.geometry.clone(); const uv = q.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + 2 - i) / 3); }
  }
  const fluo = glowMat(null, null, 1.1, 1.7, { color: '#F6F9FF', emissive: 0xf2f6ff });
  for (const x of [kxA + 1.0, kxA + 3.2]) { box(1.3, .05, .24, std('#E9E9E6'), x, H - .03, za + 1.1, G, false); box(1.2, .03, .14, fluo, x, H - .065, za + 1.1, G, false); }

  // ---------- three small tables along the right wall: a wooden bench with red cushions against the wall,
  // two round stools on the aisle side, a metal-shaded lamp over each
  const tableM = std('#ffffff', { map: tex(T.hinoki, .6, 1), roughness: .45 });
  const shadeM = new THREE.MeshStandardMaterial({ color: '#2E3036', side: THREE.DoubleSide, roughness: .4, metalness: .6 });
  const bulb = glowMat(null, null, 1.4, 2.4, { color: '#FFE2B0', emissive: 0xffc070 });
  const tz = zb - .95;
  [fx + 2.0, fx + 4.15, fx + 6.3].forEach((x, ti) => {
    box(1.1, .05, .7, tableM, x, F + .72, tz, G);
    box(.08, .7, .08, legM, x, F + .35, tz, G); box(.5, .04, .4, legM, x, F + .02, tz, G, false);
    // tray: chopsticks, condiments, napkins, a menu stand
    box(.3, .02, .14, darkWood, x + .3, F + .755, tz, G, false);
    box(.08, .1, .12, darkWood, x + .2, F + .81, tz, G, false);
    cyl(.02, .02, .1, std('#7A2A1A'), x + .3, F + .815, tz, 8, G, false); cyl(.02, .02, .1, std('#E8E2D2'), x + .36, F + .815, tz, 8, G, false); box(.06, .08, .1, std('#F4F1EA'), x + .42, F + .8, tz, G, false);
    // bench against the wall (seats face away from the wall)
    const bzc = zb - .3;
    box(1.2, .06, .45, darkWood, x, F + .44, bzc, G); box(1.16, .06, .41, redSeat, x, F + .5, bzc, G);
    box(1.2, .55, .06, darkWood, x, F + .8, zb - .06, G, false); box(1.14, .4, .05, redSeat, x, F + .82, zb - .11, G, false);
    for (const sx of [-.57, .57]) { box(.06, .44, .4, darkWood, x + sx, F + .22, bzc, G); box(.06, .05, .42, darkWood, x + sx, F + .72, bzc - .02, G, false); box(.05, .25, .05, darkWood, x + sx, F + .6, bzc - .2, G, false); }
    for (const sx of [-.27, .27]) addSeat(x + sx, bzc, Math.PI, 1.15);
    // two round stools on the aisle side
    for (const sx of [-.27, .27]) {
      const s = group(x + sx, F, zb - 1.65); G.add(s);
      cyl(.16, .16, .05, legM, 0, .46, 0, 18, s); cyl(.15, .15, .04, redSeat, 0, .5, 0, 18, s);
      for (const [a, b] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) box(.03, .46, .03, metal('#2E3036'), a, .23, b, s);
      cyl(.13, .13, .02, metal('#2E3036'), 0, .16, 0, 16, s, false);
      addSeat(x + sx, zb - 1.65, 0, 1.15);
    }
    if (ti === 1) ramenBowl(G, x - .25, F + .745, tz - .1, 'shoyu');
    if (ti !== 2) cyl(.035, .03, .1, glassM, x - .05, F + .795, tz - .15, 10, G, false);
    // a lamp with a metal shade
    cyl(.006, .006, H - 2.15, std('#222'), x, (H + 2.15) / 2, tz, 4, G, false);
    mesh(new THREE.ConeGeometry(.22, .16, 18, 1, true), shadeM, x, 2.1, tz, G, false);
    mesh(new THREE.SphereGeometry(.06, 10, 8), bulb, x, 2.02, tz, G, false);
  });

  // two small tables for two in the middle of the room, between the counter and the wall tables
  const roundStool = (x, z, ry) => {
    const s = group(x, F, z); G.add(s);
    cyl(.16, .16, .05, legM, 0, .46, 0, 18, s); cyl(.15, .15, .04, redSeat, 0, .5, 0, 18, s);
    for (const [a, b] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) box(.03, .46, .03, metal('#2E3036'), a, .23, b, s);
    cyl(.13, .13, .02, metal('#2E3036'), 0, .16, 0, 16, s, false);
    addSeat(x, z, ry, 1.15);
  };
  const t2z = zf + 2.1;
  [xb - 3.9, xb - 1.9].forEach((x, ti) => {
    box(.7, .05, .7, tableM, x, F + .72, t2z, G);
    box(.08, .7, .08, legM, x, F + .35, t2z, G); box(.4, .04, .4, legM, x, F + .02, t2z, G, false);
    box(.08, .1, .12, darkWood, x, F + .8, t2z - .2, G, false);                           // chopsticks
    cyl(.02, .02, .1, std('#7A2A1A'), x - .05, F + .795, t2z + .22, 8, G, false); cyl(.02, .02, .1, std('#E8E2D2'), x + .02, F + .795, t2z + .22, 8, G, false);
    roundStool(x - .6, t2z, Math.PI / 2); roundStool(x + .6, t2z, -Math.PI / 2);       // facing each other across the table
    if (ti === 0) cyl(.035, .03, .1, glassM, x + .15, F + .795, t2z, 10, G, false);
    if (ti === 1) RAMEN.pairTable = { x, z: t2z, y: F + .745, seat: F + .52 };   // さき and りょう eat here at night (368989)
    cyl(.006, .006, H - 2.15, std('#222'), x, (H + 2.15) / 2, t2z, 4, G, false);
    mesh(new THREE.ConeGeometry(.22, .16, 18, 1, true), shadeM, x, 2.1, t2z, G, false);
    mesh(new THREE.SphereGeometry(.06, 10, 8), bulb, x, 2.02, t2z, G, false);
  });

  // ---------- on the walls and in the corners
  const poster = (t, x, z, w, h, ry, info, y = 2.05) => sign({ tex: t, w, h, frameColor: '#3A2618', day: .3, night: .45 }, x, y, z, ry, info);
  poster(T.osusume, fx + 3.1, zb - .03, .9, .68, Math.PI, hint.osusumeMiso, 2.2);
  poster(T.beer, fx + 5.25, zb - .03, .45, .6, Math.PI, hint.namaBiru, 2.2);
  poster(T.fuji, fx + 1.4, za + .03, .6, .8, 0, hint.fuji);
  // a shelf on the back wall: maneki-neko, daruma, a plant; an old TV on a bracket in the corner
  { const sz = zf + 3.0, sx = xb - .14;
    box(.26, .04, 1.0, darkWood, sx, 2.3, sz, G);
    for (const dz of [-.4, .4]) box(.2, .12, .03, beamM, sx + .02, 2.23, sz + dz, G, false);
    manekiNeko(G, sx - .02, 2.32, sz - .25, -Math.PI / 2, 1.1);
    const da = mesh(new THREE.SphereGeometry(.08, 14, 10), std('#C8322B', { roughness: .35 }), sx, 2.4, sz + .1, G, false); da.scale.y = 1.1;
    mesh(new THREE.CircleGeometry(.045, 14), std('#F4EEDF'), sx - .078, 2.42, sz + .1, G, false).rotation.y = -Math.PI / 2;
    const pp = plantPot(0, 0, 0, .45); pp.position.set(sx, 2.32, sz + .38); G.add(pp); }
  { const x = xb - .45, z = zb - .45, tv = group(x, 2.6, z, -Math.PI * .75); G.add(tv);
    box(.55, .42, .45, std('#D9D2C0', { roughness: .5 }), 0, 0, 0, tv);
    mesh(new THREE.PlaneGeometry(.38, .3), glowMat(null, null, .5, 1.0, { color: '#9FB8B0', emissive: 0x9fd0c0 }), -.04, .01, .226, tv, false);
    box(.08, .3, .08, metal('#3A3D44'), 0, -.36, -.1, tv, false); }
  // water server against the back wall, with glasses and the self-service sign
  { const x = xb - .25, z = zf + 1.7;
    box(.36, 1.0, .4, std('#ECEDEA', { roughness: .4 }), x, F + .5, z, G);
    box(.38, .04, .42, steelDark, x, F + 1.02, z, G, false);
    cyl(.14, .14, .4, glassM, x, F + 1.25, z, 14, G, false);
    box(.06, .04, .04, std('#2F6FB8'), x - .19, F + .72, z - .08, G, false); box(.06, .04, .04, std('#D8433F'), x - .19, F + .72, z + .08, G, false);
    for (let i = 0; i < 4; i++) cyl(.032, .028, .09, glassM, x - .08 + Math.floor(i / 2) * .1, F + 1.09, z - .05 + (i % 2) * .1, 10, G, false);
    sign({ lines: [{ t: 'お水は', size: .3, color: '#3A2A22' }, { t: 'セルフサービス', size: .22, color: '#2F6FB8' }], w: .5, h: .36, bg: '#FFF8EC', fg: '#3A2A22', frameColor: '#6E4F3E' }, xb - .02, 1.95, z, -Math.PI / 2, hint.omizu); }
  // beer crates and a plant in the nook by the window
  for (let i = 0; i < 3; i++) { const c = group(fx + .45 + (i === 1 ? .48 : 0), F + (i === 2 ? .31 : 0), za + .35); G.add(c); box(.46, .3, .34, std(pick(['#3E6FA8', '#C8322B', '#3E6FA8'])), 0, .15, 0, c); for (let k = 0; k < 6; k++) cyl(.04, .04, .3, std('#3A2418'), -.15 + (k % 3) * .15, .38, -.08 + Math.floor(k / 3) * .16, 6, c, false); }
  { const pp = plantPot(0, 0, 0, .9); pp.position.set(fx + .45, F, za + 1.1); G.add(pp); }
  // paper menu strips (短冊) along the back wall, over the water server
  [['唐揚げ', '450円', 'karaage'], ['枝豆', '300円', 'edamame'], ['味玉', '100円', 'ajitama'], ['メンマ', '150円', 'menma'], ['半ライス', '100円', 'hanRaisu'], ['ウーロン茶', '250円', 'oolong']]
    .forEach(([name, price, h], i) => sign({ tex: T.tag(name, price, true), w: .24, h: .72, frame: false, day: .3, night: .5 }, xb - .02, 2.55, zf + .35 + i * .38, -Math.PI / 2, hint[h]).rotation.z = (i % 2 ? .03 : -.03));
  // a glass-door drinks fridge against the back wall, lit inside
  { const x = xb - .33, z = zb - 2.5, w = .72;
    const fg = group(x, F, z, -Math.PI / 2); G.add(fg);                  // in here the door faces +z
    const cab = std('#2A2E36', { roughness: .4, metalness: .3 });                // a hollow cabinet, so the bottles show through the glass
    box(w, 1.85, .06, cab, 0, .925, -.27, fg); box(w, .25, .6, cab, 0, .125, 0, fg); box(w, .2, .6, cab, 0, 1.75, 0, fg);
    for (const sx of [-1, 1]) box(.05, 1.85, .6, cab, sx * (w / 2 - .025), .925, 0, fg);
    box(w - .1, 1.4, .02, glowMat(null, null, .7, 1.1, { color: '#F4FAFF', emissive: 0xe8f4ff }), 0, .95, -.23, fg, false);   // the lit back of the inside
    for (let r = 0; r < 4; r++) {
      const y = .35 + r * .36;
      box(w - .12, .02, .45, std('#C9CED4', { metalness: .5, roughness: .3 }), 0, y, .05, fg, false);
      for (let k = 0; k < 6; k++) { const c = pick(['#2E7D32', '#8B4A1C', '#E8A92E', '#F4F1EA', '#2F6FB8', '#C8322B']); cyl(.03, .03, r === 3 ? .14 : .24, std(c, { roughness: .3 }), -.25 + k * .1, y + (r === 3 ? .08 : .13), .12, 10, fg, false); }
    }
    box(w - .06, 1.5, .02, glassM, 0, 1.0, .31, fg, false);
    for (const y of [.25, 1.75]) box(w, .06, .04, std('#3A3D44'), 0, y, .31, fg, false);
    box(.03, .5, .04, steel, w / 2 - .08, 1.0, .34, fg, false);
    sign({ lines: [{ t: 'ドリンク', size: .55, color: '#FFFFFF' }], w: w - .04, h: .2, bg: '#C8322B', fg: '#FFF', frame: false, day: .6, night: 1.0 }, 0, 1.97, .31, 0, hint.drink, fg); }
  // a stack of beer crates next to the fridge
  for (let i = 0; i < 3; i++) { const c = group(xb - .3, F + i * .31, zb - 3.35 + (i === 1 ? .04 : 0), -Math.PI / 2 + (i - 1) * .08); G.add(c); box(.46, .3, .34, std(['#C8322B', '#3E6FA8', '#E8C540'][i]), 0, .15, 0, c); for (let k = 0; k < 6; k++) cyl(.04, .04, .3, std('#3A2418'), -.15 + (k % 3) * .15, .38, -.08 + Math.floor(k / 3) * .16, 6, c, false); }
  // a tall plant in the corner under the TV
  { const pp = plantPot(0, 0, 0, 1.3); pp.position.set(xb - .35, F, zb - 1.25); G.add(pp); }
  RAMEN.xMax = xb - .4;

  // ---------- warm light inside
  for (const [x, z] of [[fx + 2.4, dz], [fx + 5.5, zf + 1.4]]) { const l = new THREE.PointLight(0xffc890, 4, 9, 1.3); l.position.set(x, H - .5, z); scene.add(l); }
  requestAnimationFrame(ramenTick);
}

// the steam over the pots drifts up and fades, only while you are near enough to see it
let _ramenLast = 0;
function ramenTick(now) {
  requestAnimationFrame(ramenTick);
  const dt = Math.min(.05, (now - (_ramenLast || now)) / 1000); _ramenLast = now;
  const near = Math.abs(player.pos.z - (RAMEN.za + RAMEN.zb) / 2) < 14 && player.pos.x > -2;
  for (const s of RAMEN.steam) {
    s.m.visible = near; if (!near) continue;
    s.d = (s.d + dt * .35) % 1;
    const k = s.d, a = s.d * 20 + s.z * 7;
    s.m.position.set(s.x + Math.sin(a) * s.r * .4 * k, s.y + k * .9, s.z + Math.cos(a * .7) * s.r * .4 * k);
    s.m.scale.setScalar(.6 + k * 2.2);
    s.m.material.opacity = .28 * Math.sin(k * Math.PI);
  }
}
