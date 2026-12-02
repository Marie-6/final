// ---------------------------------------------------------------- the countryside west of town, along the line
// The line goes on west of the town's viaduct (which ends at x = -310) on a lower viaduct with an open parapet, through
// five scenes on the sea side (south, the side the title window faces), from town outward:
//   x  -330..-520  海辺の道  the coast road: black pines, a white guardrail, a bus stop, the seawall
//   x  -540..-770  田んぼ    rice paddies with young rice, a farmhouse with a tiled roof, wooden poles and wires, a scarecrow
//   x  -790..-960  神社      a cedar hill with a red torii at its foot, stone steps and lanterns, a small shrine on top
//   x  -985..-1140 桜の川    a river under the line to the sea, concrete banks, cherry trees, a red footbridge
//   x -1160..-1300 古い町    old wooden houses, a bathhouse chimney, a red post box; then a hill and the 岬トンネル
// Mount Fuji stands far out across the sea, snow-capped, past the fog (it has no fog of its own and is pre-hazed).
// A road bridge over the line at x = -352 and the tunnel hide the title loop's seam (3696). Textures: 2585.
const CTRY = { x0: -1345, x1: -310, r0: -520, r1: -400, low: -7, shore: -280, cove: -530, fuji: null };
// how far below the town viaduct the line runs at x (0 up to the ramp, CTRY.low on the embankment)
CTRY.lowY = x => x <= CTRY.r0 ? CTRY.low : x >= CTRY.r1 ? 0 : CTRY.low * (CTRY.r1 - x) / (CTRY.r1 - CTRY.r0);
// the ramp's slope at x (radians, + rises toward the town), eased in and out over 12 m so the train doesn't snap
CTRY.slope = x => Math.atan2(-CTRY.low, CTRY.r1 - CTRY.r0) * THREE.MathUtils.smoothstep(x, CTRY.r0 - 12, CTRY.r0 + 12) * (1 - THREE.MathUtils.smoothstep(x, CTRY.r1 - 12, CTRY.r1 + 12));
function buildCountryside() {
  const seed0 = seed;
  const T = ctryTex(), Z = VIA.z, S = SEA.shore;
  const flat = (w, d, mat, x, y, z) => { const m = mesh(new THREE.PlaneGeometry(w, d), mat, x, y, z, scene, false); m.rotation.x = -Math.PI / 2; return m; };
  const tiled = (tex, w, d, tile) => { const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / tile, d / tile); return t; };
  // land: grass from the town's edge out west. Out past the coast road the shore runs further south (CTRY.shore), so the
  // scenes have room between the line and the sea (258 builds the seawall and the water to match)
  { const g = (x0, x1, z0, z1) => { const w = x1 - x0, d = z1 - z0; flat(w, d, std('#ffffff', { map: tiled(T.grass, w, d, 6), roughness: 1 }), (x0 + x1) / 2, .006, (z0 + z1) / 2); };
    g(-2520, CTRY.cove, CTRY.shore, 450); g(CTRY.cove, -320, S, 450); }

  // ---- the line: past the town's viaduct it stays up over the coast road, ramps down (x -520..-400), and runs on a
  // low grass embankment through the countryside, so from a seat you see the fields, not just the sky (3696 lowers the
  // train along with it: CTRY.lowY)
  { const C = '#CBCDCC', steel = metal('#8C929A'), wire = std('#2B2D33'), earth = std('#7E9A5C', { roughness: 1 });
    const girderM = concMat(C, 40, .3), slabM = concMat(shade(C, 1.06), 40, .08), bedM = concMat('#8E8C86', 40, .2), railM = metal('#7E848C'), troughM = concMat(shade(C, .8), 40, .05), parM = concMat(C, 40, .28);
    // the deck pieces of one stretch, in a parent (scene, or the ramp's tilted group), at height offset dy
    const deck = (L, cx, dy, parent, low) => {
      if (!low) box(L, 1.3, 6, girderM, cx, 7.4 + dy, 0, parent, false);
      box(L, .25, 6.5, slabM, cx, 8.17 + dy, 0, parent, false);
      box(L, .1, 2.6, bedM, cx, 8.345 + dy, 0, parent, false);
      for (const z of [-.535, .535]) box(L, .14, .07, railM, cx, 8.465 + dy, z, parent, false);
      for (const s of [-1, 1]) {
        if (!low) { box(L, 1.1, .22, parM, cx, 8.85 + dy, s * 3.1, parent, false); box(L, .1, .38, slabM, cx, 9.45 + dy, s * 3.1, parent, false); }
        box(L, .22, .22, troughM, cx, 8.0 + dy + (low ? .3 : 0), s * 3.36, parent, false);
      }
      box(L, .03, .03, wire, cx, 13.45 + dy, 0, parent, false); box(L, .025, .025, wire, cx, 12.65 + dy, 0, parent, false);
      for (const s of [-1, 1]) box(L, .035, .035, wire, cx, 14.5 + dy, s * 3.5, parent, false);
    };
    const mast = (x, dy) => { for (const s of [-1, 1]) box(.26, 6.2, .26, steel, x, 11.4 + dy, Z + s * 3.5, scene, false); box(.2, .34, 7.4, steel, x, 14.35 + dy, Z, scene, false); };
    // high: from the town's viaduct to the top of the ramp
    { const g = group(0, 0, Z); deck(CTRY.r1 - CTRY.x1, (CTRY.r1 + CTRY.x1) / 2, 0, g, false); }
    const colGeo = new THREE.CylinderGeometry(1, 1, 1, 8), colMat = concMat(C, 1.2, 1.1);
    for (const x of [-327, -387]) { mesh(colGeo, colMat, x, 3.37, Z, scene, false).scale.set(.8, 6.75, 1.15); mast(x, 0); }
    // the ramp, tilted
    { const L = CTRY.r1 - CTRY.r0, a = Math.atan2(-CTRY.low, L), g = group((CTRY.r0 + CTRY.r1) / 2, CTRY.low / 2, Z); g.rotation.z = a;
      deck(Math.hypot(L, CTRY.low) + .4, 0, 0, g, false);
      for (const x of [-430, -470, -505]) { const h = 6.75 + CTRY.lowY(x); if (h > .6) mesh(colGeo, colMat, x, h / 2, Z, scene, false).scale.set(.8, h, 1.15); } }
    // low: a grass embankment with the track bed on top, masts every 30 m
    { const L = CTRY.r0 - CTRY.x0, cx = (CTRY.x0 + CTRY.r0) / 2, dy = CTRY.low, g = group(0, 0, Z);
      deck(L, cx, dy, g, true);
      box(L, 1.05, 7, earth, cx, .52, Z, scene, false);
      for (const s of [-1, 1]) { const b = box(L, .9, 3.2, earth, cx, .3, Z + s * 4.6, scene, false); b.rotation.x = s * .32; }
      for (let x = CTRY.r0 - 17; x > CTRY.x0; x -= 30) if (Math.abs(x + 1062) > 10) mast(x, dy);
      // the line crosses the river on a short steel bridge
      for (const s of [-1, 1]) box(18, .9, .3, std('#6E8FA8', { roughness: .5, metalness: .3 }), -1062, 1.9, Z + s * 3.2, scene, false);
    }
  }

  // ---- shared pieces
  const trunkM = std('#5E4636', { roughness: .95 }), barkL = std('#7A6250', { roughness: .95 });
  const pineM = [std('#2C5236', { roughness: .9 }), std('#365F3E', { roughness: .9 })], cedarM = [std('#27432F', { roughness: .9 }), std('#30503A', { roughness: .9 })];
  const leafM = [std('#4E7F3C', { roughness: .9 }), std('#5F9147', { roughness: .9 }), std('#46733A', { roughness: .9 })];
  const sakM = [std('#F6BFD0', { roughness: .9 }), std('#F9D3DF', { roughness: .9 }), std('#EFA9BF', { roughness: .9 }), std('#FBE3EA', { roughness: .9 })];
  // lumpy foliage: icospheres with their points pushed in and out a little (three shapes, shared)
  const lumps = [0, 1, 2].map(() => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + range(-.16, .16); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; });
  const lump = () => pick(lumps);
  const ball = new THREE.SphereGeometry(1, 12, 8), cone = new THREE.ConeGeometry(1, 1, 10);
  const roofGeo = new THREE.CylinderGeometry(1, 1, 1, 3); roofGeo.rotateX(-Math.PI / 2);   // a prism: apex up, ridge along z (base 1.732 wide, 1.5 tall)
  const kawara = std('#ffffff', { map: T.kawara, roughness: .6 }), ridgeM = std('#3A414C', { roughness: .5 }), eaveM = std('#3E2E22', { roughness: .8 });
  const limb = (x0, y0, z0, x1, y1, z1, r, m = trunkM) => {   // a branch from one point to another
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0), c = cyl(r * .7, r, len, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 6, scene, false);
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0).normalize());
  };
  const pine = (x, z, s = 1) => {          // 松: a crooked trunk, branches out to flat tiers of needles
    const lx = range(-1.4, 1.4) * s, lz = range(-.8, .8) * s, mx = x + lx * .5, mz = z + lz * .5, tx = x + lx, tz = z + lz, th = 6.5 * s;
    limb(x, 0, z, mx + range(-.4, .4) * s, th * .55, mz, .32 * s); limb(mx, th * .55, mz, tx, th, tz, .22 * s);
    for (let i = 0; i < 6; i++) {
      const a = rand() * 6.3, r = range(1, 2.4) * s, y = th * range(.55, 1.05), px = tx + Math.cos(a) * r * (i ? 1 : 0), pz = tz + Math.sin(a) * r * (i ? 1 : 0);
      if (i) limb(tx + (px - tx) * .2, y - .3 * s, tz + (pz - tz) * .2, px, y, pz, .07 * s);
      const m = mesh(lump(), pick(pineM), px, y + .25 * s, pz, scene, false); m.scale.set(range(1.4, 2.1) * s, range(.42, .6) * s, range(1.2, 1.9) * s); m.rotation.y = rand() * 3;
    }
  };
  const cedar = (x, z, y = 0, s = 1) => {  // 杉: tall and narrow, in tiers
    cyl(.16 * s, .3 * s, 5 * s, trunkM, x, y + 2.5 * s, z, 6, scene, false);
    for (let i = 0; i < 5; i++) { const w = (2.3 - i * .38) * s, m = mesh(cone, pick(cedarM), x + range(-.15, .15), y + (4 + i * 1.9) * s, z + range(-.15, .15), scene, false); m.scale.set(w, 3.2 * s, w); m.rotation.y = rand() * 3; }
  };
  const sakura = (x, z, s = 1) => {        // 桜: a short trunk splitting into branches, a wide pink crown, petals on the ground
    const h = 2.4 * s; cyl(.22 * s, .34 * s, h, trunkM, x, h / 2, z, 7, scene, false);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + range(-.4, .4), r = range(1.6, 2.6) * s, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, by = h + range(1.2, 2.2) * s;
      limb(x, h - .2, z, bx, by, bz, .14 * s);
      for (let k = 0; k < 3; k++) { const m = mesh(lump(), pick(sakM), bx + range(-1, 1) * s, by + range(-.2, .9) * s, bz + range(-1, 1) * s, scene, false); m.scale.set(range(1.2, 1.8) * s, range(.9, 1.3) * s, range(1.2, 1.8) * s); }
    }
    const top = mesh(lump(), pick(sakM), x, h + 2.6 * s, z, scene, false); top.scale.setScalar(1.8 * s);
    const pet = mesh(new THREE.CircleGeometry(3.6 * s, 14), std('#F7CFDB', { roughness: 1 }), x, .03, z, scene, false); pet.rotation.x = -Math.PI / 2;
  };
  const bush = (x, z, s = 1, y = 0) => { for (let k = 0; k < 3; k++) { const m = mesh(lump(), pick(leafM), x + range(-.6, .6) * s, y + range(.5, .9) * s, z + range(-.6, .6) * s, scene, false); m.scale.set(range(.8, 1.2) * s, range(.6, .9) * s, range(.8, 1.2) * s); } };
  const leafTree = (x, z, s = 1) => {      // a garden or roadside tree
    cyl(.15 * s, .24 * s, 3 * s, trunkM, x, 1.5 * s, z, 6, scene, false);
    for (let k = 0; k < 5; k++) { const m = mesh(lump(), pick(leafM), x + range(-1.4, 1.4) * s, range(3.4, 5) * s, z + range(-1.4, 1.4) * s, scene, false); m.scale.setScalar(range(1.2, 1.8) * s); }
  };
  // a house: walls, a tiled roof with eaves that overhang, a dark ridge cap and fascia; optionally a second storey
  // under its own roof, with a small skirt roof (庇) between the floors; hip = a hipped roof (four slopes)
  const house = (x, z, w, d, h, wallMat, ry = 0, hip = false, storeys = 1) => {
    const g = group(x, 0, z, ry), roof = (W, D, y, isHip) => {
      if (isHip) { const r = mesh(new THREE.ConeGeometry(1, 1, 4), kawara, 0, y + 1.25, 0, g, false); r.rotation.y = Math.PI / 4; r.scale.set((W + 1.8) / 1.414, 2.5, (D + 1.8) / 1.414);
        box(Math.max(.4, W - D + .4), .22, .3, ridgeM, 0, y + 2.45, 0, g, false); }
      else { const rh = 2.1, r = mesh(roofGeo, kawara, 0, y + .5 * rh / 1.5 * 1.5 / 1.5 + rh / 3, 0, g, false); r.scale.set((D + 1.6) / 1.732, rh / 1.5, W + 1.4); r.rotation.y = Math.PI / 2; r.position.y = y + rh / 3;
        box(W + 1.5, .26, .32, ridgeM, 0, y + rh + .02, 0, g, false); }
      box(W + .2, .16, D + .2, eaveM, 0, y - .02, 0, g, false);
    };
    box(w, h, d, wallMat, 0, h / 2, 0, g, false);
    if (storeys > 1) {
      const sk = mesh(roofGeo, kawara, 0, h + .2, 0, g, false); sk.scale.set((d + 1.4) / 1.732, .45 / 1.5, w + .9); sk.rotation.y = Math.PI / 2;   // the skirt roof
      box(w * .85, h * .8, d * .8, wallMat, 0, h + h * .4, 0, g, false);
      roof(w * .85, d * .8, h * 1.8, hip);
    } else roof(w, d, h, hip);
    if (rand() < .6) box(.8, .55, .3, std('#E8E8E4'), range(-w / 3, w / 3), .5, d / 2 + .18, g, false);    // an AC unit
    return g;
  };
  const blockWall = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), b = box(len, 1.2, .15, std('#B8B7B0', { roughness: .95 }), (x0 + x1) / 2, .6, (z0 + z1) / 2, scene, false); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); };
  const poleM = std('#8A8478'), armM = std('#5A4A3A'), insM = std('#E8E6E0');
  const pole = (x, z, h = 8.5) => {         // 電柱: a concrete pole, crossarms with insulators, a transformer, a step bolt or two
    cyl(.14, .19, h, poleM, x, h / 2, z, 8, scene, false);
    for (const y of [h - .4, h - 1.1]) { box(1.8, .1, .1, armM, x, y, z, scene, false); for (const dx of [-.7, 0, .7]) cyl(.05, .05, .14, insM, x + dx, y + .12, z, 6, scene, false); }
    if (rand() < .45) { cyl(.3, .3, .8, std('#A5AAB0'), x + .38, h - 2.3, z, 10, scene, false); box(.1, .5, .1, armM, x + .2, h - 2.3, z, scene, false); }
    for (let y = 2; y < h - 2; y += .9) box(.22, .03, .03, std('#55595F'), x + (y % 1.8 > .9 ? .17 : -.17), y, z, scene, false);
  };
  const wires = (pts, h = 8) => {          // power lines between poles, sagging a little
    const m = std('#2B2D33');
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
      for (const [dy, dz] of [[-.28, -.55], [-.28, .55], [-.98, 0]]) for (let k = 0; k < 4; k++) {
        const t0 = k / 4, t1 = (k + 1) / 4, sag = t => -1.1 * 4 * t * (1 - t);
        const x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0 + dz, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1 + dz;
        limb(x0, h + dy + sag(t0), z0, x1, h + dy + sag(t1), z1, .012, m);
      }
    }
  };
  const sign = (lines, bg, fg, w, h, x, y, z, ry = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map: T.board(lines, bg, fg) }), x, y, z, scene, false); m.rotation.y = ry; return m; };
  // small things you see along every country road
  const vending = (x, z, ry = 0, col = '#D6402F') => {    // 自販機, its front lit
    const g = group(x, 0, z, ry); box(1, 1.8, .75, std(col, { roughness: .5 }), 0, .9, 0, g, false);
    box(.86, 1.0, .02, std('#ffffff', { map: T.vend, emissive: 0xffffff, emissiveMap: T.vend, emissiveIntensity: .35 }), 0, 1.15, .385, g, false);
    box(.6, .14, .04, std('#2A2C33'), 0, .3, .39, g, false);
  };
  const mirror = (x, z, ry = 0) => {        // カーブミラー: an orange pole, a round convex mirror
    const g = group(x, 0, z, ry), o = std('#F08C2E', { roughness: .5 });
    cyl(.05, .05, 3, o, 0, 1.5, 0, 8, g, false); const rim = mesh(new THREE.TorusGeometry(.42, .05, 6, 20), o, 0, 3.1, .08, g, false);
    mesh(new THREE.CircleGeometry(.42, 20), std('#A9C4D8', { roughness: .1, metalness: .6 }), 0, 3.1, .1, g, false);
  };
  const keiTruck = (x, z, ry = 0) => {      // 軽トラ: the little white farm truck
    const g = group(x, 0, z, ry), wh = std('#F2F2EE', { roughness: .45 }), dk = std('#22252B');
    box(1.4, 1.1, 1.3, wh, .95, .9, 0, g, false); box(.05, .5, 1.1, std('#3A4A5C', { roughness: .2 }), 1.66, 1.15, 0, g, false);
    box(2, .35, 1.4, wh, -.75, .55, 0, g, false); for (const s of [-1, 1]) box(2, .35, .05, wh, -.75, .85, s * .68, g, false);
    for (const [wx, wz] of [[1, .62], [1, -.62], [-1.2, .62], [-1.2, -.62]]) { const t = cyl(.27, .27, .2, dk, wx, .27, wz, 12, g, false); t.rotation.x = Math.PI / 2; }
  };

  // ---- soft forest: thousands of lumpy tree crowns, one instanced mesh per shape, in many greens (a hillside of
  // broadleaf trees seen from a train). Kept out of mergeStatic (300), which would undo the instancing.
  const crownGeos = [0, 1].map(k => { let g = new THREE.IcosahedronGeometry(1, 2); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g); const p = g.attributes.position;   // welded, so the crowns shade soft
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + .14 * Math.sin(x * 5.1 + z * 3.7 + k) + .1 * Math.sin(y * 6.3 + x * 2.1 + k); p.setXYZ(i, x * f, y * f, z * f); }
    g.computeVertexNormals(); return g; });
  const greensF = ['#3B6A34', '#467A3A', '#548A42', '#5F964A', '#6E9F50', '#335E2F', '#4F8040', '#7BA65A'].map(c => new THREE.Color(c));
  const forest = pts => {                 // pts: [x, y, z, size]
    [pts.filter((p, i) => i % 2 === 0), pts.filter((p, i) => i % 2 === 1)].forEach((list, gi) => {
      if (!list.length) return;
      const im = new THREE.InstancedMesh(crownGeos[gi], new THREE.MeshStandardMaterial({ roughness: 1 }), list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
      list.forEach(([x, y, z, sz], i) => {
        e.set(0, rand() * 6.3, 0); q.setFromEuler(e);
        M.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sz * range(.9, 1.15), sz * range(.72, .92), sz * range(.9, 1.15))); im.setMatrixAt(i, M);
        c.copy(pick(greensF)).offsetHSL(0, range(-.03, .03), range(-.03, .04)); im.setColorAt(i, c);
      });
      im.receiveShadow = true; scene.add(im); dynamic.add(im);
    });
  };
  // ---- wooded hills between the fields and the sea (x -545..-1330): rolling along, rising from the fields, falling to
  // the shore, opening into a valley where the river runs out, with a rise for the shrine. CTRY.H(x, z) is the height.
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  CTRY.H = (x, z) => {
    if (x > -545 || x < -1335 || z > -146 || z < -282) return 0;
    const across = ss(-148, -195, z) * ss(-281, -250, z);
    const along = 9 + 7 * Math.sin(x * .013 + 1.3) + 5 * Math.sin(x * .031 + .4) + 3 * Math.sin(x * .071);
    const valley = 1 - .92 * Math.exp(-(((x + 1062) / 45) ** 2));
    const ends = ss(-545, -600, x) * ss(-1335, -1295, x);
    const shrine = 20 * Math.exp(-(((x + 875) / 40) ** 2) - (((z + 205) / 28) ** 2));
    return (Math.max(0, along) * across * valley + shrine * ss(-148, -172, z)) * ends;
  };
  { const W = 790, D = 136, cx = -937.5, cz = -214, geo = new THREE.PlaneGeometry(W, D, 158, 34); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, CTRY.H(p.getX(i) + cx, p.getZ(i) + cz) + .01);
    geo.computeVertexNormals(); mesh(geo, std('#3E6A37', { roughness: 1 }), cx, 0, cz, scene, false);
    const pts = [];
    for (let x = -1332; x < -545; x += 3.4) for (let z = -150; z > -280; z -= 3.4) {
      const px = x + range(-1.4, 1.4), pz = z + range(-1.4, 1.4), h = CTRY.H(px, pz);
      if (h < 1.3) continue;
      if (Math.hypot(px + 875, pz + 205) < 10 || (Math.abs(px + 875) < 3.5 && pz > -205)) continue;   // the shrine's clearing and its steps
      const sz = range(2.4, 4.2); pts.push([px, h + sz * .45, pz, sz]);
    }
    forest(pts);
  }

  // ---- 1. 海辺の道: the coast road along the seawall
  { const x0 = -520, x1 = -330, L = x1 - x0, cx = (x0 + x1) / 2;
    flat(L, 7, std('#6E7075', { roughness: .95 }), cx, .02, -147);
    for (const z of [-143.7, -150.3]) flat(L, .15, std('#F2F2EE'), cx, .03, z);
    box(L, .3, .06, std('#F4F4F0'), cx, .75, -143.2, scene, false);                 // white guardrail
    for (let x = x0; x <= x1; x += 4) cyl(.06, .06, .8, std('#F4F4F0'), x, .4, -143.2, 6, scene, false);
    for (let x = x0 + 6; x < x1; x += range(9, 16)) pine(x, range(-138, -130), range(.9, 1.2));
    for (let x = x0 + 14; x < x1; x += range(22, 34)) pine(x, -152.4, range(.8, 1));
    // the bus stop: a pole with a round sign and a small timetable
    cyl(.05, .05, 2.6, metal('#9AA0A6'), -430, 1.3, -142.8, 6, scene, false);
    const bs = mesh(new THREE.CircleGeometry(.36, 24), std('#ffffff', { map: T.board([['バス停', 22], ['みさき', 15]], '#2F6FB8', '#FFFFFF', 96, 96) }), -430, 2.55, -142.74, scene, false);
    sign([['みなと町', 18], ['→ 2 km', 14]], '#2F6FB8', '#FFFFFF', 1.6, .8, -470, 2.4, -142.9);
    vending(-436, -141.8, Math.PI, '#D6402F'); mirror(-385, -142.8, Math.PI);
    // small wooded islands out in the sea
    for (const [ix, iz, s] of [[-700, -420, 1], [-980, -470, .7], [-560, -560, .8], [-1200, -380, .6]]) {
      const isl = mesh(lumps[0], std('#4E7A44', { roughness: 1 }), ix, -2, iz, scene, false); isl.scale.set(34 * s, 13 * s, 22 * s);
      mesh(lumps[1], std('#8E8A80', { roughness: 1 }), ix, -1.5, iz, scene, false).scale.set(37 * s, 4 * s, 25 * s);
      for (let k = 0; k < 26 * s; k++) { const px = range(-.75, .75), pz = range(-.7, .7), top = 13 * s * Math.sqrt(Math.max(0, 1 - px * px - pz * pz)) - 2;   // a cap of pine forest
        const m = mesh(lump(), pick(pineM), ix + px * 34 * s, top + 1.5 * s, iz + pz * 22 * s, scene, false); m.scale.set(range(4, 6) * s, range(2.4, 3.4) * s, range(4, 6) * s); }
    }
    cyl(.05, .05, 2.4, metal('#9AA0A6'), -470, 1.2, -143, 6, scene, false);
  }

  // ---- 2. 田んぼ: rice paddies on both sides of the line, a farm road with poles, a farmhouse, a scarecrow
  { const paddyMat = std('#ffffff', { map: T.paddy, roughness: .25, metalness: .05 }), aze = std('#8C9A5E', { roughness: 1 });
    const ripeMat = std('#ffffff', { map: T.ripe, roughness: .95 }), yard = [-728, -656, -152, -100];   // the farmyard stays dry
    const field = (x0, x1, z0, z1) => {
      for (let x = x0; x < x1 - 1; x += 22) for (let z = z0; z < z1 - 1; z += 15) {
        const w = Math.min(22, x1 - x) - .9, d = Math.min(15, z1 - z) - .9;
        if (x + w > yard[0] && x < yard[1] && z + d > yard[2] && z < yard[3]) continue;
        const ripe = rand() < .3, m = flat(w, d, ripe ? ripeMat : paddyMat, x + w / 2 + .45, ripe ? .2 : .05, z + d / 2 + .45);
        box(w + .9, .28, .9, aze, x + w / 2 + .45, .14, z, scene, false); box(.9, .28, d + .9, aze, x, .14, z + d / 2 + .45, scene, false);
      }
    };
    field(-770, -545, -150, -90);
    field(-770, -545, -56, 34);
    // a farm road between the paddies and the line, with wooden poles and their wires
    flat(230, 4, std('#9A8F7A', { roughness: 1 }), -655, .03, -86);
    const pts = []; for (let x = -540; x >= -770; x -= 32) { pole(x, -84.5); pts.push([x, -84.5]); } wires(pts, 7.95);
    // the farmhouse (hipped tiled roof), a shed, a persimmon-ish tree, a scarecrow in the field
    house(-700, -120, 13, 9, 3.6, std('#ffffff', { map: T.farm, roughness: .9 }), 0, true);
    house(-682, -118, 6, 5, 2.6, std('#ffffff', { map: T.farm, roughness: .9 }), 0, false);
    sakura(-718, -110, .8);
    // the farmyard: an irrigation channel along the road, plastic greenhouses, vegetable rows, the kei truck, trees
    box(230, .5, .9, concMat('#B9B9B2', 30, .2), -655, .2, -89, scene, false); box(230, .05, .6, SEA.mats ? SEA.mats.water : std('#2A88C9'), -655, .44, -89, scene, false);
    const vinyl = std('#EEF3F5', { transparent: true, opacity: .55, roughness: .2, side: THREE.DoubleSide, depthWrite: false }), hoop = new THREE.CylinderGeometry(2.6, 2.6, 18, 14, 1, true, -Math.PI / 2, Math.PI);
    for (const gz of [-136, -143.5]) { const gh = mesh(hoop, vinyl, -671, 0, gz, scene, false); gh.rotation.z = Math.PI / 2; gh.scale.set(1, 1, .8);
      for (let x = -679; x <= -663; x += 2) { const rib = mesh(new THREE.TorusGeometry(2.6, .03, 4, 16, Math.PI), metal('#B8BCC0'), x, 0, gz, scene, false); rib.rotation.y = Math.PI / 2; rib.scale.set(.8, 1, 1); } }
    const soil = std('#7A5A42', { roughness: 1 }), greens = std('#4F8A3A', { roughness: 1 });
    for (let k = 0; k < 9; k++) { box(10, .3, .7, soil, -712, .15, -140 + k * 1.3, scene, false); for (let x = -716; x < -708; x += .8) mesh(lump(), greens, x, .42, -140 + k * 1.3, scene, false).scale.setScalar(.28); }
    keiTruck(-689, -104, .3); leafTree(-724, -128, .9); leafTree(-660, -104, .8); bush(-708, -104); bush(-693, -128, .8);
    vending(-640, -88.6, 0, '#2F6FB8'); mirror(-560, -88.4);
    { const x = -600, z = -110, wd = std('#8A6A48');
      cyl(.05, .05, 2.2, wd, x, 1.1, z, 6, scene, false); box(1.6, .06, .06, wd, x, 1.7, z, scene, false);
      mesh(ball, std('#E8DCC0'), x, 2.35, z, scene, false).scale.setScalar(.26);
      const hat = mesh(cone, std('#C9A86A'), x, 2.6, z, scene, false); hat.scale.set(.55, .25, .55);
      box(.8, .7, .1, std('#3E6FB0'), x, 1.6, z, scene, false); }
  }

  // ---- 3. 神社: a cedar hill, a red torii at its foot, steps and lanterns up to a small shrine
  { const hx = -875, hz = -201, rz = 50, hAt = CTRY.H;   // the shrine stands on the rise in the wooded hills
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.3, rr = range(11, 17), x = hx + Math.cos(a) * rr, z = hz - 4 + Math.sin(a) * rr; if (Math.abs(x - hx) > 4) cedar(x, z, CTRY.H(x, z) - .4, range(1, 1.3)); }
    // the torii, facing the line
    const red = std('#D6402F', { roughness: .6 }), black = std('#22252B'), tz = -99;
    for (const dx of [-2.6, 2.6]) cyl(.32, .36, 6.4, red, hx + dx, 3.2, tz, 12, scene, false);
    box(7.6, .45, .7, red, hx, 6.15, tz, scene, false); box(8.4, .3, .8, black, hx, 6.5, tz, scene, false);
    box(6.2, .35, .45, red, hx, 5.1, tz, scene, false);
    { const rope = cyl(.16, .16, 5.6, std('#D8C48E', { roughness: 1 }), hx, 4.6, tz + .3, 8, scene, false); rope.rotation.z = Math.PI / 2;     // しめ縄
      for (let k = -2; k <= 2; k++) { const sh = mesh(new THREE.PlaneGeometry(.18, .55), std('#FFFFFF', { side: THREE.DoubleSide }), hx + k * 1.05, 4.2, tz + .48, scene, false); sh.rotation.z = .2; } }
    sign([['みさき', 20], ['神社', 24]], '#22252B', '#E8C468', .7, 1.0, hx, 5.65, tz + .26).scale.set(1, 1, 1);
    // stone steps up the hill, stone lanterns at the bottom
    const stone = std('#A9A79F', { roughness: .95 });
    flat(3, hz + rz - tz + 2, stone, hx, .03, (tz - 2 + hz + rz) / 2);   // the stone path to the foot of the hill
    for (let z = hz + rz * .97; z > hz + 6; z -= 1.05) box(3, .35, 1.1, stone, hx, Math.max(.17, hAt(hx, z) - .1), z, scene, false);
    // 狛犬, a pair of stone guardian dogs by the path
    for (const dx of [-2.4, 2.4]) { const g = group(hx + dx, 0, tz - 4); box(.9, .8, .9, stone, 0, .4, 0, g, false); mesh(lump(), std('#9E9B92'), 0, 1.3, 0, g, false).scale.set(.45, .6, .55); mesh(lump(), std('#9E9B92'), 0, 1.95, .15, g, false).scale.setScalar(.35); }
    // a row of small red torii up the steps, like a tunnel (千本鳥居)
    for (let z = hz + rz * .92; z > hz + 8; z -= 2.2) { const y = hAt(hx, z); for (const dx of [-1.25, 1.25]) cyl(.09, .09, 2.6, red, hx + dx, y + 1.3, z, 6, scene, false); box(3.1, .18, .24, red, hx, y + 2.55, z, scene, false); box(3.3, .12, .3, black, hx, y + 2.7, z, scene, false); }
    for (const dx of [-3.4, 3.4]) { const g = group(hx + dx, 0, tz - 1.2); box(.7, .3, .7, stone, 0, .15, 0, g, false); cyl(.13, .13, 1, stone, 0, .8, 0, 8, g, false); box(.6, .5, .6, std('#BDBAB0'), 0, 1.55, 0, g, false); const r = mesh(cone, stone, 0, 2.05, 0, g, false); r.scale.set(.6, .4, .6); r.rotation.y = Math.PI / 4; }
    // the shrine on top: on posts, white walls, a copper-green roof
    const top = hAt(hx, hz - 4), copper = std('#4F9A86', { roughness: .5 }), wood = std('#8A5A3A');
    const g = group(hx, top, hz - 4);
    for (const dx of [-2, 2]) for (const dz of [-1.6, 1.6]) cyl(.15, .15, 1, wood, dx, .5, dz, 6, g, false);
    box(4.6, .3, 4, wood, 0, 1.1, 0, g, false); box(4, 2.4, 3.4, std('#F3EEE2'), 0, 2.45, 0, g, false);
    const r = mesh(roofGeo, copper, 0, 4.55, 0, g, false); r.scale.set(5.6 / 1.732, 2 / 1.5, 6); r.rotation.y = Math.PI / 2;
  }

  // ---- 4. 桜の川: a river from the hills under the line to the sea, cherry trees on its banks, a red footbridge
  { const rx = -1062, w = 14, z0 = CTRY.shore, z1 = 300, L = z1 - z0;
    const geo = new THREE.PlaneGeometry(w, L), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 18, uv.getY(i) * L / 18);
    const river = mesh(geo, SEA.mats ? SEA.mats.water : std('#2A88C9'), rx, .02, (z0 + z1) / 2, scene, false); river.rotation.x = -Math.PI / 2;
    const bank = concMat('#C4C5BF', 1, L / 8);
    for (const s of [-1, 1]) { const b = box(1.6, 1.2, L, bank, rx + s * (w / 2 + .5), .3, (z0 + z1) / 2, scene, false); b.rotation.z = s * .5; }
    for (const s of [-1, 1]) for (let z = -268; z < 120; z += range(7, 10)) if (Math.abs(z - Z) > 12) sakura(rx + s * range(11, 14), z, range(.9, 1.2));
    // a little red footbridge
    const red = std('#D6402F', { roughness: .6 }), bz = -122;
    box(w + 4, .3, 2.4, std('#8A6A48'), rx, 1.1, bz, scene, false);
    for (const s of [-1, 1]) { box(w + 4, .1, .1, red, rx, 2.0, bz + s * 1.15, scene, false); for (let x = -w / 2 - 2; x <= w / 2 + 2; x += 2.25) box(.12, 1, .12, red, rx + x, 1.6, bz + s * 1.15, scene, false); }
  }

  // ---- 5. 古い町: an old village with wooden houses, a bathhouse chimney, a red post box
  { const wall = std('#ffffff', { map: T.machiya, roughness: .9 });
    const lots = [[-1170, -108], [-1186, -126], [-1204, -104], [-1224, -122], [-1244, -106], [-1262, -128], [-1280, -110], [-1196, -46], [-1236, -40], [-1270, -48]];
    lots.forEach(([x, z], i) => {
      const two = rand() < .5, w = range(9, 12), d = range(7, 9);
      house(x, z, w, d, two ? 3.1 : range(3.2, 4.2), wall, rand() < .5 ? 0 : Math.PI / 2, rand() < .3, two ? 2 : 1);
      if (z < -100 && rand() < .7) { blockWall(x - w / 2 - 1, z + d / 2 + 2, x + w / 2 + 1, z + d / 2 + 2); leafTree(x + range(-w / 3, w / 3), z + d / 2 + 1, range(.6, .8)); }
    });
    vending(-1200, -97.2, 0, '#D6402F'); vending(-1201.1, -97.2, 0, '#2F6FB8'); mirror(-1250, -97); keiTruck(-1258, -99, 0);
    for (const x of [-1172, -1215, -1290]) bush(x, -98.5, .7);
    // the 銭湯 with its tall chimney and a sign
    house(-1220, -142, 14, 9, 5, std('#ffffff', { map: T.farm, roughness: .9 }), 0, true);
    cyl(.7, 1, 18, std('#B9B2A6'), -1212, 9, -146, 12, scene, false);
    sign([['ゆ', 40]], '#2F6FB8', '#FFFFFF', 1.4, 1.4, -1220, 4.2, -137.4);
    // red post box and a lane
    cyl(.28, .28, 1.2, std('#D6402F'), -1182, .6, -96, 12, scene, false); cyl(.32, .32, .1, std('#D6402F'), -1182, 1.25, -96, 12, scene, false);
    flat(140, 4, std('#9A8F7A', { roughness: 1 }), -1225, .03, -95);
    const pts = []; for (let x = -1160; x >= -1300; x -= 30) { pole(x, -93); pts.push([x, -93]); } wires(pts, 7.95);
  }

  // ---- the hill and tunnel the line comes out of, and a road bridge over the line (the title loop's seam, 3696)
  { const hill = mesh(ball, std('#55804A', { roughness: 1 }), -1400, -6, Z, scene, false); hill.scale.set(85, 34, 70); CTRY.hillMat = hill.material;   // the title cuts the track's way through its toe (3696)
    { const pts = []; for (let x = -1484; x < -1318; x += 3.4) for (let z = Z - 68; z < Z + 68; z += 3.4) {
      const px = x + range(-1.4, 1.4), pz = z + range(-1.4, 1.4), q = 1 - ((px + 1400) / 85) ** 2 - ((pz - Z) / 70) ** 2;
      if (q < .02 || (px > -1345 && Math.abs(pz - Z) < 9)) continue;
      const sz = range(2.6, 4.4); pts.push([px, -6 + 34 * Math.sqrt(q) + sz * .3, pz, sz]); }
      forest(pts); }
    const portal = mesh(new THREE.PlaneGeometry(12, 9), std('#ffffff', { map: T.portal, roughness: .9 }), -1322, 12 + CTRY.low, Z, scene, false); portal.rotation.y = Math.PI / 2;
    CTRY.portal = [portal, box(1, 9.5, 13, concMat('#BFC0BA', 1, 1), -1322.6, 11.8 + CTRY.low, Z, scene, false)];   // kept unmerged: the title opens the bore (3696)
    for (const m of CTRY.portal) dynamic.add(m);
  }
  { const x = -352, conc = concMat('#C8C9C4', 2, 4);
    box(9, 1, 70, conc, x, 15.2, Z, scene, false);                                    // the deck
    for (const s of [-1, 1]) { box(9, .9, .3, conc, x, 16.1, Z + s * 35, scene, false); box(.3, 1, 70, conc, x + s * 4.4, 16.2, Z, scene, false); }
    for (const dz of [-12, 12]) box(1.6, 14.7, 1.6, conc, x, 7.35, Z + dz, scene, false);
  }

  // ---- 富士山, far out across the sea: no fog (it's painted hazy), seen when the camera's far plane allows (3696)
  { const prof = []; for (let i = 0; i <= 16; i++) { const t = i / 16; prof.push(new THREE.Vector2(.05 + .95 * Math.pow(1 - t, 1.7), t)); }   // concave flanks, a flat top
    const geo = new THREE.LatheGeometry(prof, 48);
    const m = new THREE.MeshBasicMaterial({ map: T.fuji, fog: false, toneMapped: false });
    T.fuji.wrapS = THREE.RepeatWrapping;
    // south-east of the line, where the title seat looks out (past the window's right side and through the doors)
    const fuji = mesh(geo, m, 1470, -6, -2000, scene, false); fuji.scale.set(980, 560, 980);
    // hazy blue ranges behind it, fading into the sky (painted, no fog)
    const range_ = (x0, x1, z, h0, h1, col, k) => { const n = 140, geo = new THREE.PlaneGeometry(x1 - x0, 1, n, 1), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const t = p.getX(i) + (x1 - x0) / 2, f = .5 + .28 * Math.sin(t * .0042 * k + k) + .16 * Math.sin(t * .013 + k * 2) + .06 * Math.sin(t * .041 + k); p.setY(i, p.getY(i) > 0 ? h0 + (h1 - h0) * f : -8); }
      mesh(geo, new THREE.MeshBasicMaterial({ color: col, fog: false, toneMapped: false }), (x0 + x1) / 2, 0, z, scene, false); };
    range_(-300, 4200, -3300, 60, 330, '#B9CBDF', 1.3);
    range_(300, 3800, -2900, 30, 170, '#A6BBD4', 2.2);
    // the lathe's v runs bottom (0) to top (1); the texture's snow is at its top
    CTRY.fuji = fuji;
  }
  seed = seed0;
}
