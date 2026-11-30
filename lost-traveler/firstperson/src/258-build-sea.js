// ---------------------------------------------------------------- the sea: a bay south-west of town
// The town sits on a point: past the low houses along the ground railway (256), a seawall runs along z = -154 west of
// the back blocks (x < -66), down their west side, and along z = -460 south of everything. Beyond it is open water out to
// the haze, with rocks at the foot of the wall, two breakwaters with a red and a white lighthouse, a few fishing boats,
// a ferry far out, and buoys. The title ride (3696) loops along the viaduct's west end so the window looks out over it.
// The water's waves and glints move in updateSea() (370). Textures: 257-sea-textures.js.
const SEA = { y: .05, shore: -154, west: -66, south: -460, mats: null, boats: [], buoys: [] };
function buildSea() {
  const seed0 = seed;   // keep the rest of the town's random layout as it was
  const T = seaTex(), Y = SEA.y;
  const water = std('#ffffff', { map: T.water, roughness: .18, metalness: .1 });
  const spark = new THREE.MeshBasicMaterial({ map: T.spark, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  SEA.mats = { water, spark };
  // a rectangle of sea; UVs in world meters (one water tile = 18 m, one glint tile = 7 m)
  const patch = (x0, x1, z0, z1) => {
    for (const [mat, tile, dy] of [[water, 18, 0], [spark, 7, .03]]) {
      const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / tile, uv.getY(i) * (z1 - z0) / tile);
      const m = mesh(geo, mat, (x0 + x1) / 2, Y + dy, (z0 + z1) / 2, scene, false); m.rotation.x = -Math.PI / 2;
      if (mat === water) m.receiveShadow = false;
    }
  };
  const S = SEA.shore, W = SEA.west, SS = SEA.south, FAR = 2600;
  patch(-FAR, CTRY.cove, -FAR, CTRY.shore);   // out west the shore is further south (2586)
  patch(CTRY.cove, W, -FAR, S);               // the bay, south-west of town
  patch(W, FAR, -FAR, SS);          // south of everything
  patch(600, FAR, SS, 700);         // past the east edge
  // seawall: a concrete wall with a cap and a railing on top, rocks at its foot
  const conc = concMat('#C9CAC5', 40, .3), cap = std('#D8D8D2', { roughness: .9 }), rail = metal('#9AA0A6'), rock = std('#8C8F8E', { roughness: 1 });
  const rockGeo = new THREE.IcosahedronGeometry(1, 0);
  const wall = (x0, z0, x1, z1, out) => {          // out: which way the sea is, as [dx, dz]
    const len = Math.hypot(x1 - x0, z1 - z0), along = x1 !== x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    box(along ? len : 1.6, .95, along ? 1.6 : len, conc, cx, .42, cz, scene, false);
    box(along ? len : 1.8, .12, along ? 1.8 : len, cap, cx, .96, cz, scene, false);
    const rx = cx + out[0] * .7, rz = cz + out[1] * .7;
    for (const h of [1.55, 1.95]) box(along ? len : .05, .05, along ? .05 : len, rail, rx, h, rz, scene, false);
    for (let k = 0; k <= len; k += 3) cyl(.035, .035, 1.0, rail, along ? x0 + Math.sign(x1 - x0) * k : rx, 1.5, along ? rz : z0 + Math.sign(z1 - z0) * k, 6, scene, false);
    for (let k = 1; k < len; k += 2.2 + rand() * 1.5) {          // rocks (riprap) in the water along the foot of the wall
      const t = k / len, px = x0 + (x1 - x0) * t + out[0] * range(1.6, 3.6), pz = z0 + (z1 - z0) * t + out[1] * range(1.6, 3.6);
      const r = mesh(rockGeo, rock, px, Y + range(-.2, .25), pz, scene, false); r.scale.set(range(.8, 1.5), range(.5, .9), range(.8, 1.4)); r.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    }
  };
  wall(-1500, CTRY.shore, CTRY.cove, CTRY.shore, [0, -1]);   // the countryside's shore (2586)
  wall(CTRY.cove, CTRY.shore, CTRY.cove, S, [1, 0]);
  wall(CTRY.cove, S, W, S, [0, -1]);
  wall(W, S, W, SS, [-1, 0]);
  wall(W, SS, 600, SS, [0, -1]);
  // breakwaters with lighthouses at their tips: red on one, white on the other (赤灯台 / 白灯台)
  const lighthouse = (x, z, col) => {
    const m = std(col, { roughness: .6 }), white = std('#F4F3EE', { roughness: .6 }), dark = std('#2E3036');
    cyl(1.6, 1.9, 1.2, std('#BDBEB8'), x, 1.7, z, 16, scene, false);
    cyl(1.0, 1.35, 9, m, x, 6.8, z, 16, scene, false);
    cyl(1.45, 1.45, .2, dark, x, 11.4, z, 16, scene, false);
    cyl(.75, .75, 1.3, std('#FFF6D8', { emissive: 0xfff2c0, emissiveIntensity: .6 }), x, 12.15, z, 12, scene, false);
    cyl(.15, .95, .7, col === '#F4F3EE' ? std('#C8372F') : white, x, 13.15, z, 12, scene, false);
  };
  box(170, 1.4, 5, conc, -205, .55, -300, scene, false); lighthouse(-122, -300, '#C8372F');
  box(120, 1.4, 5, conc, -10, .55, -560, scene, false); lighthouse(48, -560, '#F4F3EE');
  // fishing boats and a ferry; they bob in updateSea()
  const hullW = std('#F4F3EE', { roughness: .5 }), hullB = std('#2F6FB8', { roughness: .5 }), cabin = std('#FFFFFF', { roughness: .5 }), glassM = std('#3A4A5C', { roughness: .2 });
  const boat = (x, z, ry, s, names) => {
    const g = group(x, Y, z); g.rotation.y = ry; g.scale.setScalar(s);
    box(8, 1.2, 2.6, hullW, 0, .45, 0, g, false); box(8.02, .3, 2.62, hullB, 0, .05, 0, g, false);
    const bow = mesh(new THREE.ConeGeometry(1.3, 2.4, 4), hullW, 4.9, .45, 0, g, false); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, .8);
    box(2.6, 1.6, 2.0, cabin, -1.2, 1.85, 0, g, false); box(2.62, .45, 2.02, glassM, -1.2, 2.2, 0, g, false);
    cyl(.06, .06, 3, metal('#9AA0A6'), .8, 2.6, 0, 6, g, false);
    if (names) { const n = mesh(new THREE.PlaneGeometry(1.6, .4), std('#fff', { map: seaTex().boatName(names) }), 2.5, .8, 1.31, g, false); }
    g.traverse(o => o.isMesh && dynamic.add(o));   // they move: keep them out of mergeStatic (300)
    SEA.boats.push({ g, ph: rand() * 6, y: Y });
  };
  boat(-215, -212, .3, 1, 'みなと丸'); boat(-160, -250, -.6, .9, '第三 さくら丸'); boat(-265, -370, 1.2, 1, 'うみべ丸'); boat(-95, -410, 2.4, .9, '');
  { // the ferry, far out
    const g = group(-40, Y, -700); g.rotation.y = .15;
    box(60, 4, 11, hullW, 0, 1.6, 0, g, false); box(60.2, 1, 11.2, hullB, 0, .2, 0, g, false);
    box(34, 4, 9, cabin, -6, 5.6, 0, g, false); box(34.2, 1, 9.2, glassM, -6, 6.4, 0, g, false); box(16, 3, 7, cabin, -8, 9, 0, g, false);
    cyl(1.2, 1.4, 4, std('#C8372F'), -14, 12, 0, 12, g, false);
    g.traverse(o => o.isMesh && dynamic.add(o));
    SEA.boats.push({ g, ph: 0, y: Y, big: true });
  }
  // buoys
  const buoyM = std('#F08C2E', { roughness: .5 });
  for (const [x, z] of [[-180, -190], [-120, -205], [-240, -240], [-60, -480], [20, -490]]) {
    const g = group(x, Y, z); cyl(.5, .7, .9, buoyM, 0, .35, 0, 12, g, false); cyl(.06, .06, 1.2, metal('#777'), 0, 1.3, 0, 6, g, false);
    g.traverse(o => o.isMesh && dynamic.add(o));
    SEA.buoys.push({ g, ph: rand() * 6 });
  }
  seed = seed0;
}
// every frame (370): the waves drift, the glints move the other way and twinkle, boats and buoys bob
function updateSea(t) {
  if (!SEA.mats) return;
  SEA.mats.water.map.offset.set(t * .006, t * .011);
  SEA.mats.spark.map.offset.set(-t * .018, t * .006);
  SEA.mats.spark.opacity = .4 + Math.sin(t * 2.3) * .12 + Math.sin(t * 5.1) * .06;
  for (const b of SEA.boats) {
    const k = b.big ? .25 : 1;
    b.g.position.y = b.y + Math.sin(t * 1.1 + b.ph) * .12 * k;
    b.g.rotation.z = Math.sin(t * .9 + b.ph) * .04 * k; b.g.rotation.x = Math.sin(t * .7 + b.ph * 2) * .03 * k;
  }
  for (const b of SEA.buoys) { b.g.position.y = SEA.y + Math.sin(t * 1.6 + b.ph) * .15; b.g.rotation.z = Math.sin(t * 1.3 + b.ph) * .12; }
}
