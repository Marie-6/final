// ================================================================ みなとマート (walk-in konbini)
// The convenience store on the left of the street, under the tall mosaic block, between くらや (z -6) and さくら荘 (z -24).
// From the street: konbiniFront (120) puts the stripe band, the pole sign and the bins outside; here the ground floor
// becomes a real shop behind a glass front, with an automatic door in the middle that opens as you come near.
// Inside, x runs from the street wall (-6) back to the fridges (-16), z from -24 to -6. Coming in, facing the back:
//   left, along the window: the magazine rack, then a stack of baskets by the door;
//   ahead: three gondola aisles running back from the door (bread | cup noodles, snacks | sweets, everyday goods | candy),
//   with end caps facing you (new things, the bakery's bread bag);
//   along the left wall: the open chilled case with onigiri, sandwiches, bento and desserts;
//   along the back wall: sixteen glass fridge doors of drinks; the toilet in the back right corner;
//   right, past the ATM and the copy machine: the counter (レジ) with two registers, the hot-snack warmer, the 肉まん
//   steamer, the oden pot and the self-serve coffee machine; behind it the cigarette wall and two microwaves;
//   an ice-cream freezer in the middle of the queue.
// The clerk at the register and the hot food he sells: 36986-konbini-clerk-talk.js, 36987-konbini-clerk-3d.js.
// Paying for the goods off the shelves comes with Satō-san's breakfast errand on Day 2.
const KONBINI = { fx: 0, za: 0, zb: 0, xb: 0, xMin: 0, dz: 0, panels: [], open: 0, dir: 0, fridge: [] };   // fridge: the glass doors, { g, open, target, x, z } (3612 opens them)
function inKonbini(x, z) { return KONBINI.fx && x < KONBINI.fx - .1 && x > KONBINI.xb && z > KONBINI.za && z < KONBINI.zb; }

function buildKonbini(B) {
  const fx = B.fx, za = Math.min(B.uToZ(0), B.uToZ(B.len)) + .2, zb = Math.max(B.uToZ(0), B.uToZ(B.len)) - .2;
  const X = d => fx - d;                                   // x at depth d into the shop
  const xb = X(10), H = 3.0, WH = B.groundH, F = .16, dz = B.zc;
  const G = new THREE.Group(); scene.add(G);
  const T = konbiniTex(), brand = STORE_BRANDS[0];
  const tex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); return c; };
  const wallM = std('#F3F2EC', { roughness: .85 }), white = std('#F6F6F3', { roughness: .5 }), cream = std('#EFE6CF', { roughness: .6 });
  const steel = std('#C9CED4', { roughness: .3, metalness: .6 }), dark = std('#3A3E46', { roughness: .5 }), shelfM = std('#E9EBEA', { roughness: .45, metalness: .2 });
  const glassM = new THREE.MeshStandardMaterial({ color: '#E4F2F8', transparent: true, opacity: .22, roughness: .05, depthWrite: false });
  const goodsM = new THREE.MeshStandardMaterial({ map: T.goods, roughness: .45 });
  const drinkM = new THREE.MeshStandardMaterial({ map: T.drinks, roughness: .3, alphaTest: .5 });
  drinkM.userData.back = new THREE.MeshStandardMaterial({ map: T.drinks, roughness: .3, alphaTest: .5, color: '#A9AEB6' });   // bottles behind the front row
  drinkM.userData.back.userData.front = drinkM;                        // held in your hand, it's lit like the front row
  const magM = new THREE.MeshStandardMaterial({ map: T.mags, roughness: .5 });
  T.price.wrapS = THREE.RepeatWrapping;
  const priceM = std('#F2F3F1', { roughness: .5 });                    // the plain price rail; the tags go on it one per product (1785 kbTag)
  KB.tagM = new THREE.MeshStandardMaterial({ map: T.tags, roughness: .5 });
  Object.assign(KONBINI, { fx, za, zb, xb, xMin: xb + .4, dz });

  // ---------- the room: checker floor, white tile ceiling with light panels, walls with the store's three stripes
  const fl = mesh(new THREE.PlaneGeometry(fx - xb, zb - za + .2), std('#ffffff', { map: tex(T.floor, (fx - xb) / 1.0, (zb - za) / 1.0), roughness: .22 }), (fx + xb) / 2, F, (za + zb) / 2, G, false); fl.rotation.x = -Math.PI / 2;
  const ce = mesh(new THREE.PlaneGeometry(fx - xb, zb - za + .2), std('#ffffff', { map: tex(T.ceiling, (fx - xb) / .6, (zb - za) / .6) }), (fx + xb) / 2, H, (za + zb) / 2, G, false); ce.rotation.x = Math.PI / 2;
  box(fx - xb + 1, .1, zb - za + .4, wallM, X(5.5), WH - .05, (za + zb) / 2, G);       // the slab up to the floor above
  const depth = 11;                                                                     // the building is 11 m deep
  for (const [z, n] of [[za - .1, 1], [zb + .1, -1]]) box(depth, WH, .2, wallM, X(depth / 2), WH / 2, z, G);   // side walls
  box(depth - 10, WH, zb - za + .4, wallM, X(10 + (depth - 10) / 2), WH / 2, (za + zb) / 2, G);              // back wall (the store room behind)
  const panelM = glowMat(null, null, 1.1, 1.5, { color: '#FFFFFF', roughness: .4 });
  for (let d = 1.4; d < 9.6; d += 2.3) for (let z = za + 1.3; z < zb - .8; z += 2.2) kbPut(new THREE.BoxGeometry(1.2, .03, .32), panelM, X(d), H - .02, z);
  // the stripes, high on the three inner walls
  brand.stripes.forEach((c, i) => {
    const y = 2.52 + i * .1, m = std(c, { roughness: .5 });
    for (const [z, ry] of [[za + .005, 0], [zb - .005, Math.PI]]) kbPut(new THREE.PlaneGeometry(10, .06), m, X(5), y, z, ry);
    kbPut(new THREE.PlaneGeometry(zb - za, .06), m, xb + .005, y, (za + zb) / 2, Math.PI / 2);
  });

  // ---------- the street wall: a low kick plate, tall glass in aluminium frames, the automatic door in the middle
  const DW = 1.0, d0 = dz - DW, d1 = dz + DW, gy0 = .35, gy1 = 2.75;
  const frameM = std('#AEB4BB', { roughness: .35, metalness: .7 });
  for (const [a, b] of [[za - .2, d0], [d1, zb + .2]]) {
    const len = b - a, m = (a + b) / 2;
    box(.16, gy0, len, frameM, fx - .08, gy0 / 2, m, G);
    box(.16, WH - gy1, len, std('#E8EAEC'), fx - .08, (gy1 + WH) / 2, m, G);
    box(.03, gy1 - gy0, len, glassM, fx - .08, (gy0 + gy1) / 2, m, G);
    const n = Math.round(len / 1.6);
    for (let i = 0; i <= n; i++) box(.1, gy1 - gy0, .06, frameM, fx - .08, (gy0 + gy1) / 2, a + len * i / n, G, false);
  }
  for (const z of [d0, d1]) box(.18, gy1, .1, frameM, fx - .08, gy1 / 2, z, G, false);
  box(.16, WH - gy1, 2 * DW, std('#E8EAEC'), fx - .08, (gy1 + WH) / 2, dz, G);
  box(.18, .1, 2 * DW + .1, frameM, fx - .08, gy1, dz, G, false);
  for (const s of [-1, 1]) {   // two glass panels that slide apart
    const PW = DW, p = new THREE.Group(); p.position.set(fx - .1, 0, dz + s * DW / 2); scene.add(p);
    mesh(new THREE.BoxGeometry(.03, gy1 - F - .1, PW - .08), glassM, 0, (gy1 + F) / 2, 0, p, false);
    for (const y of [F + .06, gy1 - .06]) mesh(new THREE.BoxGeometry(.06, .1, PW), frameM, 0, y, 0, p, false);
    for (const zz of [-PW / 2 + .03, PW / 2 - .03]) mesh(new THREE.BoxGeometry(.06, gy1 - F, .06), frameM, 0, (gy1 + F) / 2, zz, p, false);
    const ad = mesh(new THREE.PlaneGeometry(.42, .1), std('#ffffff', { map: autoDoorTex() }), .035, 1.05, 0, p, false); ad.rotation.y = Math.PI / 2;
    p.traverse(o => { if (o.isMesh) { dynamic.add(o); o.userData.noCollide = true; } });
    KONBINI.panels.push({ g: p, home: dz + s * DW / 2, dir: s, slide: PW - .08 });
  }
  box(.04, .012, 2 * DW, dark, fx - .1, F + .006, dz, G, false).userData.noCollide = true;   // the door track
  { const mat = mesh(new THREE.PlaneGeometry(1.3, 1.8), std('#4A5058', { roughness: .95 }), X(.9), F + .004, dz, G, false); mat.rotation.x = -Math.PI / 2; mat.userData.noCollide = true; }
  sign({ lines: [{ t: 'いらっしゃいませ', size: .55, color: brand.stripes[1] }], w: 1.3, h: .22, bg: '#FFFFFF', fg: brand.stripes[1], frame: false, double: true }, fx - .25, 2.88, dz, -Math.PI / 2, hint.irasshai, G);

  // ---------- shelf helpers
  // the price rail on a shelf's front edge (y given 3 cm under the shelf top): tipped up toward you and a little proud of
  // the edge, so the tags show over the goods below and are never hidden under the shelf lip
  const priceStrip = (len, x, y, z, ry) => { const g = new THREE.PlaneGeometry(len, .035); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 1.6);
    kbPut(g, priceM, x + Math.sin(ry) * .012, y + .022, z + Math.cos(ry) * .012, ry, -.45); };
  const hangSign = (text, info, x, z, ry, w = 1.6, bg = brand.stripes[1]) => {
    sign({ lines: [{ t: text, size: .55, color: '#FFFFFF' }], w, h: .34, bg, fg: '#FFFFFF', frame: false, double: true, day: .5, night: .9 }, x, 2.45, z, ry, info, G);
    for (const k of [-1, 1]) { const ox = Math.cos(ry) * k * w * .4, oz = -Math.sin(ry) * k * w * .4; cyl(.004, .004, H - 2.62, dark, x + ox, (H + 2.62) / 2, z + oz, 4, G, false); }
  };

  // ---------- three gondolas, running back from the door, each with an end cap facing the entrance
  const gx0 = X(3.0), gx1 = X(7.0), GD = .9, GH = 1.45, levels = [F + .12, F + .48, F + .82, F + 1.15];
  const gondola = (cz, sideP, sideN, cap) => {
    const L = gx0 - gx1, cx = (gx0 + gx1) / 2;
    box(L, .12, GD, cream, cx, F + .06, cz, G);
    box(L, GH, .05, std('#DADDDA', { roughness: .6 }), cx, F + GH / 2, cz, G);
    box(L + .02, .04, .1, white, cx, F + GH + .02, cz, G);
    for (const [s, list] of [[1, sideP], [-1, sideN]]) {
      const fz = cz + s * (GD / 2);
      levels.forEach((y, i) => {
        if (i) box(L, .025, GD / 2 - .03, shelfM, cx, y - .0125, cz + s * (GD / 4 + .015), G);
        priceStrip(L, cx, y - .03, fz + s * .002, s > 0 ? 0 : Math.PI);
        const hMax = (levels[i + 1] ?? F + GH) - y - .05;
        kbFillShelf(KB_SHELF[list[i]], goodsM, [gx0, fz], [gx1, fz], y, -1, 0, 0, s, hMax, { depth: .41, stack: list[i] === 'cups', inset: .04 });   // each unit on its own, as deep as the shelf
      });
    }
    // the end cap: shelves facing the door, and a POP card on top
    const ex = gx0 + .45;
    box(.45, .12, GD, cream, gx0 + .225, F + .06, cz, G);
    for (const z of [cz - GD / 2 + .02, cz + GD / 2 - .02]) box(.45, GH, .03, std('#DADDDA', { roughness: .6 }), gx0 + .225, F + GH / 2, z, G);
    levels.forEach((y, i) => {
      if (i) box(.42, .025, GD - .06, shelfM, gx0 + .225, y - .0125, cz, G);
      priceStrip(GD - .06, ex + .002, y - .03, cz, Math.PI / 2);
      if (cap.hero && i === 3) return;
      kbFillShelf(KB_SHELF[cap.lists[i]], goodsM, [ex, cz + GD / 2 - .04], [ex, cz - GD / 2 + .04], y, 0, -1, 1, 0, (levels[i + 1] ?? F + GH) - y - .05, { depth: .39, inset: .04 });
    });
    if (cap.hero) cap.hero(ex - .2, levels[3], cz);
    sign({ lines: [{ t: cap.pop, size: .5, color: '#FFFFFF' }], w: .7, h: .26, bg: cap.popBg, fg: '#FFFFFF', frame: false, double: true, day: .4, night: .7 }, gx0 + .06, F + GH + .175, cz, Math.PI / 2, cap.info, G);   // standing on the gondola's end, clear of the hero foods
  };
  const gz = [-9.75, -13.05, -16.35].map(z => dz + (z + 15));       // centred on the door at z -15
  gondola(gz[0], ['bread', 'bread', 'bread', 'sweets'], ['cups', 'cups', 'cups', 'cups'],
    { lists: ['bread', 'bread', 'bread'], pop: 'おすすめ', popBg: '#E8A33A', info: hint.kbOsusume, hero: (x, y, z) => { kbBreadBag(x, y, z - .18, Math.PI / 2); kbPancakes(x, y, z + .2, 1.2); } });
  gondola(gz[1], ['bags', 'bags', 'bags', 'bags'], ['boxes', 'boxes', 'boxes', 'small'],
    { lists: ['bags', 'bags', 'boxes', 'boxes'], pop: '新発売', popBg: '#E8473A', info: hint.kbShinhatsubai });
  gondola(gz[2], ['daily', 'daily', 'daily', 'daily'], ['small', 'boxes', 'small', 'small'],
    { lists: ['cups', 'cups', 'boxes'], pop: 'おすすめ', popBg: '#E8A33A', info: hint.kbOsusume, hero: (x, y, z) => { kbRollCake(x, y, z - .2, Math.PI / 2); kbRollCake(x, y, z + .02, Math.PI / 2); kbApple(x, y, z + .24, 1.4); } });
  hangSign('おにぎり・お弁当', hint.kbOnigiri, X(4.2), (gz[0] + zb - .9) / 2 - .2, Math.PI / 2, 1.9);
  hangSign('パン', hint.kbPan, X(6.4), (gz[0] + zb - .9) / 2 - .2, Math.PI / 2, 1.0);
  hangSign('カップめん', hint.kbCupmen, X(4.2), (gz[0] + gz[1]) / 2, Math.PI / 2, 1.5);
  hangSign('お菓子', hint.kbOkashi, X(6.4), (gz[0] + gz[1]) / 2, Math.PI / 2, 1.1);
  hangSign('日用品', hint.kbNichiyo, X(5.2), (gz[1] + gz[2]) / 2, Math.PI / 2, 1.2);

  // ---------- the open chilled case along the left wall: bento on the deck, onigiri and sandwiches tipped toward you
  {
    const cx0 = X(2.4), cx1 = X(8.9), L = cx0 - cx1, cx = (cx0 + cx1) / 2, back = zb, front = zb - .9;
    box(L, .55, .85, white, cx, F + .275, zb - .425, G);
    kbPut(new THREE.PlaneGeometry(L, .1), std(brand.stripes[1]), cx, F + .4, front + .049, Math.PI);
    box(L, 2.15, .08, std('#D7DBDE', { roughness: .4, metalness: .3 }), cx, F + 1.075, back - .04, G);
    for (const x of [cx0, cx1]) box(.05, 2.15, .9, white, x, F + 1.075, zb - .45, G);
    const canopy = glowMat(null, null, .9, 1.3, { color: '#FFFFFF' });
    box(L, .06, .9, white, cx, F + 2.15, zb - .45, G);
    kbPut(new THREE.BoxGeometry(L - .1, .03, .06), canopy, cx, F + 2.1, front + .1);   // the light under the canopy
    sign({ lines: [{ t: 'おにぎり・サンドイッチ・お弁当', size: .5, color: '#FFFFFF' }], w: 2.6, h: .22, bg: brand.stripes[1], fg: '#FFFFFF', frame: false, day: .6, night: 1.0 }, cx, F + 2.0, front - .005, Math.PI, hint.kbOnigiri, G);
    const tiers = [[F + .55, .82, 'bento', 2, 0], [F + .98, .6, 'oni', 3, -.35], [F + 1.32, .5, 'sand', 3, -.3], [F + 1.64, .42, 'sweets', 2, 0]];
    tiers.forEach(([y, dep, list, deep, tilt], i) => {
      const fz = back - .06 - dep, depth = dep - .02;
      if (i) box(L - .1, .025, dep, shelfM, cx, y - .0125, back - .06 - dep / 2, G);
      priceStrip(L - .1, cx, y - .03, fz - .002, Math.PI);
      if (i === 2) {   // onigiri on the left half of the sandwich shelf too: they always run out first
        kbFillShelf(KB_SHELF.sand, goodsM, [cx0 - .05, fz], [cx, fz], y, -1, 0, 0, -1, .3, { deep, depth, tilt, inset: .05 });
        kbFillShelf(KB_SHELF.oni, goodsM, [cx, fz], [cx1 + .05, fz], y, -1, 0, 0, -1, .3, { deep, depth, tilt, inset: .05 });
      } else if (i === 3) {
        kbFillShelf(KB_SHELF.sweets, goodsM, [cx0 - .05, fz], [cx + .6, fz], y, -1, 0, 0, -1, .3, { deep, depth, inset: .05 });
        for (let k = 0; k < 3; k++) kbRollCake(cx + .3 - k * .22, y, fz + .12, 0);
        kbPancakes(cx - .45 - .2, y, fz + .14);
        kbFillShelf(KB_SHELF.sweets, goodsM, [cx - .95, fz], [cx1 + .05, fz], y, -1, 0, 0, -1, .3, { deep, depth, inset: .05 });
      } else kbFillShelf(KB_SHELF[list], goodsM, [cx0 - .05, fz], [cx1 + .05, fz], y, -1, 0, 0, -1, .3, { deep, depth, tilt, inset: .05 });
    });
  }

  // ---------- the drinks: glass fridge doors along the back wall, lit from inside
  {
    const fz0 = za + 4.2, fz1 = zb - .95, n = 16, dw = (fz1 - fz0) / n, fxF = xb + .75, cxF = (xb + fxF) / 2;
    const glow = glowMat(null, null, .45, .7, { color: '#F4F8FF' });
    kbPut(new THREE.PlaneGeometry(fz1 - fz0, 2.0), glow, xb + .02, F + 1.05, (fz0 + fz1) / 2, Math.PI / 2);
    box(.8, .28, fz1 - fz0, dark, cxF, F + .14, (fz0 + fz1) / 2, G);
    box(.8, .4, fz1 - fz0 + .1, white, cxF, F + 2.25, (fz0 + fz1) / 2, G);
    for (const z of [fz0 - .025, fz1 + .025]) box(.8, 2.45, .05, white, cxF, F + 1.22, z, G);
    sign({ lines: [{ t: '飲み物', size: .6, color: '#FFFFFF' }], w: 1.6, h: .32, bg: brand.stripes[1], fg: '#FFFFFF', frame: false, day: .6, night: 1.0 }, fxF + .005, F + 2.25, (fz0 + fz1) / 2, Math.PI / 2, hint.kbNomimono, G);
    const sections = [[12, 13, 14, 15], [12, 13, 14, 15], [9, 11, 10], [9, 10, 11], [6, 7, 8], [6, 7, 8], [2, 5], [2, 5], [0, 1, 3, 4], [0, 1, 3, 4], [0, 1, 4], [1, 3, 0], [6, 8, 7], [9, 8, 7], [2, 5, 6], [0, 1, 2]];
    const sh = [F + .3, F + .66, F + 1.02, F + 1.38, F + 1.74];
    for (const y of sh) box(.66, .015, fz1 - fz0, std('#B8BEC6', { roughness: .4, metalness: .5 }), xb + .38, y - .008, (fz0 + fz1) / 2, G, false);
    // one wall you can't walk through, where the doors are (the doors themselves swing, so they don't collide)
    { const wall = box(.04, 1.8, fz1 - fz0, glassM, fxF + .02, F + 1.15, (fz0 + fz1) / 2, G, false); wall.visible = false; dynamic.add(wall); }
    for (let i = 0; i < n; i++) {
      const a = fz0 + i * dw, b = a + dw;
      // the glass door, hinged on its frame at a, opening out into the shop; the drinks behind it can only be taken while it's open
      const door = { g: new THREE.Group(), open: 0, target: 0, x: fxF + .35, z: (a + b) / 2 };
      door.g.position.set(fxF + .02, F + 1.15, a + .025); G.add(door.g);
      box(.03, 1.75, dw - .05, glassM, 0, 0, (dw - .05) / 2, door.g, false);
      box(.03, .9, .025, steel, .05, 0, dw - .125, door.g, false);                                         // the handle
      door.g.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; dynamic.add(o); } });
      KONBINI.fridge.push(door);
      KB.gate = () => door.open > .6;
      sh.forEach((y, k) => kbDrinkRow(drinkM, a + .04, b - .04, fxF - .1, y, 1, sections[i], (sh[k + 1] ?? F + 2.0) - y - .03));
      KB.gate = null;
      box(.05, 1.8, .05, steel, fxF + .03, F + 1.15, a, G, false);                                        // its frame
    }
    box(.05, 1.8, .05, steel, fxF + .03, F + 1.15, fz1, G, false);
  }

  // ---------- the toilet in the back corner, and the staff door behind the counter
  {
    const tz = za + 2.6, door = std('#DCD6CA', { roughness: .6 });
    box(.06, 2.1, .9, door, xb + .03, F + 1.05, tz, G);
    box(.08, .04, .04, steel, xb + .08, F + 1.0, tz + .32, G, false);
    sign({ lines: [{ t: 'トイレ', size: .6, color: '#FFFFFF' }], w: .6, h: .24, bg: '#2F6FB8', fg: '#FFFFFF', frame: false }, xb + .07, F + 1.7, tz, Math.PI / 2, hint.kbToire, G);
    box(.9, 2.1, .06, door, X(5.9), F + 1.05, za + .03, G);
    sign({ lines: [{ t: '関係者以外立入禁止', size: .5, color: '#FFFFFF' }], w: .8, h: .14, bg: '#C8322B', fg: '#FFFFFF', frame: false }, X(5.9), F + 1.7, za + .07, 0, hint.kbStaff, G);
  }

  // ---------- the counter (レジ): two registers, the hot-snack warmer, the 肉まん steamer, oden, self-serve coffee
  {
    const c0 = X(.6), c1 = X(6.4), L = c0 - c1, cx = (c0 + c1) / 2, cf = za + 2.8, cd = .75, ct = F + 1.0, ccz = cf - cd / 2;
    box(L, 1.0, cd - .05, cream, cx, F + .5, ccz - .025, G);
    box(L + .04, .05, cd + .04, std('#F4F4F0', { roughness: .3 }), cx, ct + .025, ccz, G);
    brand.stripes.forEach((c, i) => kbPut(new THREE.PlaneGeometry(L, .045), std(c, { roughness: .5 }), cx, F + .82 - i * .06, cf - .022, 0));
    box(.06, 1.0, ccz - cd / 2 - za, cream, X(6.45), F + .5, (za + ccz - cd / 2) / 2, G);   // the low gate at the end
    const top = ct + .05;
    const register = x => {
      const r = group(x, top, ccz - .05); G.add(r);
      box(.36, .12, .36, std('#E4E6E8', { roughness: .4 }), 0, .06, 0, r);
      const scr = box(.36, .26, .03, dark, 0, .3, -.12, r); scr.rotation.x = .25;                    // the clerk's screen
      const cs = box(.2, .14, .02, dark, 0, .27, .12, r); cs.rotation.x = -.2;                        // the customer's display
      kbPut(new THREE.PlaneGeometry(.17, .11), glowMat(null, null, .6, .9, { color: '#7FC0E8' }), x, top + .27, ccz + .081, 0, -.2);
      box(.08, .05, .12, dark, .25, .025, .1, r); box(.12, .02, .1, std('#3A3E46'), -.3, .01, .14, r);
    };
    register(X(1.95)); register(X(4.35));
    // the hot-snack warmer: a lit glass case with karaage, croquettes, franks, takoyaki and a hamburger
    {
      const wx = X(3.1), w = .8, warm = glowMat(null, null, .5, .8, { color: '#FFD9A0' });
      box(w, .04, .42, steel, wx, top + .02, ccz, G, false);
      box(w, .04, .42, steel, wx, top + .5, ccz, G, false);
      for (const z of [ccz - .2, ccz + .2]) box(w, .46, .015, glassM, wx, top + .27, z, G, false);
      kbPut(new THREE.BoxGeometry(w - .06, .015, .36), warm, wx, top + .48, ccz);
      box(w - .04, .02, .38, glassM, wx, top + .26, ccz, G, false);
      for (let i = 0; i < 3; i++) { const x = wx - .27 + i * .12; kbPut(new THREE.CylinderGeometry(.04, .03, .05, 10, 1, true), kbM('#FBF8F1'), x, top + .07, ccz + .05); for (let k = 0; k < 4; k++) kbPut(new THREE.SphereGeometry(.02, 10, 7).scale(1, .8, 1), kbM('#B8722E'), x + (k % 2) * .02 - .01, top + .1 + (k >> 1) * .015, ccz + .05 + (k % 2) * .01); }
      for (let i = 0; i < 3; i++) kbPut(new THREE.CapsuleGeometry(.012, .12, 3, 6).rotateZ(Math.PI / 2), kbM('#B8462E'), wx + .2, top + .06 + i * .03, ccz + .08 - i * .02);
      for (let i = 0; i < 3; i++) kbPut(new THREE.SphereGeometry(.035, 8, 5).scale(1.2, .5, 1), kbM('#D9A04A'), wx + .08 + i * .01, top + .3, ccz - .08 + i * .07);
      kbTakoyaki(wx - .18, top + .27, ccz + .02);
      kbBurger(wx + .25, top + .27, ccz + .02, .9);
      sign({ tex: T.hotMenu, w: .8, h: .25, frame: false, day: .4, night: .7 }, wx, top + .66, ccz + .02, 0, hint.kbHotSnack, G);
    }
    // the 肉まん steamer: a little glass box of white buns, misted
    {
      const sx = X(5.2);
      const red = std('#C8322B', { roughness: .5 });
      box(.42, .5, .12, red, sx, top + .25, ccz - .14, G, false);                                        // back, top and bottom
      for (const y of [.02, .48]) box(.42, .04, .36, red, sx, top + y, ccz - .02, G, false);
      box(.42, .02, .3, steel, sx, top + .23, ccz, G, false);                                             // the middle tray
      box(.4, .42, .01, new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: .3, roughness: .2, depthWrite: false }), sx, top + .25, ccz + .155, G, false);   // misted glass
      for (let i = 0; i < 6; i++) kbPut(new THREE.SphereGeometry(.045, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .8, 1), kbM('#FBF8F1'), sx - .1 + (i % 3) * .1, top + .04 + Math.floor(i / 3) * .2, ccz + .05);
      sign({ lines: [{ t: '肉まん', size: .6, color: '#C8322B' }], w: .36, h: .1, bg: '#FFFFFF', fg: '#C8322B', frame: false }, sx, top + .44, ccz + .17, 0, hint.kbNikuman, G);
    }
    // the oden pot at the end of the counter: square compartments of broth, daikon, eggs, konnyaku, chikuwa
    {
      const ox = X(5.9);
      box(.42, .12, .36, steel, ox, top + .06, ccz, G, false);
      kbPut(new THREE.PlaneGeometry(.38, .32).rotateX(-Math.PI / 2), std('#C89A4A', { roughness: .15 }), ox, top + .124, ccz);
      for (let i = 0; i < 8; i++) { const x = ox - .14 + (i % 4) * .095, z = ccz - .08 + Math.floor(i / 4) * .16, k = i % 4;
        kbPut(k === 0 ? new THREE.CylinderGeometry(.03, .03, .03, 10) : k === 1 ? new THREE.SphereGeometry(.022, 8, 6).scale(1, .8, 1.2) : k === 2 ? new THREE.ConeGeometry(.035, .02, 3).rotateX(Math.PI / 2) : new THREE.CylinderGeometry(.015, .015, .08, 8).rotateZ(Math.PI / 2),
          kbM(['#F2E6C8', '#C89A5A', '#8A8A90', '#D9A04A'][k]), x, top + .14, z); }
    }
    // the self-serve coffee machine at the window end, cups stacked beside it
    {
      const mx = X(1.0), m = group(mx, top, ccz); G.add(m);
      box(.38, .62, .38, std('#F2F0EA', { roughness: .35 }), 0, .31, -.02, m);
      box(.3, .25, .02, std('#1E1A18', { roughness: .1 }), 0, .24, .175, m);
      box(.38, .06, .02, std('#C8BFAE'), 0, .52, .18, m);
      cyl(.05, .045, .14, new THREE.MeshStandardMaterial({ color: '#B0D4E4', transparent: true, opacity: .4, roughness: .05, depthWrite: false }), 0, .12, .12, 12, m, false);
      cyl(.042, .04, .07, std('#3A2014'), 0, .085, .12, 12, m, false);
      box(.2, .02, .12, steel, 0, .04, .12, m, false);
      sign({ tex: T.coffee, w: .34, h: .21, frame: false }, mx, top + .78, ccz - .02, 0, hint.kbCoffee, G);
      for (let i = 0; i < 6; i++) kbPut(new THREE.CylinderGeometry(.04, .03, .1, 10, 1, true), kbM('#FBF8F1'), mx + .3, top + i * .014, ccz + .05);
    }
    // a basket of fruit between the coffee and the first register: apples and bananas
    { const bx = X(1.45), bz = ccz + .12;   // a round woven basket (a smooth bowl, open at the top), apples and a banana bunch in it
      const bowl = new THREE.LatheGeometry([[0, 0], [.095, 0], [.115, .012], [.13, .05], [.134, .066], [.128, .068]].map(([r, h]) => new THREE.Vector2(r, h)), 28);
      kbPut(bowl, std('#B8864A', { roughness: .8, side: THREE.DoubleSide }), bx, top + .001, bz);
      kbPut(new THREE.TorusGeometry(.131, .006, 6, 32).rotateX(Math.PI / 2), kbM('#9A6A36'), bx, top + .067, bz);
      // three apples on the bottom, just touching, and one resting in the dip between them; the bananas lie behind the bowl
      for (let i = 0; i < 3; i++) kbApple(bx + Math.cos(i * 2.094) * .05, top + .004, bz + Math.sin(i * 2.094) * .05, 1, i % 2 ? '#E8503A' : '#D8382E');
      kbApple(bx, top + .07, bz, 1, '#D8382E');
      kbBanana(bx, top + .004, bz - .23, 0); }
    // behind the counter: a back counter with two microwaves, and the cigarette wall above it
    {
      const bz = za + .25, bx0 = X(.6), bx1 = X(5.2), bcx = (bx0 + bx1) / 2;
      box(bx0 - bx1, .9, .5, cream, bcx, F + .45, bz, G);
      box(bx0 - bx1, .04, .52, std('#F4F4F0', { roughness: .3 }), bcx, F + .92, bz, G, false);
      for (const x of [X(1.4), X(2.0)]) { box(.5, .3, .38, std('#F2F2EE', { roughness: .35 }), x, F + 1.09, bz, G, false); box(.32, .2, .01, dark, x - .06, F + 1.09, bz + .19, G, false); box(.06, .2, .01, std('#7A8088'), x + .19, F + 1.09, bz + .19, G, false); }
      kbPut(new THREE.PlaneGeometry(2.6, 1.0), std('#ffffff', { map: T.tabako, roughness: .5 }), X(3.6), F + 1.75, za + .01, 0);
      for (let i = 0; i < 5; i++) kbPut(new THREE.BoxGeometry(2.6, .015, .1), steel, X(3.6), F + 1.27 + i * .245, za + .05, 0);
      sign({ lines: [{ t: 'タバコは番号でお伝えください', size: .5, color: '#FFFFFF' }], w: 1.6, h: .12, bg: '#3A3E46', fg: '#FFFFFF', frame: false }, X(3.6), F + 2.36, za + .02, 0, null, G);
    }
    hangSign('レジ', hint.kbReji, X(3.1), cf + .15, 0, .9, '#E8473A');
  }

  // ---------- along the window on the counter side: the ATM and the copy machine
  {
    const az = d0 - 1.3;
    box(.7, 1.45, .8, std('#D9DDE2', { roughness: .4, metalness: .3 }), X(.5), F + .725, az, G);
    box(.02, .3, .4, std('#1E2A3A', { roughness: .2 }), X(.86), F + 1.15, az, G, false);
    sign({ lines: [{ t: 'ATM', size: .6, color: '#FFFFFF' }], w: .5, h: .16, bg: '#2F6FB8', fg: '#FFFFFF', frame: false }, X(.87), F + 1.62, az, -Math.PI / 2, null, G);
    const cz = az - 1.2;
    box(.75, 1.05, 1.0, std('#EEF0F1', { roughness: .4 }), X(.55), F + .525, cz, G);
    box(.6, .04, .8, dark, X(.55), F + 1.07, cz, G, false);
    sign({ lines: [{ t: 'マルチコピー', size: .55, color: '#FFFFFF' }], w: .6, h: .13, bg: brand.stripes[0], fg: '#FFFFFF', frame: false }, X(.93), F + .9, cz, -Math.PI / 2, null, G);
  }

  // ---------- the ice-cream freezer in the queue: a white chest with a glass top
  {
    const ix = X(4.0), iz = za + 4.9, L = 1.5, D = .75;
    box(L, .62, D, white, ix, F + .31, iz, G);
    for (const z of [iz - D / 2, iz + D / 2]) box(L, .2, .04, white, ix, F + .72, z, G);
    for (const x of [ix - L / 2, ix + L / 2]) box(.04, .2, D, white, x, F + .72, iz, G);
    kbPut(new THREE.PlaneGeometry(L, .08), std(brand.stripes[2]), ix, F + .5, iz + D / 2 + .002, 0);
    // inside: seven bins with thin dividers; six of cups, one flavour each in neat rows, and one of boxed bars, two high
    const IW = L - .08, ID = D - .08, bw = IW / 7, x0 = ix - IW / 2, y0 = F + .62;
    for (let k = 1; k < 7; k++) kbPut(new THREE.BoxGeometry(.006, .07, ID), white, x0 + k * bw, y0 + .035, iz);
    for (let k = 0; k < 6; k++) for (let r = 0; r < 6; r++) for (const sx of [-1, 1])
      kbItem(KB_GOODS[58 + k].name + 'アイス', null, () => kbPut(kbGeo('icecup', .082, .06, .082, 58 + k), goodsM, x0 + (k + .5) * bw + sx * .046, y0, iz - ID / 2 + .055 + r * .1));
    for (let r = 0; r < 3; r++) for (let h = 0; h < 2; h++) kbItem('アイスバー（' + KB_GOODS[58 + (r + h * 3) % 6].name + '）', null, () => kbPut(kbGeo('top', .13, .03, .2, 58 + (r + h * 3) % 6), goodsM, x0 + 6.5 * bw, y0 + h * .033, iz - ID / 2 + .11 + r * .215));
    box(L - .06, .015, D - .06, glassM, ix, F + .81, iz, G, false);
    // a flavour card on the freezer's front rim over each bin; tap it to hear it read
    KB_ICE_FLAVOURS.forEach(([t, info, bg], k) => {   // small, so its texture is painted at 8× the usual sharpness
      const o = { lines: [{ t, size: .6, color: '#FFFFFF' }], w: bw - .02, h: .1, bg, fg: '#FFFFFF', frame: false };
      sign({ ...o, tex: signTex({ ...o, w: o.w * 8, h: o.h * 8 }) }, x0 + (k + .5) * bw, F + .72, iz + D / 2 + .024, 0, hint[info], G);
    });
    hangSign('アイス', hint.kbAisu, ix, iz, 0, .9, '#2F6FB8');
  }

  // ---------- by the window on the door's left: the magazine rack, and the baskets by the door
  {
    const rz0 = d1 + .8, rz1 = zb - .9, L = rz1 - rz0, rc = (rz0 + rz1) / 2, rx = X(.42);
    box(.45, .45, L, cream, rx, F + .225, rc, G);
    box(.06, 1.15, L, cream, X(.2), F + .575, rc, G);
    for (let t = 0; t < 2; t++) { const y = F + .45 + t * .36, x = rx - .02 + t * .1; box(.3 - t * .1, .02, L, shelfM, x, y, rc, G, false);
      for (let i = 0; i * .23 + .2 < L; i++) kbItem('ざっし（' + KB_MAGS[(i + t * 3) % 8].name + '）', -Math.PI / 2, () => kbPut(kbGeo('mag', .21, .29, .012, (i + t * 3) % 8), magM, x - .02, y + .01, rz0 + .12 + i * .23, -Math.PI / 2, -.28)); }
    hangSign('雑誌', hint.kbZasshi, X(.9), rc, Math.PI / 2, .7, '#3A3E46');
    const kz = d1 + .35;
    KONBINI.kago = { x: X(.55), z: kz, y: F + .45 };   // the basket stack: take one here (3612-konbini-pickup.js)
    for (let i = 0; i < 6; i++) { const y = F + .02 + i * .07; box(.42, .02, .3, std('#D8382E', { roughness: .5 }), X(.55), y, kz, G, false); }
    box(.44, .3, .32, std('#D8382E', { roughness: .5 }), X(.55), F + .17, kz, G);
    sign({ lines: [{ t: 'かごをどうぞ', size: .5, color: '#FFFFFF' }], w: .44, h: .1, bg: '#D8382E', fg: '#FFFFFF', frame: false }, X(.55), F + .62, kz, Math.PI / 2, hint.kbKago, G);
  }

  // ---------- posters on the inside of the glass, read from the street and from inside
  for (const [t, z, info] of [[T.oden, zb - .9, hint.kbOden], [T.melon, zb - 1.6, hint.kbShinhatsubai]]) sign({ tex: t, w: .46, h: .64, frame: false, double: true, day: .35, night: .6 }, fx - .12, 1.95, z, -Math.PI / 2, info, G);
  sign({ tex: T.wifi, w: .5, h: .19, frame: false, double: true }, fx - .12, 1.4, d0 - .3, -Math.PI / 2, null, G);

  kbFlush(G);

  // ---------- bright, slightly cool light inside (a konbini is the brightest room on the street at night)
  for (const [d, z] of [[3, dz + 4.5], [3, dz - 4.5], [7.5, dz]]) { const l = new THREE.PointLight(0xf4f8ff, 3.5, 11, 1.3); l.position.set(X(d), H - .3, z); scene.add(l); schoolLights.push(l); l.userData.k = 1.1; }
  requestAnimationFrame(konbiniTick);
}

// the automatic door: opens when you come near, with a whoosh and a two-note chime as it opens
let _kbLast = 0;
function konbiniTick(now) {
  requestAnimationFrame(konbiniTick);
  const dt = Math.min(.05, (now - (_kbLast || now)) / 1000); _kbLast = now;
  const K = KONBINI; if (!K.panels.length || typeof player === 'undefined') return;
  const near = (player.fy < 1 && Math.abs(player.pos.x - K.fx) < 2.2 && Math.abs(player.pos.z - K.dz) < 1.6) || !!(K.guestNear && K.guestNear());   // guestNear: a shopper at the door (368965)
  const prev = K.open;
  K.open += ((near ? 1 : 0) - K.open) * Math.min(1, dt * 5);
  for (const p of K.panels) p.g.position.z = p.home + p.dir * K.open * p.slide;
  for (const d of K.fridge) {   // fridge doors swing to where you set them, and close by themselves once you walk away
    if (d.target && !d.hold && Math.hypot(player.pos.x - d.x, player.pos.z - d.z) > 2.6) d.target = 0;   // hold: someone at night is reaching in (3689995)
    d.open += (d.target - d.open) * Math.min(1, dt * 6); d.g.rotation.y = d.open * 1.45;
  }
  const dv = K.open - prev, dir = dv > 1e-4 ? 1 : dv < -1e-4 ? -1 : 0;
  if (dir && dir !== K.dir) {
    sfxAutoDoor(dir > 0);
    if (dir > 0) { sfxLevel('gate'); sfxTone(1318.5, 0, .9, .09, { a: .004 }); sfxTone(1046.5, .32, 1.3, .09, { a: .004 }); }   // ピンポーン
    K.dir = dir;
  }
}
