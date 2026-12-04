// ================================================================ みなとマート: the goods on the shelves
// Hundreds of small packages, so none of them is a mesh of its own: each is a shape (box, cup, onigiri, bottle card…)
// whose UVs point into one cell of the atlas from 178, put in place and added to a batch; kbFlush() then merges each
// batch into one mesh with no collisions (the shelves under them collide). Used by 179-build-konbini.js.
// The bigger "hero" foods (hamburger, roll cake, pancakes, takoyaki, fruit, the bread bag) are chunky and friendly,
// bold colours on simple rounded shapes, smooth-shaded like the rest of the street.
const KB = { batches: new Map(), geos: new Map(), tagM: null, items: [], rec: null, depth: 0, gate: null };   // gate: while set, products can only be taken when it says so (a closed fridge door)   // tagM: the price-tag material, set by 179
// every product you can pick up (3612-konbini-pickup.js): { name, ry, parts: [{ mat, g, mesh, start, count }] }. Shapes put
// between kbItemBegin and kbItemEnd make one product; after kbFlush each part knows where its vertices sit in the merged mesh,
// so a picked product can be hidden and put back without rebuilding anything. Nested begins (an apple in the bread bag) join the outer one.
// ry: the way its front faces, or null for things you can take from any side
function kbItemBegin(name, ry = null) { if (KB.depth++ === 0) KB.rec = { name, ry, parts: [], gate: KB.gate }; }
function kbItemEnd() { if (--KB.depth === 0) { if (KB.rec.parts.length) KB.items.push(KB.rec); KB.rec = null; } }
const kbItem = (name, ry, put) => { kbItemBegin(name, ry); put(); kbItemEnd(); };
const kbGoodName = cell => KB_GOODS[cell].name + (KB_GOODS[cell].sub ? `（${KB_GOODS[cell].sub}）` : '');
const _kbObj = new THREE.Object3D();

// point every UV of a shape at one atlas cell, projecting along z (the front) or y (the top, for things seen from above).
// 'faces' (boxes): the front shows the whole label, the sides a narrow strip of its left edge and the top a strip of its
// top edge, so a package seen from the side or above still reads as its own little box, not a smear of stretched pixels.
function kbUV(geo, cell, cols, rows, axis = 'z') {
  geo.computeBoundingBox();
  const b = geo.boundingBox, p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, cx = cell % cols, cy = Math.floor(cell / cols), m = .03;
  const fx = i => (p.getX(i) - b.min.x) / (b.max.x - b.min.x || 1), fy = i => (p.getY(i) - b.min.y) / (b.max.y - b.min.y || 1), fz = i => (p.getZ(i) - b.min.z) / (b.max.z - b.min.z || 1);
  for (let i = 0; i < p.count; i++) {
    let u = fx(i), v = axis === 'y' ? 1 - fz(i) : fy(i);
    if (axis === 'faces') {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      if (ax > az && ax > ay) { u = .04 + fz(i) * .2; v = .15 + fy(i) * .7; }
      else if (ay > az) { u = fx(i); v = .8 + fz(i) * .16; }
      else if (n.getZ(i) < 0) u = 1 - u;
    }
    uv.setXY(i, (cx + m + u * (1 - 2 * m)) / cols, 1 - (cy + 1 - m - v * (1 - 2 * m)) / rows);
  }
  return geo;
}
// a shape, made once per size and cell: origin at the bottom centre, the front facing +z
function kbGeo(kind, w, h, d, cell) {
  const key = kind + w.toFixed(3) + h.toFixed(3) + d.toFixed(3) + cell;
  if (KB.geos.has(key)) return KB.geos.get(key);
  let g;
  if (kind === 'box') g = kbUV(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), cell, 8, 8, 'faces');
  else if (kind === 'top') g = kbUV(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), cell, 8, 8, 'y');
  else if (kind === 'cup') g = kbUV(new THREE.CylinderGeometry(w / 2, w * .4, h, 14).translate(0, h / 2, 0), cell, 8, 8);
  else if (kind === 'icecup') g = kbUV(new THREE.CylinderGeometry(w / 2, w * .44, h, 14).translate(0, h / 2, 0), cell, 8, 8, 'y');
  else if (kind === 'drink') g = kbUV(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), cell, 8, 2);
  else if (kind === 'mag') g = kbUV(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), cell, 4, 2);
  else if (kind === 'oni' || kind === 'sand') {   // a rounded triangle (onigiri) or a right-angled wedge (sandwich), d thick
    const s = new THREE.Shape();
    if (kind === 'oni') { const r = w * .12; s.moveTo(-w / 2 + r, 0); s.lineTo(w / 2 - r, 0); s.quadraticCurveTo(w / 2, 0, w / 2 - r * .6, r * 1.1); s.lineTo(r * .6, h - r * 1.1); s.quadraticCurveTo(0, h, -r * .6, h - r * 1.1); s.lineTo(-w / 2 + r * .6, r * 1.1); s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); }
    else { s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0); }
    g = kbUV(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), cell, 8, 8);
  }
  KB.geos.set(key, g); return g;
}
// put a shape (or any geometry) into the batch for its material, at (x, y, z), turned ry, tipped back rx
function kbPut(geo, mat, x, y, z, ry = 0, rx = 0, s = 1) {
  _kbObj.position.set(x, y, z); _kbObj.rotation.set(rx, ry, 0, 'YXZ'); _kbObj.scale.setScalar(s); _kbObj.updateMatrix();
  const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(_kbObj.matrix);
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  (KB.batches.get(mat) || KB.batches.set(mat, []).get(mat)).push(g);
  if (KB.rec) KB.rec.parts.push({ mat, g });
  return g;
}
// merge each batch into a single mesh
function kbFlush(parent) {
  const parts = new Map();   // each product's shapes, so they can find themselves in the merged mesh
  for (const it of KB.items) for (const p of it.parts) if (!p.mesh) parts.set(p.g, p);
  for (const [mat, geos] of KB.batches) {
    const m = new THREE.Mesh(mergeGeometries(geos, false), mat);
    m.userData.noCollide = true; m.receiveShadow = true; parent.add(m);
    let start = 0, pickable = false;
    for (const g of geos) { const p = parts.get(g), n = g.attributes.position.count; if (p) { Object.assign(p, { mesh: m, start, count: n }); pickable = true; } start += n; }
    if (pickable) dynamic.add(m);   // kept whole by mergeStatic, so those vertex ranges stay put
  }
  KB.batches.clear();
}

// ---------------------------------------------------------------- what goes on which shelf: [kind, cell, w, h, d]
const KB_SHELF = {
  bags: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(c => ['box', c, .2, .26, .09]),
  boxes: [10, 11, 12, 13, 14, 15, 17, 18, 19].map(c => ['box', c, .13, .17, .04]),
  small: [15, 16, 17, 10, 11].map(c => ['box', c, .08, .1, .03]),
  cups: [20, 21, 22, 23, 24, 26, 27].map(c => ['cup', c, .11, .1]).concat([['box', 25, .15, .06, .13]]),
  bread: [28, 29, 30, 32, 33].map(c => ['box', c, .15, .14, .05]).concat([['box', 31, .14, .16, .1]]),
  daily: [34, 35, 36, 37, 38, 39, 40, 41].map(c => ['box', c, .12, .16, .06]),
  oni: [42, 43, 44, 45, 46].map(c => ['oni', c, .1, .09, .035]),
  sand: [47, 48].map(c => ['sand', c, .12, .11, .06]),
  bento: [49, 50, 51, 52, 53].map(c => ['top', c, .2, .05, .15]),
  sweets: [54, 55, 56, 57].map(c => ['box', c, .09, .07, .09]),
};
// fill a shelf, a row of facings from a to b along the unit vector (ux, uz), the fronts facing (nx, nz).
// Every package is its own unit, with a gap all round (o.gap side to side), so you can count them and the shelf breathes. Real shelves show the same product
// two or three times side by side, so it goes in short runs, and each facing is that product repeated front to back as far
// as the shelf is deep (o.depth, from the shelf's front edge), but at most o.deep rows (3), like a well-kept shop. Nothing reaches past the shelf's ends
// or back, and the inset keeps the front clear of the price strip. tilt tips them back (onigiri, sandwiches);
// stack puts a second one on top only where both fit under the shelf above.
function kbFillShelf(list, mat, a, b, y, ux, uz, nx, nz, hMax, o = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(nx, nz), inset = o.inset ?? .06, depth = o.depth ?? .4, gap = o.gap ?? .028, tilt = o.tilt || 0;
  let t = .03, prev = null;
  while (true) {
    let item = pick(list);
    for (let i = 0; i < 4 && item === prev && list.length > 1; i++) item = pick(list);   // never the same product twice in a row
    prev = item;
    const [kind, cell, w, h0, d0 = w] = item, h = Math.min(h0, hMax - .01), d = d0;
    const step = d + .02 + h * Math.abs(Math.sin(tilt)), rows = Math.max(1, Math.min(o.deep ?? 3, Math.floor((depth - inset - h * Math.abs(Math.sin(tilt))) / step)));
    const two = o.stack && h * 2 + .006 < hMax - .01, want = 1 + Math.floor(rand() * 3), t0 = t;
    let n = 0;
    for (; n < want && t + w <= len - .03; n++, t += w + gap) for (let k = 0; k < rows; k++) {
      const back = inset + d / 2 + k * step, x = a[0] + ux * (t + w / 2) - nx * back, z = a[1] + uz * (t + w / 2) - nz * back;
      const lift = .003 + d / 2 * Math.abs(Math.sin(tilt));   // tipped back, its back edge would dip into the shelf: lift it to sit on it
      kbItem(kbGoodName(cell), ry, () => kbPut(kbGeo(kind, w, h, d, cell), mat, x, y + lift, z, ry, tilt));
      if (two) kbItem(kbGoodName(cell), ry, () => kbPut(kbGeo(kind, w, h, d, cell), mat, x, y + h + .003 + lift, z, ry, tilt));
    }
    if (!n) break;
    const tc = t0 + (n * (w + gap) - gap) / 2;   // one price tag for the run, centred under it, on the shelf's price rail
    kbTag(kbPriceOf(cell), a[0] + ux * tc, y, a[1] + uz * tc, ry);
  }
}
// a price tag on the rail at a shelf's front edge (x, z on the edge, y the shelf top), facing ry, tipped up like the rail
function kbTag(i, x, y, z, ry) {
  if (!KB.tagM) return;
  const g = KB.geos.get('tag' + i) || KB.geos.set('tag' + i, kbUV(new THREE.PlaneGeometry(.072, .03), i, 4, 4)).get('tag' + i);
  kbPut(g, KB.tagM, x + Math.sin(ry) * .0145, y - .008, z + Math.cos(ry) * .0145, ry, -.45);
}
// drinks behind a fridge door: runs of bottle cards, three deep, each card a bottle, can or carton. The card is wider than
// what is painted on it, so the spacing goes by the painted width, with a clear gap between neighbours; one price tag a run
function kbDrinkRow(mat, z0, z1, x, y, nx, cells, hMax) {
  const ry = nx > 0 ? Math.PI / 2 : -Math.PI / 2;
  let z = Math.min(z0, z1) + .03, c = -1;
  while (true) {
    let nc = pick(cells);
    for (let i = 0; i < 4 && nc === c && cells.length > 1; i++) nc = pick(cells);
    c = nc;
    const d = KB_DRINKS[c], w = d.kind === 'can' ? .075 : d.kind === 'carton' ? .085 : d.kind === 'small' ? .06 : .075, h = Math.min(hMax, d.kind === 'can' || d.kind === 'small' ? .26 : .3) * (d.kind === 'pet' ? 1 : .94);
    const vis = w * 1.7 * (d.kind === 'pet' ? (d.round ? .62 : .56) : d.kind === 'can' ? .6 : d.kind === 'carton' ? .7 : .5), gap = .036, step = vis + gap;
    const want = 2 + Math.floor(rand() * 2), z0r = z;
    let n = 0;
    for (; n < want && z + vis <= Math.max(z0, z1) - .02; n++, z += step)
      for (const k of [0, 1, 2]) kbItem(d.name, ry, () => kbPut(kbGeo('drink', w * 1.7, h, 0, c), k ? mat.userData.back || mat : mat, x - nx * (.06 + k * .11), y + .003, z + vis / 2, ry));   // the rows behind a little darker, in the fridge's shade
    if (!n) break;
    kbTag(kbPriceOf(c, true), x + nx * .06, y, z0r + (n * step - gap) / 2, ry);
  }
}

// ---------------------------------------------------------------- chunky hero foods (each a few cached materials)
const kbM = c => std(c, { roughness: .55 });
function kbBurger(x, y, z, s = 1) {          // bun, lettuce, tomato, patty, cheese, bun
  const P = (geo, c, dy, ry = 0) => kbPut(geo, kbM(c), x, y + dy * s, z, ry, 0, s);
  P(new THREE.CylinderGeometry(.055, .052, .022, 8), '#E2A85A', .011);
  P(new THREE.CylinderGeometry(.062, .062, .008, 8), '#6FB84A', .026);
  P(new THREE.CylinderGeometry(.054, .054, .01, 8), '#E8473A', .034);
  P(new THREE.CylinderGeometry(.056, .056, .02, 8), '#5A3220', .048);
  P(new THREE.BoxGeometry(.085, .005, .085), '#F2C230', .06, .5);
  P(new THREE.SphereGeometry(.058, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .7, 1), '#E2A85A', .063);
}
function kbRollCake(x, y, z, ry = 0, s = 1) {   // a pink roll lying on its side, cream swirl at each end
  kbItemBegin('ロールケーキ');
  const g = new THREE.CylinderGeometry(.05, .05, .16, 10).rotateZ(Math.PI / 2).translate(0, .05, 0);
  kbPut(g, kbM('#F6B8C8'), x, y, z, ry, 0, s);
  for (const e of [-1, 1]) kbPut(new THREE.CylinderGeometry(.036, .036, .004, 10).rotateZ(Math.PI / 2).translate(e * .081, .05, 0), kbM('#FFF6EA'), x, y, z, ry, 0, s);
  kbItemEnd();
}
function kbPancakes(x, y, z, s = 1) {         // a plate, three pancakes, butter, a drip of syrup, berries
  kbItemBegin('パンケーキ');
  kbPut(new THREE.CylinderGeometry(.09, .08, .01, 8), kbM('#FBF8F1'), x, y + .005 * s, z, 0, 0, s);
  for (let i = 0; i < 3; i++) kbPut(new THREE.CylinderGeometry(.06, .062, .018, 8), kbM(i % 2 ? '#D9A04A' : '#E8B868'), x, y + (.019 + i * .019) * s, z, i * .4, 0, s);
  kbPut(new THREE.BoxGeometry(.026, .014, .026), kbM('#F6E08A'), x, y + .075 * s, z, .3, 0, s);
  kbPut(new THREE.CylinderGeometry(.045, .045, .004, 8), kbM('#B8661E'), x, y + .068 * s, z, 0, 0, s);
  for (const [bx, bz, c] of [[.07, .02, '#3E3A8A'], [-.06, .05, '#E8473A'], [.03, -.07, '#3E3A8A']]) kbPut(new THREE.SphereGeometry(.012, 6, 4), kbM(c), x + bx * s, y + .02 * s, z + bz * s);
  kbItemEnd();
}
function kbTakoyaki(x, y, z, ry = 0) {        // a boat tray of six balls with sauce, mayo zigzags and nori
  kbPut(new THREE.BoxGeometry(.16, .015, .1), kbM('#E8DCC0'), x, y + .008, z, ry);
  const c = Math.cos(ry), sn = Math.sin(ry);
  for (let i = 0; i < 6; i++) {
    const lx = -.05 + (i % 3) * .05, lz = -.022 + Math.floor(i / 3) * .044, wx = x + lx * c + lz * sn, wz = z - lx * sn + lz * c;
    kbPut(new THREE.SphereGeometry(.022, 7, 5), kbM('#B8722E'), wx, y + .034, wz);
    kbPut(new THREE.SphereGeometry(.0225, 7, 3, 0, Math.PI * 2, 0, Math.PI / 3), kbM('#5A2E18'), wx, y + .034, wz);
    kbPut(new THREE.BoxGeometry(.03, .003, .004), kbM('#FFF6E0'), wx, y + .056, wz, ry + i);
  }
}
// fruit: smooth, rounded shapes with soft shading, like the rest of the street (no faceted low-poly)
function kbApple(x, y, z, s = 1, c = '#D8382E') {
  kbItemBegin('りんご');
  kbPut(new THREE.SphereGeometry(.04, 18, 14).scale(1, .88, 1), kbM(c), x, y + .035 * s, z, 0, 0, s);
  kbPut(new THREE.SphereGeometry(.012, 10, 6).scale(1, .35, 1), kbM('#A82A22'), x, y + .066 * s, z, 0, 0, s);   // the dip round the stem
  kbPut(new THREE.CylinderGeometry(.0028, .0038, .022, 6).rotateZ(.2), kbM('#6E4022'), x, y + .078 * s, z, 0, 0, s);
  kbPut(new THREE.SphereGeometry(.011, 10, 6).scale(1.4, .25, .7), kbM('#5DAA5E'), x + .011 * s, y + .082 * s, z, x * 7, -.3, s);
  kbItemEnd();
}
function kbBanana(x, y, z, ry) {   // a bunch of three, curved, joined at a short stem, with brown tips
  kbItemBegin('バナナ', ry);
  const c = Math.cos(ry), sn = Math.sin(ry);
  for (let i = 0; i < 3; i++) {
    const sp = (i - 1) * .022, curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.075, .045, sp * .4), new THREE.Vector3(0, -.012, sp * 1.6), new THREE.Vector3(.075, .03, sp));
    const g = new THREE.TubeGeometry(curve, 16, .0135, 10, false), lz = (i - 1) * .004;
    kbPut(g, kbM(i === 1 ? '#F2CE3E' : '#F5D650'), x + lz * sn, y + .012 + (i === 1 ? .006 : 0), z + lz * c, ry);
    for (const [tx, ty, tz] of [[-.075, .045, sp * .4], [.075, .03, sp]]) {
      const px = tx * c + tz * sn, pz = -tx * sn + tz * c;
      kbPut(new THREE.SphereGeometry(.0085, 8, 6), kbM('#6B4A26'), x + px, y + .012 + ty + (i === 1 ? .006 : 0), z + pz, ry);
    }
  }
  kbItemEnd();
}
// a paper bag with a long loaf and some celery sticking out (the ベーカリー end cap)
function kbBreadBag(x, y, z, ry = 0) {
  kbItemBegin('フランスパン', ry);
  const c = Math.cos(ry), sn = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * sn, z - lx * sn + lz * c];
  kbPut(new THREE.BoxGeometry(.2, .26, .13), kbM('#C8A06A'), x, y + .13, z, ry);
  kbPut(new THREE.BoxGeometry(.202, .03, .132), kbM('#B08A56'), x, y + .26, z, ry);
  { const [bx, bz] = at(-.04, 0); const loaf = new THREE.CylinderGeometry(.03, .032, .42, 8).rotateZ(.25); kbPut(loaf, kbM('#C8863A'), bx, y + .3, bz, ry); }
  { const [bx, bz] = at(.05, .02); for (let k = 0; k < 3; k++) kbPut(new THREE.CylinderGeometry(.008, .01, .2, 5).rotateZ(-.15 + k * .12), kbM('#8ACB5A'), bx + k * .01, y + .32, bz, ry); for (let k = 0; k < 3; k++) kbPut(new THREE.SphereGeometry(.03, 12, 8).scale(1, .75, 1), kbM(k % 2 ? '#6FB84A' : '#7FC45A'), bx + (k - 1) * .022, y + .43 + (k % 2) * .015, bz, ry); }
  { const [bx, bz] = at(.04, .07); kbApple(bx, y + .17, bz, 1.1); }
  kbItemEnd();
}
