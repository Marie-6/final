// ---------------------------------------------------------------- room 201: the details (called last by buildMyRoom, 2593)
// What makes the flat feel lived-in and painted rather than flat:
//   1. soft shading where walls meet the floor and the ceiling (cheap ambient occlusion)
//   2. sunlight through the back windows: bright patches on the floor and faint shafts in the air (R.sunFx, hidden at night by 3692)
//   3. the small things: kitchen clutter, a wire rack, cups and chopsticks, an intercom, AC pipe covers, a cork board,
//      a trash can, a bear on the bed, a backpack, a jacket on a hook, a poster, a cable to the TV.
function myRoomDetails(C) {
  const { R, G, T, M, mat, fl, top, iF, iB, iN, iS, w1, w2, blk, rblk, solid, faceX, faceZ, floorPlane } = C;
  const { steel, black, white, oak, walnut } = mat;
  const cyl0 = (r0, r1, h, m, x, y, z, seg = 16) => cyl(r0, r1, h, m, x, y, z, seg, G, false);
  const flatM = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...o });

  // ---------- 1. corner shading: on the wall just above the floor and below the ceiling, and on the floor along the wall
  const aoM = flatM(T.ao), aoTop = flatM(T.ao, { opacity: .6 }), aoFloor = flatM(T.ao, { opacity: .8 });
  const ao = (ax, a0, a1, c, s, ceilingToo = true) => {   // a wall along x at z = c (ax 'z') or along z at x = c (ax 'x'); s: which way it faces
    const len = Math.abs(a1 - a0), mid = (a0 + a1) / 2, ry = ax === 'z' ? (s > 0 ? 0 : Math.PI) : (s > 0 ? Math.PI / 2 : -Math.PI / 2);
    const at = (h, y, m, flip) => { const p = mesh(new THREE.PlaneGeometry(len, h), m, ax === 'z' ? mid : c + s * .03, y, ax === 'z' ? c + s * .03 : mid, G, false); p.rotation.set(0, ry, flip ? Math.PI : 0); p.renderOrder = 1; };
    at(.38, fl + .19, aoM, false);
    if (ceilingToo) at(.3, top - .15, aoTop, true);
    const f = mesh(new THREE.PlaneGeometry(len, .32), aoFloor, ax === 'z' ? mid : c + s * .16, fl + .004, ax === 'z' ? c + s * .16 : mid, G, false);
    f.rotation.set(-Math.PI / 2, 0, ax === 'z' ? (s > 0 ? Math.PI : 0) : (s > 0 ? -Math.PI / 2 : Math.PI / 2)); f.renderOrder = 1;
  };
  const rd = [-15.15, -14.25], bd = [-12.45, -11.55], p = -29.75, td = [-13.25, -12.65], wd = [-11.85, -11.1];
  // LDK
  ao('z', iB, iF, iS, 1);
  for (const [a, b] of [[iB, rd[0] - .04], [rd[1] + .04, bd[0] - .04], [bd[1] + .04, iF]]) ao('z', a, b, w1 - .05, -1);
  for (const [a, b] of [[w1, -32.3], [-35.1, iS]]) ao('x', a, b, iB, 1);
  for (const [a, b] of [[w1, -32.6], [-34.9, iS]]) ao('x', a, b, iF, -1);
  // bedroom
  for (const [a, b] of [[iB, rd[0] - .04], [rd[1] + .04, w2 - .05]]) ao('z', a, b, w1 + .05, 1);
  ao('z', iB, w2 - .05, iN, -1); ao('x', w1 + .05, iN, iB, 1); ao('x', w1 + .05, iN, w2 - .05, -1);
  // 洗面所 and トイレ
  for (const [a, b] of [[w2 + .05, bd[0] - .04], [bd[1] + .04, iF]]) ao('z', a, b, w1 + .05, 1);
  for (const [a, b] of [[w2 + .05, td[0] - .04], [td[1] + .04, wd[0] - .04], [wd[1] + .04, iF]]) ao('z', a, b, p - .05, -1);
  ao('x', w1 + .05, p - .05, w2 + .05, 1); ao('x', w1 + .05, p - .05, iF, -1);
  ao('z', w2 + .05, -12.35, iN, -1); ao('x', p + .05, iN, w2 + .05, 1); ao('x', p + .05, iN, -12.35, -1);

  // ---------- 2. sunlight from the back windows (they face +x into the room): floor patches and soft shafts
  R.sunFx = [];
  const sunM = new THREE.MeshBasicMaterial({ color: '#FFD49A', map: T.sunPatch, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false });
  const shaftM = new THREE.MeshBasicMaterial({ color: '#FFE6B8', map: T.shaft, transparent: true, opacity: .075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const X = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(-1, 1.15, 0).normalize(), N = new THREE.Vector3().crossVectors(X, Y), basis = new THREE.Matrix4().makeBasis(X, Y, N);
  const sun = (z0, z1, y0, y1) => {
    const zw = Math.abs(z1 - z0), zm = (z0 + z1) / 2, slope = 1 / 1.15;              // light falls 1.15 m for every 1 m it travels in
    const fx0 = iB + (y0 - fl) * slope, fx1 = iB + (y1 - fl) * slope;                // where the window's bottom and top edges land
    const patch = mesh(new THREE.PlaneGeometry(fx1 - fx0, zw * .96), sunM, (fx0 + fx1) / 2, fl + .006, zm, G, false);
    patch.rotation.set(-Math.PI / 2, 0, 0); patch.renderOrder = 2; R.sunFx.push(patch); dynamic.add(patch);   // kept out of mergeStatic (300) so 3692 can hide it at night
    for (const y of [y0 + .15, (y0 + y1) / 2, y1 - .15]) {
      const L = Math.hypot((y - fl) * slope, y - fl);
      const s = mesh(new THREE.PlaneGeometry(zw * .9, L), shaftM, iB + (y - fl) * slope / 2, (y + fl) / 2, zm, G, false);
      s.quaternion.setFromRotationMatrix(basis); s.renderOrder = 3; R.sunFx.push(s); dynamic.add(s);
    }
  };
  sun(-28.8, -30.2, fl + .85, fl + 2.05);   // bedroom window (2593 bw0/bw1)
  sun(-32.3, -35.1, fl + .01, fl + 2.1);    // the balcony door (gd0/gd1)

  // ---------- 3. the small things
  const ktop = fl + .86;
  // kitchen: a spice shelf on the backsplash, dish soap and a sponge, a paper towel roll, a frying pan, an electric kettle,
  // the water heater remote, a striped kitchen mat, two trash bins at the counter's end
  rblk(-12.98, -12.42, ktop + .3, ktop + .315, iS + .005, iS + .12, .004, steel, false);
  for (let i = 0; i < 6; i++) { const x = -12.92 + i * .09; cyl0(.022, .022, .1, std(['#F4F4F2', '#C8372F', '#E3B23C', '#3E7D5A', '#8A5A3A', '#2B2B2E'][i], { roughness: .3 }), x, ktop + .365, iS + .06); cyl0(.023, .023, .02, std(i % 2 ? '#2B2B2E' : '#D8433F'), x, ktop + .425, iS + .06); }
  cyl0(.03, .032, .19, std('#7DCFB6', { roughness: .2, transparent: true, opacity: .85 }), -12.3, ktop + .095, iS + .06); cyl0(.012, .012, .03, std('#F4F4F2'), -12.3, ktop + .205, iS + .06, 8);
  rblk(-12.42, -12.34, ktop, ktop + .03, iS + .12, iS + .18, .008, std('#B9E06A'), false);
  const ptw = cyl0(.055, .055, .26, std('#FFFFFF', { roughness: .85 }), -12.55, fl + 1.5, iS + .1, 16); ptw.rotation.z = Math.PI / 2;
  for (const x of [-12.7, -12.4]) blk(x - .006, x + .006, fl + 1.5, fl + 1.58, iS + .08, iS + .12, steel, false);
  const pan = new THREE.Group(); pan.position.set(-14.27, fl + 1.28, iS + .04); G.add(pan);
  cyl(.12, .1, .04, std('#2B2B2E', { roughness: .35, metalness: .4 }), 0, 0, 0, 24, pan, false).rotation.x = Math.PI / 2;
  rblk(-.012, .012, .1, .3, -.012, .012, .006, std('#6E4F3E'), false, pan);
  const kt = new THREE.Group(); kt.position.set(-14.28, ktop, iS + .32); G.add(kt);
  cyl(.075, .085, .2, std('#F7F7F5', { roughness: .3 }), 0, .1, 0, 20, kt, false); cyl(.06, .075, .03, std('#E8E8E4'), 0, .215, 0, 20, kt, false);
  mesh(new THREE.TorusGeometry(.07, .013, 6, 14, Math.PI), std('#2B2B2E'), .07, .13, 0, kt, false).rotation.z = -Math.PI / 2;
  cyl(.09, .09, .015, std('#2B2B2E'), 0, .0075, 0, 20, kt, false);
  rblk(-11.82, -11.7, fl + 1.2, fl + 1.32, iS + .004, iS + .02, .006, std('#F7F7F4'), false);
  faceZ(.08, .04, std('#2E4A3A', { emissive: 0x7ed49a, emissiveIntensity: .5 }), -11.76, fl + 1.28, iS + .021, 1);
  const stripe = canvasTex(256, 64, (g, W, Hh) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#E9DFC9' : '#8FB59A'; g.fillRect(i * 16, 0, 16, Hh); } g.strokeStyle = '#6E8F78'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, Hh - 6); });
  floorPlane(-14.3, -11.7, iS + .68, iS + 1.1, std('#ffffff', { map: stripe, roughness: 1 }), fl + .007);
  for (const [z, c] of [[iS + .02, '#DADDDF'], [iS + .31, '#8FA3BF']]) { rblk(-11.58, -11.33, fl, fl + .52, z, z + .27, .02, std(c, { roughness: .4 }), false); rblk(-11.59, -11.32, fl + .52, fl + .55, z - .005, z + .275, .01, std(shade(c, .85)), false); }
  solid(-11.6, -11.3, iS, iS + .6);
  // a wire rack between the TV unit and the fridge: storage boxes, a toaster, bottles
  const wr = { x0: -15.6, x1: -15.2, z0: iS + .02, z1: iS + .38 };
  for (const x of [wr.x0, wr.x1]) for (const z of [wr.z0, wr.z1]) cyl0(.008, .008, 1.2, steel, x, fl + .6, z, 6);
  for (const y of [.08, .5, .9, 1.2]) { blk(wr.x0, wr.x1, fl + y - .004, fl + y, wr.z0, wr.z1, std('#C9CDD2', { metalness: .6, roughness: .35, transparent: true, opacity: .9 }), false); }
  rblk(wr.x0 + .03, wr.x1 - .03, fl + .08, fl + .38, wr.z0 + .03, wr.z1 - .03, .02, std('#F2EEE4', { roughness: .6 }), false);
  for (const [dx, c, h] of [[.08, '#D8433F', .26], [.17, '#F2C230', .22], [.27, '#7FB6E6', .3]]) cyl0(.035, .035, h, std(c, { roughness: .3 }), wr.x0 + dx, fl + .5 + h / 2, wr.z0 + .2);
  const ts = new THREE.Group(); ts.position.set((wr.x0 + wr.x1) / 2, fl + .9, (wr.z0 + wr.z1) / 2); G.add(ts);
  mesh(rboxGeo(.3, .2, .24, .04), std('#E8E2D6', { roughness: .4 }), 0, .1, 0, ts); for (const dz of [-.05, .05]) blk(-.1, .1, .198, .202, dz - .015, dz + .015, std('#3A3330'), false, ts);
  rblk(wr.x0 + .04, wr.x1 - .04, fl + 1.2, fl + 1.36, wr.z0 + .04, wr.z1 - .04, .02, M(T.pillowY, 1, 1, { roughness: .8 }), false);
  solid(wr.x0, wr.x1, iS, wr.z1);
  // the dining table: two cups, two pairs of chopsticks on rests, a soy sauce bottle
  const tH = fl + .72;
  for (const [x, z] of [[-13.7, -32.62], [-13.1, -33.18]]) {
    lathe([[0, 0], [.033, 0], [.04, .08], [.041, .085]], std(x < -13.4 ? '#E9E2D0' : '#7FA8C9', { roughness: .35 }), x + .12, tH, z);
    for (const d of [-.008, .008]) { const c = rblk(x - .11, x + .11, tH + .012, tH + .02, z + d - .004, z + d + .004, .002, std('#7A5034'), false); }
    rblk(x - .02, x + .02, tH, tH + .012, z - .016, z + .016, .004, std('#F4F4F2'), false);
  }
  cyl0(.022, .028, .12, std('#3A2A22', { roughness: .2, transparent: true, opacity: .9 }), -13.25, tH + .06, -32.85); cyl0(.015, .015, .025, std('#D8433F'), -13.25, tH + .13, -32.85, 10);
  // the TV's cable down to the outlet, a small plant on the TV unit, a zabuton on the rug
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-16.75, fl + .7, iS + .19), new THREE.Vector3(-16.85, fl + .44, iS + .1), new THREE.Vector3(-16.9, fl + .35, iS + .03), new THREE.Vector3(-16.9, fl + .28, iS + .012)]), 16, .006, 6), black, 0, 0, 0, G, false);
  lathe([[0, 0], [.05, 0], [.06, .08]], std('#E8E2D6'), -17.02, fl + .46, iS + .36); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(.03, 8, 6), std('#6FA85E', { roughness: .7 }), -17.02 + Math.cos(i * .9) * .03, fl + .56 + (i % 3) * .015, iS + .36 + Math.sin(i * .9) * .03, G, false); l.scale.set(.6, 1.3, .6); l.rotation.z = Math.cos(i) * .5; }
  rblk(-16.75, -16.27, fl + .006, fl + .07, -34.27, -33.85, .03, M(T.chairFab, 2, 2, { roughness: .95 }), false);
  // the AC pipe covers (both units), the intercom by the door, a hook rail with a tote bag in the 玄関
  rblk(-16.06, -15.92, fl + 1.94, fl + 2.12, iS, iS + .09, .015, std('#EEEDE8', { roughness: .5 }), false);
  rblk(-16.22, -16.08, fl + 1.94, fl + 2.12, iN - .09, iN, .015, std('#EEEDE8', { roughness: .5 }), false);
  rblk(iF - .03, iF, fl + 1.32, fl + 1.5, -32.6, -32.42, .01, std('#F2F2EE'), false);
  faceX(.1, .07, std('#22303C', { emissive: 0x3a5a70, emissiveIntensity: .3, roughness: .2 }), iF - .031, fl + 1.44, -32.51, -1);
  cyl0(.012, .012, .01, std('#7DB83A', { emissive: 0x7db83a, emissiveIntensity: .4 }), iF - .034, fl + 1.36, -32.51, 10).rotation.z = Math.PI / 2;
  blk(iF - .03, iF, fl + 1.6, fl + 1.63, -32.05, -31.75, walnut, false);
  for (const z of [-32.0, -31.8]) blk(iF - .07, iF - .03, fl + 1.58, fl + 1.6, z - .006, z + .006, steel, false);
  rblk(iF - .1, iF - .03, fl + 1.12, fl + 1.5, -32.07, -31.78, .03, std('#C9B48F', { roughness: .9 }), false);
  for (const z of [-32.0, -31.85]) { const h = mesh(new THREE.TorusGeometry(.07, .008, 6, 12, Math.PI), std('#C9B48F'), iF - .065, fl + 1.5, z, G, false); h.rotation.y = Math.PI / 2; }
  // a poster and the calendar on the dining-side wall
  rblk(-14.12, -13.78, fl + 1.12, fl + 1.6, w1 - .075, w1 - .05, .004, walnut, false); faceZ(.3, .44, std('#ffffff', { map: T.poster }), -13.95, fl + 1.36, w1 - .077, -1);
  faceZ(.26, .36, std('#ffffff', { map: T.calendar }), -12.85, fl + 1.42, w1 - .056, -1);

  // bedroom: a cork board by the window, a mesh trash can, a bear on the bed, a backpack, a jacket on a hook, a phone charging
  faceX(.48, .33, std('#ffffff', { map: T.cork, roughness: .9 }), iB + .012, fl + 1.42, -30.55, 1);
  lathe([[0, 0], [.1, 0], [.12, .3], [.125, .31]], std('#9AA0A8', { roughness: .4, metalness: .4, side: THREE.DoubleSide }), -17.62, fl, -30.5);
  for (const [dx, dz] of [[0, 0], [.04, .03]]) mesh(new THREE.SphereGeometry(.04, 8, 6), white, -17.62 + dx, fl + .26, -30.5 + dz, G, false);
  solid(-17.78, -17.46, -30.66, -30.34);
  const bear = new THREE.Group(); bear.position.set(-16.9, fl + .6, -27.85); bear.rotation.y = .9; G.add(bear);
  const fur = std('#C9935E', { roughness: .95 });
  mesh(new THREE.SphereGeometry(.1, 14, 12), fur, 0, .09, 0, bear).scale.y = 1.1; mesh(new THREE.SphereGeometry(.075, 14, 12), fur, 0, .25, 0, bear);
  for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(.03, 10, 8), fur, s * .055, .31, 0, bear, false); mesh(new THREE.SphereGeometry(.035, 10, 8), fur, s * .09, .05, .05, bear, false); mesh(new THREE.SphereGeometry(.03, 10, 8), fur, s * .1, .14, .02, bear, false); mesh(new THREE.SphereGeometry(.008, 6, 6), black, s * .025, .27, .066, bear, false); }
  mesh(new THREE.SphereGeometry(.03, 10, 8), std('#EED9B8'), 0, .235, .06, bear, false); mesh(new THREE.SphereGeometry(.01, 6, 6), black, 0, .245, .088, bear, false);
  const bp = new THREE.Group(); bp.position.set(-15.32, fl, -27.62); bp.rotation.y = -.3; G.add(bp);
  mesh(rboxGeo(.3, .4, .18, .07), std('#3B5A8A', { roughness: .8 }), 0, .2, 0, bp); mesh(rboxGeo(.22, .16, .06, .03), std('#2F4A73', { roughness: .8 }), 0, .14, .1, bp, false);
  mesh(new THREE.TorusGeometry(.06, .012, 6, 12, Math.PI), std('#2F4A73'), 0, .4, 0, bp, false);
  solid(-15.5, -15.14, -27.75, -27.48);
  blk(w2 - .09, w2 - .05, fl + 1.66, fl + 1.68, -30.1, -29.9, steel, false);
  const jk = new THREE.Group(); jk.position.set(w2 - .12, fl + 1.65, -30.0); G.add(jk);
  mesh(rboxGeo(.08, .55, .4, .05), std('#8A6A45', { roughness: .85 }), 0, -.3, 0, jk); for (const s of [-1, 1]) { const sl = mesh(rboxGeo(.07, .5, .1, .04), std('#7C5E3C', { roughness: .85 }), -.01, -.3, s * .22, jk, false); sl.rotation.x = s * .12; }
  rblk(-17.85, -17.66, fl + .95, fl + .958, -27.55, -27.47, .003, std('#22262B'), false);   // a phone on the headboard shelf
}
