// ================================================================ ラーメン 一番 (walk-in)
// The ramen shop on the right side of the street, between the office block (z -12) and the tall block (z -22).
// From the street it keeps its old wafu front (lattice, noren, red lanterns, the menu board: wafuFront in 120).
// Inside, x runs from the street wall (6) to the kitchen's back wall, z from -22 to -12:
//   the door, a wooden 引き戸 you open yourself, in the middle of the front, the 券売機 just inside to the right,
//   a table for four on the left, a table for two and the water server on the right,
//   a long wooden counter with eight stools, and the open kitchen behind it with its pots of soup.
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
  wallSet(xb - fx, (fx + xb) / 2, za - .1, 0);
  wallSet(xb - fx, (fx + xb) / 2, zb + .1, Math.PI);
  // the kitchen's back wall: white tiles to 2.1 m, plaster above
  box(.2, 2.1 - F, zb - za + .2, std('#ffffff', { map: tex(T.kTile, (zb - za) / .5, (2.1 - F) / .5), roughness: .25 }), xb + .1, (2.1 + F) / 2, zc, G);
  box(.2, H - 2.1, zb - za + .2, plaster, xb + .1, (2.1 + H) / 2, zc, G);

  // ---------- the street wall, from inside: plaster with lattice windows, the door in the middle
  const DW = 1.05, d0 = dz - DW, d1 = dz + DW;
  const outWall = std(shade('#EFE6D6', .95));
  for (const [a, b] of [[za - .1, d0], [d1, zb + .1]]) {
    const len = b - a, m = (a + b) / 2;
    box(.16, H, len, [plaster, outWall, plaster, plaster, plaster, plaster], fx + .08, H / 2, m, G);
    box(.04, .95, len, std('#ffffff', { map: tex(T.wainscot, Math.max(1, Math.round(len / .9)), 1) }), fx + .18, F + .475, m, G, false);
    box(.06, .06, len, beamM, fx + .19, F + .97, m, G, false);
    // a lattice window lit by the street, in a dark frame, with a sill; away from the door (the ticket machine stands there)
    const ww = 1.6, m2 = a < dz ? a + .35 + ww / 2 : b - .35 - ww / 2, lt = latticeTex.clone(); lt.needsUpdate = true; lt.repeat.set(ww / 1.6, 1);
    const win = mesh(cardGeo, glowMat(lt, lt, .45, .2, { roughness: .8 }), fx + .165, 1.85, m2, G, false); win.rotation.y = Math.PI / 2; win.scale.set(ww, 1.2, 1);
    for (const y of [1.22, 2.48]) box(.06, .06, ww + .1, beamM, fx + .19, y, m2, G, false);
    for (const z of [m2 - ww / 2, m2 + ww / 2]) box(.06, 1.3, .06, beamM, fx + .19, 1.85, z, G, false);
    box(.14, .04, ww + .1, beamM, fx + .22, 1.2, m2, G, false);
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
    sign({ lines: [{ t: '食券を', size: .3, color: '#B8322B' }, { t: 'お買い求めください', size: .2, color: '#3A2A22' }], w: .8, h: .42, bg: '#FFF8EC', fg: '#3A2A22', frameColor: '#6E4F3E' }, fx + .2, 2.4, mz, Math.PI / 2, hint.shokken);
  }

  // ---------- the counter: a long wooden counter with a raised ledge on the kitchen side, eight stools
  const cx = fx + 4.9, cz0 = za - .1, cz1 = zb + .1, clen = cz1 - cz0;    // cx: the customers' face of the counter
  const topM = std('#ffffff', { map: tex(T.hinoki, clen / 2.5, 1), roughness: .4 });
  const frontM = std('#ffffff', { map: tex(T.slats, clen / 1.2, 1), roughness: .7 });
  box(.7, .86, clen, [darkWood, frontM, darkWood, darkWood, darkWood, darkWood], cx + .35, F + .43, zc, G);
  box(.84, .06, clen, topM, cx + .3, F + .89, zc, G);
  box(.3, .3, clen, [darkWood, frontM, darkWood, darkWood, darkWood, darkWood], cx + .58, F + 1.07, zc, G);
  box(.36, .04, clen, topM, cx + .58, F + 1.24, zc, G);
  box(.05, .05, clen - .4, steelDark, cx - .05, F + .25, zc, G, false);                 // foot rail
  const stoolM = std('#ffffff', { map: tex(T.hinoki, .5, .5), roughness: .5 }), legM = std('#6E4A30');
  const stool = (x, z, top = .62) => {
    const s = group(x, F, z); G.add(s);
    cyl(.18, .17, .05, stoolM, 0, top - .025, 0, 18, s);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, l = cyl(.022, .026, top - .05, legM, Math.cos(a) * .12, (top - .05) / 2, Math.sin(a) * .12, 6, s); l.rotation.set(Math.sin(a) * .08, 0, -Math.cos(a) * .08); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const r = box(.18, .02, .02, legM, Math.cos(a + .78) * .1, .22, Math.sin(a + .78) * .1, s, false); r.rotation.y = -a; }
  };
  const nS = 8, sz0 = za + .7, sz1 = zb - .7;
  const stoolZ = [...Array(nS)].map((_, i) => sz0 + (sz1 - sz0) * i / (nS - 1));
  for (const z of stoolZ) { stool(cx - .55, z); addSeat(cx - .55, z, Math.PI / 2, 1.32); }
  // on the ledge between every two seats: chopsticks, the condiments; on the counter: water glasses, a paper menu
  const conds = [['#7A2A1A', 'rayu'], ['#E8E2D2', 'kosho'], ['#3A2418', null], ['#D8C9A0', null]];
  for (let i = 0; i < nS; i += 2) {
    const z = (stoolZ[i] + stoolZ[i + 1]) / 2, x = cx + .58, y = F + 1.26;
    box(.12, .1, .2, darkWood, x, y + .05, z - .12, G, false);
    for (let k = 0; k < 10; k++) box(.006, .2, .006, std('#E6CB98'), x - .03 + (k % 5) * .015, y + .14, z - .2 + Math.floor(k / 5) * .04 + (k % 5) * .02, G, false);
    sign({ lines: [{ t: '割り箸', size: .55, color: '#FFFFFF' }], w: .18, h: .06, bg: '#3A2418', fg: '#FFF', frame: false }, x - .065, y + .05, z - .12, -Math.PI / 2, hint.waribashi);
    conds.forEach(([c, h], k) => {
      const bz = z + .04 + k * .06;
      cyl(.022, .022, .11, std(c, { roughness: .3 }), x, y + .055, bz, 10, G, false);
      cyl(.014, .018, .03, std('#D8433F'), x, y + .125, bz, 8, G, false);
      if (h) sign({ lines: [{ t: h === 'rayu' ? 'ラー油' : 'こしょう', size: .5, color: '#3A2A22' }], w: .09, h: .035, bg: '#FFF8EC', fg: '#3A2A22', frame: false }, x - .025, y + .06, bz, -Math.PI / 2, hint[h]);
    });
  }
  stoolZ.forEach((z, i) => {
    if (i % 3 === 1) { cyl(.035, .03, .1, glassM, cx + .12, F + .97, z + .12, 10, G, false); }
    if (i % 4 === 2) { const pm = box(.2, .004, .28, std('#FFF8EC'), cx + .22, F + .925, z - .05, G, false); pm.rotation.y = .1; }
  });
  // a bowl just made, on the ledge, ready to be handed over
  ramenBowl(G, cx + .58, F + 1.26, stoolZ[3] + .45, 'miso', false);

  // menu tags (木札) hanging from a beam over the counter, a paper lantern every few metres
  box(.1, .12, clen, beamM, cx + .55, 2.98, zc, G, false);
  const tags = [['醤油ラーメン', '780円', 'shoyuRamen'], ['味噌ラーメン', '850円', 'misoRamen'], ['塩ラーメン', '780円', 'shioRamen'], ['とんこつラーメン', '880円', 'tonkotsu'],
                ['つけ麺', '880円', 'tsukemen'], ['替え玉', '150円', 'kaedama'], ['餃子', '380円', 'gyoza'], ['チャーハン', '600円', 'chahan'], ['ライス', '150円', 'raisu'], ['生ビール', '500円', 'namaBiru']];
  const tagZ = i => za + .55 + (zb - za - 1.1) * i / (tags.length - 1);
  tags.forEach(([name, price, h], i) => {
    const z = tagZ(i);
    sign({ tex: T.tag(name, price), w: .3, h: .9, frameColor: '#5A3A26' }, cx + .5, 2.45, z, -Math.PI / 2, hint[h]);
  });
  const lanternM = (text, body, ink) => { const t = T.lantern(text, body, ink); return glowMat(t, t, .6, 1.6, { roughness: .9 }); };
  const lantern = (x, z, m, y = 2.45, r = .2) => {
    cyl(.006, .006, H - y - r * 1.3, std('#222'), x, (H + y + r * 1.3) / 2, z, 4, G, false);
    const l = mesh(new THREE.SphereGeometry(r, 20, 14), m, x, y, z, G, false); l.scale.y = 1.3;
    for (const dy of [r * 1.25, -r * 1.25]) cyl(r * .55, r * .55, .05, std('#1E1A18'), x, y + dy, z, 12, G, false);
  };
  const redL = lanternM('ラーメン', '#C8322B', '#FFFFFF'), whiteL = lanternM('一番', '#F4EEDF', '#B8322B');
  // over the stools, between the tags, so they never hide a tag
  [.5, 3.5, 5.5, 8.5].forEach((k, i) => lantern(cx - 1.0, tagZ(k), i % 2 ? whiteL : redL, 2.6, .18));

  // ---------- the kitchen behind the counter
  const kx0 = cx + .75;
  // work table along the inside of the counter, with bowls lined up and the tare pots
  box(.55, .82, clen - 1.2, steel, kx0 + .32, F + .41, zc - .3, G);
  for (let i = 0; i < 4; i++) ramenBowl(G, kx0 + .3, F + .83, za + 2.4 + i * .3, i === 0 ? 'tonkotsu' : null, false);
  for (let i = 0; i < 3; i++) cyl(.07, .07, .12, steelDark, kx0 + .3, F + .89, za + 4.0 + i * .2, 12, G, false);
  for (let i = 0; i < 2; i++) box(.3, .02, .2, std('#F2F0E8'), kx0 + .3, F + .84, za + 5.0 + i * .5, G, false);   // cutting boards
  for (let i = 0; i < 18; i++) cyl(.008, .008, .01, std('#6FB040'), kx0 + .26 + rand() * .1, F + .86, za + 5.5 + rand() * .15, 6, G, false);   // chopped green onion
  // along the back wall: the range with three stockpots, the noodle boiler, a sink
  const bx = xb - .38, rz0 = za + .2, rz1 = za + 3.2;
  box(.7, .86, zb - za - 1.6, steel, bx, F + .43, za + (zb - za - 1.6) / 2, G);
  box(.72, .04, zb - za - 1.6, steelDark, bx, F + .88, za + (zb - za - 1.6) / 2, G, false);
  const potM = std('#B9BEC6', { roughness: .25, metalness: .85 });
  [[za + .75, .24, .5, 'tonkotsu'], [za + 1.6, .2, .42, 'shoyu'], [za + 2.4, .18, .36, 'miso']].forEach(([z, r, h, k]) => {
    cyl(r + .03, r + .03, .06, std('#2A2E36'), bx, F + .92, z, 14, G, false);       // burner
    cyl(r, r, h, potM, bx, F + .95 + h / 2, z, 20, G);
    const top = mesh(new THREE.CircleGeometry(r - .01, 20), std('#ffffff', { map: T.broth[k], roughness: .2 }), bx, F + .95 + h - .03, z, G, false); top.rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) box(.03, .03, .08, potM, bx, F + .95 + h - .06, z + s * (r + .03), G, false);
    // steam rising from the pot
    for (let i = 0; i < 6; i++) { const p = mesh(new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }), bx, F + .95 + h, z, scene, false); p.userData.noCollide = true; dynamic.add(p); RAMEN.steam.push({ m: p, x: bx, y: F + .95 + h, z, r, d: i / 6 }); }
  });
  // ladle in the big pot
  { const l = cyl(.008, .008, .5, steel, bx + .08, F + 1.55, za + .75, 6, G, false); l.rotation.z = -.4; }
  // the noodle boiler with its baskets (てぼ)
  { const z = za + 3.6;
    box(.62, .1, .8, steelDark, bx, F + .93, z, G);
    const water = mesh(new THREE.PlaneGeometry(.5, .66), std('#DCE8E6', { roughness: .1, metalness: .1 }), bx, F + .985, z, G, false); water.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 4; i++) { const tz = z - .24 + i * .16; cyl(.06, .05, .16, std('#A9AEB6', { roughness: .4, metalness: .6, wireframe: true }), bx - .05, F + 1.0, tz, 10, G, false); const hnd = box(.3, .015, .015, steel, bx - .3, F + 1.1, tz, G, false); hnd.rotation.z = .3; }
    for (let i = 0; i < 5; i++) { const p = mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false }), bx, F + 1.0, z, scene, false); p.userData.noCollide = true; dynamic.add(p); RAMEN.steam.push({ m: p, x: bx, y: F + 1.0, z, r: .25, d: i / 5 }); }
  }
  // a sink at the far end, and the stack of clean bowls next to it
  { const z = za + 5.4; box(.5, .05, .7, steelDark, bx, F + .9, z, G, false); cyl(.015, .015, .3, steel, bx + .25, F + 1.05, z, 6, G, false);
    for (let s = 0; s < 3; s++) for (let k = 0; k < 6; k++) cyl(.115, .06, .075, std('#ffffff', { map: T.bowl, roughness: .3 }), bx - .05, F + .93 + k * .04, z + .55 + s * .26, 18, G, false); }
  // a hood over the range
  box(.9, .5, rz1 - rz0 + .2, steel, xb - .45, 2.75, (rz0 + rz1) / 2, G, false);
  box(.95, .06, rz1 - rz0 + .26, steelDark, xb - .47, 2.48, (rz0 + rz1) / 2, G, false);
  // shelves on the tiled wall: bowls, jars, a radio
  for (const y of [1.95, 2.4]) {
    box(.3, .03, zb - za - 5.4, steel, xb - .15, y, za + 4.0 + (zb - za - 5.4) / 2, G, false);
    for (let z = za + 4.2; z < zb - 1.6; z += range(.25, .35)) {
      const t = rand();
      if (t < .45) for (let k = 0; k < 4; k++) cyl(.1, .055, .07, std('#ffffff', { map: T.bowl, roughness: .3 }), xb - .15, y + .05 + k * .035, z, 16, G, false);
      else if (t < .75) cyl(.05, .05, .16, std(pick(['#E8D9B0', '#9A5A2A', '#E0C060', '#C8322B']), { roughness: .4 }), xb - .15, y + .095, z, 10, G, false);
      else box(.1, .08, .14, std(pick(['#F4F1EA', '#D8433F', '#2F6FB8'])), xb - .15, y + .055, z, G, false);
    }
  }
  // the doorway to the back, behind an indigo noren
  { const z = zb - .75;
    mesh(new THREE.PlaneGeometry(1.0, 2.1), std('#1A1410'), xb - .005, F + 1.05, z, G, false).rotation.y = -Math.PI / 2;
    for (const s of [-1, 1]) box(.08, 2.15, .08, beamM, xb - .04, F + 1.075, z + s * .54, G, false);
    box(.04, .04, 1.1, beamM, xb - .1, 2.28, z, G, false);
    const nm = std('#ffffff', { map: T.noren, side: THREE.DoubleSide, roughness: .9 });
    for (let i = 0; i < 3; i++) { const q = mesh(new THREE.PlaneGeometry(.34, .8), nm, xb - .12, 1.86, z - .34 + i * .34, G, false); q.rotation.y = -Math.PI / 2; q.geometry = q.geometry.clone(); const uv = q.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + 2 - i) / 3); }
  }
  // kitchen ceiling lights
  const fluo = glowMat(null, null, 1.1, 1.7, { color: '#F6F9FF', emissive: 0xf2f6ff });
  for (const z of [za + 2, zc + 1.5]) { box(.24, .05, 1.3, std('#E9E9E6'), kx0 + 1.1, H - .03, z, G, false); box(.14, .03, 1.2, fluo, kx0 + 1.1, H - .065, z, G, false); }
  // the shop's name on a wooden board high on the kitchen wall
  sign({ lines: [{ t: 'ラーメン 一番', size: .56, color: '#2A1C14', font: '"Klee One"', weight: 600 }], w: 1.7, h: .5, bg: '#E6CB98', fg: '#2A1C14', frameColor: '#4A3426' }, xb - .02, 2.9, za + 5.3, -Math.PI / 2, hint.ichiban);

  // ---------- tables: four seats on the left, two on the right
  const tableM = std('#ffffff', { map: tex(T.hinoki, .6, 1), roughness: .45 });
  const table = (x, z, w, d) => {
    box(w, .05, d, tableM, x, F + .7, z, G);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.05, .68, .05, legM, x + sx * (w / 2 - .06), F + .34, z + sz * (d / 2 - .06), G);
    // a tray with condiments, chopsticks and napkins
    box(.26, .02, .16, darkWood, x, F + .735, z, G, false);
    box(.08, .1, .14, darkWood, x - .08, F + .79, z, G, false);
    cyl(.02, .02, .1, std('#7A2A1A'), x + .05, F + .795, z - .04, 8, G, false); cyl(.02, .02, .1, std('#E8E2D2'), x + .05, F + .795, z + .04, 8, G, false);
    box(.06, .08, .1, std('#F4F1EA'), x + .1, F + .785, z, G, false);
  };
  const chair = (x, z, tx, tz) => { const ry = Math.atan2(tx - x, tz - z), c = group(x, F, z, ry); G.add(c); woodChair(c, darkWood); addSeat(x, z, ry, 1.15); };
  { const x = fx + 1.7, z = za + 1.45; table(x, z, 1.2, .75);
    for (const sx of [-.3, .3]) { chair(x + sx, z - .65, x + sx, z); chair(x + sx, z + .65, x + sx, z); }
    ramenBowl(G, x - .3, F + .725, z + .18, 'shoyu'); cyl(.035, .03, .1, glassM, x - .05, F + .775, z + .25, 10, G, false); }
  { const x = fx + 1.75, z = zb - .95; table(x, z, .75, .75); chair(x - .6, z, x, z); chair(x + .6, z, x, z); }

  // ---------- on the walls: Mount Fuji, a beer poster, today's special, a shelf with a maneki-neko; the water server
  const poster = (t, x, z, w, h, toZ, info) => sign({ tex: t, w, h, frameColor: '#3A2618', day: .3, night: .45 }, x, 2.05, z, toZ > 0 ? 0 : Math.PI, info);
  poster(T.fuji, fx + 1.6, za + .03, .6, .8, 1, hint.fuji);
  poster(T.beer, fx + 2.6, za + .03, .45, .6, 1, hint.namaBiru);
  poster(T.osusume, fx + 2.9, zb - .03, .9, .68, -1, hint.osusumeMiso);
  { const sx = fx + 1.0, sz = zb - .14;
    box(1.1, .04, .26, darkWood, sx + .2, 2.55, sz, G);
    for (const dx of [-.25, .55]) box(.03, .12, .2, beamM, sx + dx, 2.48, sz + .02, G, false);
    manekiNeko(G, sx, 2.57, sz - .02, Math.PI, 1.1);
    const da = mesh(new THREE.SphereGeometry(.08, 14, 10), std('#C8322B', { roughness: .35 }), sx + .4, 2.65, sz, G, false); da.scale.y = 1.1;   // a daruma
    mesh(new THREE.CircleGeometry(.045, 14), std('#F4EEDF'), sx + .4, 2.67, sz - .078, G, false).rotation.y = Math.PI;
    const pp = plantPot(0, 0, 0, .45); pp.position.set(sx + .7, 2.57, sz); G.add(pp); }
  { const x = fx + 3.7, z = zb - .3;       // water server, glasses, the self-service sign
    box(.4, 1.0, .36, std('#ECEDEA', { roughness: .4 }), x, F + .5, z, G);
    box(.42, .04, .38, steelDark, x, F + 1.02, z, G, false);
    cyl(.14, .14, .4, glassM, x, F + 1.25, z, 14, G, false);
    box(.04, .04, .06, std('#2F6FB8'), x - .08, F + .72, z - .19, G, false); box(.04, .04, .06, std('#D8433F'), x + .08, F + .72, z - .19, G, false);
    for (let i = 0; i < 6; i++) cyl(.032, .028, .09, glassM, x - .12 + (i % 3) * .12, F + 1.09, z - .02 + Math.floor(i / 3) * .1, 10, G, false);
    sign({ lines: [{ t: 'お水は', size: .3, color: '#3A2A22' }, { t: 'セルフサービス', size: .22, color: '#2F6FB8' }], w: .5, h: .36, bg: '#FFF8EC', fg: '#3A2A22', frameColor: '#6E4F3E' }, x, 1.75, zb - .02, Math.PI, hint.omizu); }
  // paper lanterns over the tables
  lantern(fx + 1.7, za + 1.45, whiteL, 2.55, .2);
  lantern(fx + 1.75, zb - .95, redL, 2.55, .2);

  // ---------- warm light inside
  for (const [x, z] of [[fx + 2.0, dz], [cx - .6, dz]]) { const l = new THREE.PointLight(0xffc890, 4, 9, 1.3); l.position.set(x, H - .5, z); scene.add(l); }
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
