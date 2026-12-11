// ---------------------------------------------------------------- room 201 at さくら荘: your 1LDK (walk-in) — the shell
// Behind the 201 door on the second-floor corridor (2591-build-sakurasou.js): 9 m wide (z -27 … -36), 8 m deep (x -10 … -18).
// Plan (x: front → back, z: north/school end → south/gate end):
//
//          front (corridor)                                back (windows)
//   z -27   ┌──────────────┬──────────────────────────────────┐
//           │  bathroom    │  bedroom: bed, desk, shelf,      │
//           │  tub, toilet │  closet, window                  │
//   z -31.45├────[door]────┴─────[door]──────────────────────┤
//           │玄関│ dining table            │ sofa, low table │
//           │201 │ kitchen along the south wall │ TV, balcony door
//   z -36   └────┴──────────────────────────────────────────┘
// This file: cutting the さくら荘 box, walls, floors, trim, lights, windows, doors, switches, and where you can walk.
// Furniture: 2594-my-room-ldk.js (kitchen, dining, living), 2595-my-room-bed-bath.js. Doors open in 3691; things to do in 3692.
// room201Y() keeps you out of walls and furniture (hook in sakurasouY, 2591). Built isolated() in 260.
const ROOM201 = {
  front: -10.0, back: -18.0, zN: -27.0, zS: -36.0, FY: 0, H: 2.45,
  wall1: -31.45, wall2: -13.4,                                     // bathroom|bedroom ← wall1 → LDK;  bathroom ← wall2 → bedroom
  genkan: { x0: -11.3, x1: -10.12, z0: -34.9, z1: -32.6 },
  doors: [],                                                       // { id, g, open, target, lane: the opening, leaf: where the open door stands, spots }
  solid: [],                                                       // rects you can't walk into: walls, furniture
  rooms: { ldk: { on: true, lights: [], glow: [] }, bed: { on: true, lights: [], glow: [] }, bath: { on: true, lights: [], glow: [] } },
  things: {},                                                      // meshes the interactions move (3692)
};
// a box with rounded edges and smooth normals (cushions, mattresses, appliances)
function rboxGeo(w, h, d, r, seg = 3) {
  r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, n = g.attributes.normal;
  const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(THREE.MathUtils.clamp(v.x, -hw, hw), THREE.MathUtils.clamp(v.y, -hh, hh), THREE.MathUtils.clamp(v.z, -hd, hd));
    v.sub(c);
    if (r <= 1e-4 || v.lengthSq() < 1e-12) continue;   // too thin to round (r clamps to 0): keep the plain box normals, or the shader divides by zero → NaN pixels the bloom smears into black squares
    v.normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
// a curtain: a pleated sheet hanging from a rod (pleats run along its width)
function pleatGeo(w, h, folds, depth = .04) {
  const g = new THREE.PlaneGeometry(w, h, folds * 6, 4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x / w + .5) * folds * Math.PI * 2) * depth); }
  g.computeVertexNormals(); return g;
}
function buildMyRoom() {
  const R = ROOM201, S = SKS, FY = R.FY = S.FY, H = R.H, top = FY + H, fl = FY + .15;
  const iF = R.front - .12, iB = R.back + .12, iN = R.zN - .1, iS = R.zS + .1;      // inner faces of the outer walls
  const w1 = R.wall1, w2 = R.wall2;
  const T = myRoomTextures();
  const rep = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); return c; };
  const M = (map, rx = 1, ry = 1, o = {}) => std('#ffffff', { map: rep(map, rx, ry), ...o });
  const G = new THREE.Group(); scene.add(G);
  const blk = (x0, x1, y0, y1, z0, z1, mat, cast = true, parent = G) => mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent, cast);
  const rblk = (x0, x1, y0, y1, z0, z1, r, mat, cast = true, parent = G) => mesh(rboxGeo(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), r), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent, cast);
  const solid = (x0, x1, z0, z1) => R.solid.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) });
  const plane = (w, h, mat, x, y, z, ry, rx = 0, parent = G) => { const p = mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, false); p.rotation.set(rx, ry, 0); return p; };
  const faceX = (w, h, mat, x, y, z, toward) => plane(w, h, mat, x, y, z, toward > 0 ? Math.PI / 2 : -Math.PI / 2);   // on a wall, facing ±x
  const faceZ = (w, h, mat, x, y, z, toward) => plane(w, h, mat, x, y, z, toward > 0 ? 0 : Math.PI);                 // facing ±z
  const floorPlane = (x0, x1, z0, z1, mat, y) => plane(Math.abs(x1 - x0), Math.abs(z1 - z0), mat, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, -Math.PI / 2);
  const mat = {
    paper: M(T.paper, 3, 1.2, { roughness: .95 }), tile: M(T.bathTile, 4.5, 2.6, { roughness: .2 }),
    oak: M(T.oak, 1, 1, { roughness: .55 }), oakH: M(T.oakH, 1, 1, { roughness: .55 }), walnut: M(T.walnut, 1, 1, { roughness: .5 }), trim: M(T.frame, 4, 1, { roughness: .5 }),
    white: std('#F6F4EF', { roughness: .45 }), steel: std('#CDD1D6', { roughness: .25, metalness: .7 }), black: std('#26282C', { roughness: .4 }),
    porcelain: std('#FCFCFA', { roughness: .12 }), plastic: std('#F2F2EE', { roughness: .35 }), glass: new THREE.MeshStandardMaterial({ color: '#DDEFF6', transparent: true, opacity: .18, roughness: .05, depthWrite: false }),
  };
  const C = { R, G, T, M, mat, FY, fl, top, H, iF, iB, iN, iS, w1, w2, blk, rblk, solid, plane, faceX, faceZ, floorPlane };

  // ---------- cut the さくら荘 box: solid to the north, under the floor and above the ceiling
  const B = S.bldg, old = B.b, mats = old.material, wallC = '#F4ECE6', d = 8, bx = old.position.x;
  const part = (z0, z1, y0, y1) => mesh(new THREE.BoxGeometry(d, y1 - y0, z0 - z1), [wallMat('plaster', wallC, z0 - z1, y1 - y0), mats[1], mats[2], mats[3], mats[4], mats[5]], bx, (y0 + y1) / 2, (z0 + z1) / 2);
  scene.remove(old);
  part(S.z0, R.zN, 0, 6.6); part(R.zN, R.zS, 0, FY); part(R.zN, R.zS, top + .1, 6.6);
  for (const o of [...scene.children]) if (o.isMesh && o.geometry === cardGeo && Math.abs(o.position.x - (R.front + .012)) < .01 && Math.abs(o.position.z + 33.75) < .05 && o.position.y > FY) scene.remove(o);   // the drawn 201 door
  for (const o of scene.children) if (o.isMesh && o.geometry === cardGeo && Math.abs(o.position.x - (R.front + .006)) < .004 && o.scale.y > 6) o.userData.noCollide = true;   // facade grime: not a wall

  // ---------- outer walls: plaster outside, wallpaper inside
  const outFront = wallMat('plaster', wallC, 3, H), outBack = mats[1], paper = mat.paper;
  const wallBox = (x0, x1, y0, y1, z0, z1, outMat, face) => { const m = [paper, paper, paper, paper, paper, paper]; if (outMat) m[face] = outMat; return blk(x0, x1, y0, y1, z0, z1, m); };
  const ed0 = -33.3, ed1 = -34.2, dh = 2.05;                                                 // the entrance door opening
  wallBox(iF, R.front, FY, top + .1, R.zN, ed0, outFront, 0);
  wallBox(iF, R.front, FY, top + .1, ed1, R.zS, outFront, 0);
  wallBox(iF, R.front, FY + dh, top + .1, ed0, ed1, outFront, 0);
  solid(iF, R.front, R.zS, ed1); solid(iF, R.front, ed0, R.zN);
  for (const z of [ed0, ed1]) blk(iF - .03, iF + .01, FY, FY + dh + .06, z - .04, z + .04, mat.trim, false);             // casing inside
  blk(iF - .03, iF + .01, FY + dh, FY + dh + .07, ed1 - .04, ed0 + .04, mat.trim, false);
  // back wall: the bedroom window and the LDK's balcony door
  const bw0 = -28.8, bw1 = -30.2, by0 = fl + .85, by1 = fl + 2.05, gd0 = -32.3, gd1 = -35.1, gy1 = fl + 2.1;
  for (const [z0, z1] of [[R.zN, bw0], [bw1, gd0], [gd1, R.zS]]) wallBox(R.back, iB, FY, top + .1, z0, z1, outBack, 1);
  wallBox(R.back, iB, FY, by0, bw0, bw1, outBack, 1); wallBox(R.back, iB, by1, top + .1, bw0, bw1, outBack, 1);
  wallBox(R.back, iB, gy1, top + .1, gd0, gd1, outBack, 1);
  solid(R.back, iB, R.zS, R.zN);
  blk(iF, iB, FY, top + .1, R.zN, iN, paper); blk(iF, iB, FY, top + .1, iS, R.zS, paper);   // side walls
  solid(iB, iF, iN, R.zN); solid(iB, iF, R.zS, iS);
  // ---------- inner walls with doorways: wall1 (bathroom & bedroom | LDK), wall2 (bathroom | bedroom)
  const bd = { x0: -12.45, x1: -11.55 }, rd = { x0: -15.15, x1: -14.25 }, ih = fl + 2.0;     // bathroom door, bedroom door
  for (const [x0, x1] of [[iB, rd.x0], [rd.x1, bd.x0], [bd.x1, iF]]) { blk(x0, x1, FY, top, w1 - .05, w1 + .05, paper); solid(x0, x1, w1 - .05, w1 + .05); }
  for (const s of [bd, rd]) {
    blk(s.x0, s.x1, ih, top, w1 - .05, w1 + .05, paper);
    for (const x of [s.x0, s.x1]) blk(x - .04, x + .04, fl, ih + .07, w1 - .075, w1 + .075, mat.trim, false);
    blk(s.x0 - .04, s.x1 + .04, ih, ih + .07, w1 - .075, w1 + .075, mat.trim, false);
  }
  blk(w2 - .05, w2 + .05, FY, top, w1 + .05, iN, paper); solid(w2 - .05, w2 + .05, w1, iN);
  // the bathroom side is three rooms (洗面所, トイレ, 浴室): its walls, tiles and doors are in 2595

  // ---------- floors, ceiling, trim (回り縁 along the ceiling, 巾木 along the floor)
  const g = R.genkan, fm = (x0, x1, z0, z1) => M(T.floor, Math.abs(x1 - x0) / 1.4, Math.abs(z1 - z0) / 1.4, { roughness: .4 });
  floorPlane(g.x0, g.x1, g.z0, g.z1, M(T.stone, 1.2, 2.3, { roughness: .75 }), FY + .006);
  for (const [x0, x1, z0, z1] of [[iB, g.x0, iS, iN], [g.x0, iF, iS, g.z0], [g.x0, iF, g.z1, iN]]) blk(x0, x1, FY, fl, z0, z1, std('#4A3B32'), false);
  floorPlane(iB, w2, w1 + .05, iN, fm(iB, w2, w1, iN), fl + .002);                                            // bedroom
  floorPlane(iB, g.x0, iS, w1 - .05, fm(iB, g.x0, iS, w1), fl + .002);                                        // LDK
  floorPlane(g.x0, iF, w1 - .05, g.z1, fm(g.x0, iF, w1, g.z1), fl + .002);
  floorPlane(g.x0, iF, g.z0, iS, fm(g.x0, iF, g.z0, iS), fl + .002);
  rblk(g.x0 - .05, g.x0 + .04, FY, fl + .012, g.z0, g.z1, .01, mat.walnut, false);                          // 上がり框: the step's wooden edge
  for (const z of [g.z0, g.z1]) rblk(g.x0, iF, FY, fl + .012, z - .04, z + .04, .01, mat.walnut, false);
  floorPlane(iB, iF, iS, iN, std('#F8F7F3', { roughness: 1, side: THREE.BackSide }), top);
  const runs = [   // ['z', x0, x1, z, facing] along walls that run in x; ['x', z0, z1, x, facing] along walls that run in z
    ['z', iB, g.x0, iS, 1], ['z', g.x0, iF, iS, 1], ['z', iB, rd.x0 - .04, w1 - .05, -1], ['z', rd.x1 + .04, bd.x0 - .04, w1 - .05, -1], ['z', bd.x1 + .04, iF, w1 - .05, -1],
    ['z', iB, rd.x0 - .04, w1 + .05, 1], ['z', rd.x1 + .04, w2 - .05, w1 + .05, 1], ['z', iB, w2 - .05, iN, -1],
    ['x', w1 - .05, iS, iB, 1], ['x', iN, w1 + .05, iB, 1], ['x', iN, w1 + .05, w2 - .05, -1], ['x', w1 - .05, ed0 + .04, iF, -1], ['x', ed1 - .04, iS, iF, -1],
  ];
  for (const [ax, a0, a1, c, s] of runs) {
    const lo = Math.min(a0, a1), hi = Math.max(a0, a1), o = s * .012;
    if (ax === 'z') { blk(lo, hi, fl, fl + .07, c + o - .012, c + o + .012, mat.trim, false); blk(lo, hi, top - .06, top, c + o * 1.5 - .018, c + o * 1.5 + .018, mat.trim, false); }
    else { blk(c + o - .012, c + o + .012, fl, fl + .07, lo, hi, mat.trim, false); blk(c + o * 1.5 - .018, c + o * 1.5 + .018, top - .06, top, lo, hi, mat.trim, false); }
  }

  // ---------- lights: round ceiling lights (a soft dome in a rim); switched per room (3692)
  const lamp = (room, x, z, r, k, light = true) => {
    const m = new THREE.MeshStandardMaterial({ color: '#FFFDF6', emissive: 0xfff4dc, emissiveIntensity: 1.1, roughness: .5 });
    const dome = mesh(new THREE.SphereGeometry(r, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, x, top - .1, z, G, false); dome.scale.y = .32; dome.rotation.x = Math.PI;
    cyl(r + .02, r + .02, .05, mat.white, x, top - .025, z, 28, G, false);
    mesh(new THREE.TorusGeometry(r, .012, 6, 28), std('#D9D6CF', { roughness: .4 }), x, top - .1, z, G, false).rotation.x = Math.PI / 2;
    R.rooms[room].glow.push(m);
    if (!light) return;   // a glowing fitting only: every point light costs every material in the scene
    const l = new THREE.PointLight(0xfff1dc, 3 * k, 7.5, 1.25); l.position.set(x, top - .4, z); scene.add(l); l.userData.k = k; R.rooms[room].lights.push(l);
  };
  lamp('ldk', -12.9, -33.6, .32, 1); lamp('ldk', -16.4, -33.6, .32, 1); lamp('bed', -15.7, -29.2, .32, 1); lamp('bath', -11.8, -30.55, .22, .8);
  cyl(.06, .06, .02, std('#FFFDF6', { emissive: 0xfff4dc, emissiveIntensity: .9 }), -10.7, top - .01, -33.75, 16, G, false);   // 玄関 down light

  // ---------- windows on the back wall: glass, sashes, sill, a rod, pleated curtains and lace gathered to one side (the view: 2597)
  const win = (z0, z1, y0, y1, curtainTex, sill) => {
    faceX(z0 - z1, y1 - y0, mat.glass, R.back + .06, (y0 + y1) / 2, (z0 + z1) / 2, 1);
    const fr = std('#DADDDF', { roughness: .35, metalness: .4 }), zm = (z0 + z1) / 2;
    for (const z of [z0, z1]) blk(R.back + .02, iB, y0, y1, z - .04, z + .04, fr, false);
    for (const y of [y0, y1]) blk(R.back + .02, iB, y - .04, y + .04, z1 - .04, z0 + .04, fr, false);
    blk(R.back + .05, R.back + .09, y0, y1, zm - .03, zm + .03, fr, false);                                             // the two sashes meet here
    for (const z of [(z0 + zm) / 2, (zm + z1) / 2]) blk(R.back + .05, R.back + .08, (y0 + y1) / 2 - .05, (y0 + y1) / 2 + .05, z - .01, z + .01, fr, false);   // latches
    if (sill) rblk(iB - .02, iB + .14, y0 - .04, y0, z1 - .08, z0 + .08, .01, mat.white, false);
    cyl(.016, .016, z0 - z1 + 1.1, std('#B9A27F', { roughness: .4, metalness: .3 }), iB + .16, y1 + .14, zm, 8, G, false).rotation.x = Math.PI / 2;
    const cm = std('#ffffff', { map: curtainTex, roughness: .9, side: THREE.DoubleSide }), lace = std('#ffffff', { map: T.lace, roughness: .9, side: THREE.DoubleSide, transparent: true, opacity: .5 });
    for (const z of [z0 + .32, z1 - .32]) { const c = mesh(pleatGeo(.62, y1 - y0 + .45, 5), cm, iB + .2, (y0 + y1) / 2 - .03, z, G, false); c.rotation.y = Math.PI / 2; }
    const lw = (z0 - z1) * .42, l = mesh(pleatGeo(lw, y1 - y0 + .3, 9, .035), lace, iB + .13, (y0 + y1) / 2 + .03, z1 + .36 + lw / 2, G, false); l.rotation.y = Math.PI / 2;
  };
  win(bw0, bw1, by0, by1, T.blueCurtain, true);
  win(gd0, gd1, fl + .01, gy1, T.yellowCurtain, false);

  // ---------- doors: the entrance (201, from the corridor), the bathroom and the bedroom (3691 opens them)
  const hm = std('#B8BCC2', { roughness: .2, metalness: .8 });
  const door = (hx, hz, w, axis, faceMat, plate, slide = 0, backMat = null) => {   // slide ±1: a 引き戸 that slides along the wall that way (3691); backMat: the inside face, if not the same
    const gD = new THREE.Group(); gD.position.set(hx, axis === 'z' ? FY : fl, hz); scene.add(gD);
    const edge = std('#8A8E95');
    if (axis === 'z') mesh(new THREE.BoxGeometry(.05, dh, w - .02), [faceMat, backMat || faceMat, edge, edge, edge, edge], 0, dh / 2, -w / 2, gD);
    else mesh(new THREE.BoxGeometry(w - .02, 1.98, .04), [edge, edge, edge, edge, faceMat, faceMat], -w / 2, .99, 0, gD);
    if (plate) { const p = mesh(new THREE.PlaneGeometry(.5, .23), std('#ffffff', { map: plate }), .03, 1.72, -w / 2, gD, false); p.rotation.y = Math.PI / 2; }
    const px = -w / 2 - slide * (w / 2 - .09);   // a 引手 (recessed pull) near the edge that closes against the frame
    if (slide) for (const s of [1, -1]) blk(px - .015, px + .015, .85, 1.1, s * .02 - .004, s * .02 + .004, std('#4A4D52', { roughness: .4 }), false, gD);
    else for (const s of [1, -1]) {   // a round rose and a lever handle on each side
      if (axis === 'z') { mesh(new THREE.CylinderGeometry(.028, .028, .02, 14), hm, s * .035, 1.0, -w + .1, gD, false).rotation.z = Math.PI / 2; mesh(rboxGeo(.025, .025, .13, .01), hm, s * .055, 1.0, -w + .15, gD, false); }
      else { mesh(new THREE.CylinderGeometry(.028, .028, .02, 14), hm, -w + .1, .95, s * .03, gD, false).rotation.x = Math.PI / 2; mesh(rboxGeo(.13, .022, .022, .009), hm, -w + .15, .95, s * .045, gD, false); }
    }
    return gD;
  };
  // inside, the steel door is plain: the corridor face (doorMat) has a painted room number that only the 201 plate covers
  R.doors.push({ id: 'entrance', g: door(R.front - .06, ed0, ed0 - ed1, 'z', doorMat(1), sakurasouNumber(201), 0, std('#C4C8CD', { roughness: .5, metalness: .2 })), open: 0, target: 0,
    lane: { x0: iF - .35, x1: R.front + .2, z0: ed1, z1: ed0 }, leaf: { x0: R.front - .95, x1: R.front - .06, z0: ed0 - .05, z1: ed0 + .02 },
    spots: [[R.front + .55, -33.75, FY], [R.front - .6, -33.95, FY]] });
  const innerFace = M(T.whiteDoor, 1, 1, { roughness: .45 });
  for (const [id, s] of [['bath', bd], ['bedroom', rd]]) R.doors.push({ id, g: id === 'bath' ? door(s.x1, w1 + .1, s.x1 - s.x0, 'x', innerFace, null, -1) : door(s.x1, w1, s.x1 - s.x0, 'x', innerFace), open: 0, target: 0,
    slide: id === 'bath' ? -1 : 0, hx: s.x1, w: s.x1 - s.x0,   // the bathroom side has sliding doors: nothing swings into the small 洗面所
    lane: { x0: s.x0, x1: s.x1, z0: w1 - .4, z1: w1 + .4 }, leaf: id === 'bath' ? null : { x0: s.x1 - .04, x1: s.x1 + .04, z0: w1, z1: w1 + .9 },
    spots: [[(s.x0 + s.x1) / 2, w1 - .6, fl], [(s.x0 + s.x1) / 2 - .25, w1 + .6, fl]] });
  const tag = t => canvasTex(128, 48, (c, w, h) => { c.fillStyle = '#FFFDF8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#B9A27F'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); canvasText(c, t, w / 2, h / 2 + 2, 24, '#5A4A3A'); });
  for (const [dr, t] of [[R.doors[1], 'おふろ'], [R.doors[2], 'しんしつ']]) { const p = mesh(new THREE.PlaneGeometry(.26, .1), std('#ffffff', { map: tag(t) }), -.45, 1.55, -.022, dr.g, false); p.rotation.y = Math.PI; }
  for (const dr of R.doors) { dr.g.traverse(o => { if (o.isMesh) o.userData.noCollide = true; }); dynAll(dr.g); }
  // light switches (3692) and a few outlets
  const plateM = std('#FAFAF7', { roughness: .35 }), rocker = std('#ECEBE6', { roughness: .3 });
  const switchAt = (x, y, z, ax, s) => {
    if (ax === 'x') { rblk(x - .012 * s, x, y - .065, y + .065, z - .045, z + .045, .006, plateM, false); blk(x - .02 * s, x - .01 * s, y - .03, y + .03, z - .02, z + .02, rocker, false); }
    else { rblk(x - .045, x + .045, y - .065, y + .065, z, z + .012 * s, .006, plateM, false); blk(x - .02, x + .02, y - .03, y + .03, z + .01 * s, z + .02 * s, rocker, false); }
  };
  R.switches = [['ldk', iF, fl + 1.2, -32.75], ['bath', bd.x1 + .16, fl + 1.2, w1 + .05], ['bed', rd.x0 - .16, fl + 1.2, w1 + .05]];
  switchAt(iF, fl + 1.2, -32.75, 'x', 1); switchAt(bd.x1 + .16, fl + 1.2, w1 + .05, 'z', 1); switchAt(rd.x0 - .16, fl + 1.2, w1 + .05, 'z', 1);
  for (const [x, z, ax, s] of [[-16.9, iS, 'z', 1], [-14.0, iS, 'z', 1], [-16.2, iN, 'z', -1], [iB, -33.0, 'x', 1]]) {
    if (ax === 'z') rblk(x - .04, x + .04, fl + .22, fl + .34, z, z + .01 * s, .004, plateM, false);
    else rblk(x, x + .01 * s, fl + .22, fl + .34, z - .04, z + .04, .004, plateM, false);
  }

  // ---------- furniture (helpers the other room files use)
  Object.assign(C, { door, lamp, tag, switchAt, ih, dh, newDoor: dr => { dr.g.traverse(o => { if (o.isMesh) o.userData.noCollide = true; }); dynAll(dr.g); R.doors.push(dr); } });
  myRoomLDK(C);
  myRoomBedBath(C);
  myRoomDetails(C);   // 2596: the small things, soft corners and window light
  myRoomOutside(C);   // 2597: the balcony and the view
}
// floor height inside room 201 for feet at `cur`: undefined = not here, null = a wall or furniture
function room201Y(x, z, cur) {
  const R = ROOM201, r = .3;
  if (!R.FY || cur < 1.4 || z > R.zN + .4 || z < R.zS - .4 || x < R.back - .2) return undefined;
  const ent = R.doors[0], inRect = (q, e = 0) => x > q.x0 - e && x < q.x1 + e && z > q.z0 - e && z < q.z1 + e;
  const band = d => d.id === 'entrance' ? Math.abs(z - (d.lane.z0 + d.lane.z1) / 2) < .2 : Math.abs(x - (d.lane.x0 + d.lane.x1) / 2) < .2;
  if (x >= R.front) return x < R.front + r && z < R.zN && z > R.zS && !(ent && ent.open > .8 && band(ent)) ? null : undefined;   // the corridor side
  if (z > R.zN || z < R.zS) return null;
  const lane = R.doors.find(d => inRect(d.lane));
  if (lane) { if (lane.open < .8 || !band(lane)) return null; }      // through a doorway: only when it's open, down the middle
  else for (const s of R.solid) if (inRect(s, r)) return null;
  for (const d of R.doors) if (d !== lane && d.open > .5 && d.leaf && inRect(d.leaf, r)) return null;   // an open door's leaf (sliding doors have none)
  const g = R.genkan;
  return x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1 ? R.FY : R.FY + .15;
}
// how far in (−x) you may walk at さくら荘 (370-loop.js): into room 201 upstairs, to the facade on the ground
function sakurasouMinX() { return player.fy > 1.4 ? ROOM201.back + .3 : SKS.wall + .3; }
