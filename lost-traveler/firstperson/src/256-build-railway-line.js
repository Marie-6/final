// ---------------------------------------------------------------- the ground-level railway line through the 踏切 (z = -132)
// Two tracks on a ballast bed with concrete sleepers, overhead wires on steel portals, green mesh fences with weeds
// and 立入禁止 plates, a narrow lane on each side, and low houses backing onto it out past the back blocks.
// The crossing itself (gates, lights, plank, 踏切 signs) is in 260-build-everything.js. Textures: 255-railway-line-textures.js.
const RAIL_Z = -132, RAIL_X = 300;   // the line runs along x through the street, out to ±300
function buildRailwayLine() {
  const seed0 = seed;   // put the random sequence back at the end, so the rest of the town is laid out as before
  const M = railLineMats(), Z = RAIL_Z;
  const flat = (w, d, mat, x, y, z) => { const m = mesh(new THREE.PlaneGeometry(w, d), mat, x, y, z, scene, false); m.rotation.x = -Math.PI / 2; return m; };
  // ballast bed and a low concrete edge, each side of the crossing plank (|x| < 6)
  for (const s of [-1, 1]) {
    const L = RAIL_X - 5.9, xc = s * (5.9 + L / 2), t = M.ballast(); t.repeat.set(L / 3, 7.4 / 3);
    flat(L, 7.4, std('#ffffff', { map: t, roughness: 1 }), xc, .006, Z);
    for (const dz of [-3.75, 3.75]) box(L, .12, .14, M.curb, xc, .06, Z + dz, scene, false);
  }
  // two tracks: concrete sleepers and rails
  for (const tz of [-1.6, 1.6]) {
    for (let x = -RAIL_X; x < RAIL_X; x += .62) box(.24, .1, 2.0, M.sleeper, x, .04, Z + tz, scene, false);
    for (const rz of [-.72, .72]) box(RAIL_X * 2, .16, .08, M.rail, 0, .1, Z + tz + rz, scene, false);
  }
  // overhead wires: a steel portal every 30 m (none over the street), contact wire and messenger wire over each track
  for (let k = 0, x = 16; x < RAIL_X - 6; x += 30, k++) for (const s of [-1, 1]) {
    const px = s * x;
    for (const dz of [-4.2, 4.2]) { cyl(.12, .14, 7.2, M.steel, px, 3.6, Z + dz, 8, scene, false); box(.5, .08, .5, M.curb, px, .04, Z + dz, scene, false); }
    box(.18, .3, 8.8, M.steel, px, 7.05, Z, scene, false);
    for (const tz of [-1.6, 1.6]) { box(.04, 1.0, .04, M.wire, px, 6.4, Z + tz, scene, false); box(.5, .05, .05, M.steel, px, 5.95, Z + tz, scene, false); }
  }
  for (const tz of [-1.6, 1.6]) { box(RAIL_X * 2, .025, .025, M.wire, 0, 5.4, Z + tz, scene, false); box(RAIL_X * 2, .02, .02, M.wire, 0, 6.15, Z + tz, scene, false); }
  // fences with weeds at the foot, from behind the sidewalk out to the end of the line
  for (const s of [-1, 1]) for (const zs of [-1, 1]) {
    const x0 = 9.8, L = RAIL_X - x0, xc = s * (x0 + L / 2), fz = Z + zs * 4.75;
    mesh(new THREE.PlaneGeometry(L, 1.8), M.fence(L), xc, .95, fz, scene, false);
    box(L, .05, .05, M.post, xc, 1.85, fz, scene, false);
    for (let x = x0; x <= RAIL_X; x += 2.5) cyl(.035, .035, 1.9, M.post, s * x, .95, fz, 6, scene, false);
    const w = mesh(new THREE.PlaneGeometry(L, .55), M.weeds(L), xc, .27, fz - zs * .12, scene, false);
    const w2 = mesh(new THREE.PlaneGeometry(L, .4), M.weeds(L * .7), xc, .2, fz + zs * .15, scene, false);
    w.userData.noCollide = w2.userData.noCollide = true;
    // 立入禁止 plates on the lane side, the first one close enough to read from the crossing
    for (let x = 11.5; x < RAIL_X; x += x < 20 ? 55 : 60)
      sign({ lines: [{ t: '立入禁止', size: .42 }, { t: 'KEEP OUT', size: .16, weight: 700 }], w: .9, h: .55, bg: '#FFFFFF', fg: '#C8372F', double: true, frame: false, day: .2, night: .3 },
        s * x, 1.25, fz + zs * .05, zs > 0 ? 0 : Math.PI, { ruby: [['立入', 'たちいり'], ['禁止', 'きんし']], ro: 'tachiiri kinshi', en: 'No entry', zh: '禁止入内' });
  }
  // a narrow lane outside each fence, past the street's own buildings
  for (const s of [-1, 1]) for (const zs of [-1, 1]) {
    const x0 = 18, L = RAIL_X - x0, xc = s * (x0 + L / 2), lz = Z + zs * 6.95;
    flat(L, 3.4, laneMat(L), xc, .008, lz);
    flat(L, .1, std('#E8E6DE'), xc, .012, lz + zs * 1.5);
  }
  // low houses and small apartments backing onto the lane, out past the back blocks (which end near |x| = 64)
  const walls = ['#E5DCCB', '#D9D4CC', '#E8E0D0', '#CDD5C8', '#E2C7B8', '#C9CED6'];
  const houseMats = walls.map((wall, i) => { const f = facade(10, 7, { wall, style: i % 3 ? 'siding' : 'tile', floors: 2, cols: 3, groundH: 0, lit: .4, px: 16, balcony: i === 2 ? '#EEF0F2' : undefined }); return glowMat(f.map, f.night, 0, .9, { roughness: .9 }); });
  const roof = [std('#5E6670'), std('#7A5A4C'), std('#8F918F')], ac = std('#E8E8E4'), pole = std('#B5B2AA');
  for (const s of [-1, 1]) for (const zs of [-1, 1]) {
    for (let x = 66; x < RAIL_X - 8;) {
      const len = range(7, 12), d = range(7, 9), h = range(5.5, 9), xc = s * (x + len / 2), front = Z + zs * 9, zc = front + zs * d / 2;
      if (s < 0 && x > 150) { x += len + range(.6, 2.8); continue; }   // none out west: the view from the viaduct to the bay stays open (258)
      mesh(new THREE.BoxGeometry(len, h, d), pick(houseMats), xc, h / 2, zc, scene, false);
      box(len + .4, .22, d + .4, pick(roof), xc, h + .1, zc, scene, false);
      for (let i = 0, n = 1 + Math.floor(rand() * 3); i < n; i++) box(.8, .6, .32, ac, xc + range(-len / 3, len / 3), range(.4, h - 1.2), front - zs * .16, scene, false);
      if (rand() < .35) { const lx = xc + range(-len / 4, len / 4); box(2.2, .04, .04, pole, lx, Math.min(h - .6, 4.6), front - zs * .5, scene, false); }   // a laundry pole on the balcony side
      x += len + range(.6, 2.8);
    }
  }
  seed = seed0;
}
