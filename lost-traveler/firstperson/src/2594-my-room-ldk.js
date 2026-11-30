// ---------------------------------------------------------------- room 201: the 玄関, kitchen, dining and living corner (furniture)
// Called from buildMyRoom (2593) with its helpers in C. Footprints added to R.solid keep you out; seats come from addSeat.
// Things the interactions use (3692): R.things.tap, .kettle, .fridge (door group), .tv (screen).
function lathe(points, mat, x, y, z, parent, seg = 20) {          // a turned shape from [radius, height] pairs
  return mesh(new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), seg), mat, x, y, z, parent, false);
}
function myRoomLDK(C) {
  const { R, G, T, M, mat, fl, top, iF, iS, w1, blk, rblk, solid, faceX, faceZ, floorPlane } = C;
  const { white, steel, black, oak, walnut, plastic } = mat;
  const cyl0 = (r0, r1, h, m, x, y, z, seg = 16) => cyl(r0, r1, h, m, x, y, z, seg, G, false);

  // ---------- 玄関: shoe cabinet with doors and a top, slippers, an umbrella stand, a mat
  const sc = { x0: -11.25, x1: -10.2, z0: w1 - .4, z1: w1 - .04 };
  rblk(sc.x0, sc.x1, fl + .06, fl + .92, sc.z0, sc.z1, .01, oak);
  blk(sc.x0 + .02, sc.x1 - .02, fl, fl + .06, sc.z0 + .03, sc.z1 - .02, walnut, false);
  for (const [a, b] of [[sc.x0 + .02, (sc.x0 + sc.x1) / 2 - .005], [(sc.x0 + sc.x1) / 2 + .005, sc.x1 - .02]]) {
    faceZ(b - a, .8, M(T.cabDoor), (a + b) / 2, fl + .49, sc.z0 - .003, -1);
    blk((a + b) / 2 + (a < -10.8 ? .18 : -.18) - .01, (a + b) / 2 + (a < -10.8 ? .18 : -.18) + .01, fl + .62, fl + .78, sc.z0 - .02, sc.z0 - .005, steel, false);
  }
  rblk(sc.x0 - .02, sc.x1 + .02, fl + .92, fl + .95, sc.z0 - .02, sc.z1, .008, walnut, false);
  cyl0(.05, .04, .1, std('#C9744F'), -10.5, fl + 1.0, sc.z0 + .18); mesh(new THREE.SphereGeometry(.07, 10, 8), std('#5F8F52', { roughness: .8 }), -10.5, fl + 1.1, sc.z0 + .18, G, false);
  rblk(-11.0, -10.82, fl + .95, fl + .965, sc.z0 + .1, sc.z0 + .26, .005, std('#C9A57A'), false);                  // key tray
  solid(sc.x0, sc.x1, sc.z0, w1);
  for (const [z, c] of [[-33.45, '#3A3A40'], [-33.85, '#C8643B']]) for (const dz of [-.06, .06]) rblk(-10.82, -10.52, R.FY, R.FY + .09, z + dz - .045, z + dz + .045, .03, std(c, { roughness: .6 }), false);   // shoes
  for (const dz of [-.07, .07]) rblk(-11.62, -11.36, fl, fl + .035, -33.75 + dz - .05, -33.75 + dz + .05, .015, std('#7FA8C9', { roughness: .8 }), false);   // slippers
  cyl0(.11, .1, .45, std('#8A8F96', { roughness: .4, metalness: .5 }), -10.32, R.FY + .225, -34.7); solid(-10.45, -10.2, -34.85, -34.55);
  for (const [dx, c] of [[-.03, '#2F5D8A'], [.03, '#C8372F']]) { const u = cyl0(.012, .012, .8, std(c), -10.32 + dx, R.FY + .5, -34.7 + dx); u.rotation.z = dx * 2; }
  floorPlane(-10.95, -10.25, -34.1, -33.4, std('#7A6A5A', { roughness: 1 }), R.FY + .008);

  // ---------- kitchen along the south wall
  const k0 = -11.6, k1 = -14.4, kz0 = iS, kz1 = iS + .62, kzc = (kz0 + kz1) / 2, ktop = fl + .86;
  blk(k1, k0, fl, fl + .08, kz0, kz1 - .06, std('#3A302A'), false);                                               // toe kick
  blk(k1, k0, fl + .08, ktop - .04, kz0, kz1 - .02, oak);                                                       // carcass
  const doors = [[-11.6, -12.2], [-12.2, -12.8], [-12.8, -13.4], [-13.4, -13.9], [-13.9, -14.4]];
  for (const [a, b] of doors) {
    faceZ(Math.abs(b - a) - .01, .48, M(T.cabDoor), (a + b) / 2, fl + .36, kz1 - .018, 1);                       // doors below
    faceZ(Math.abs(b - a) - .01, .2, M(T.cabWide), (a + b) / 2, fl + .7, kz1 - .018, 1);                         // a drawer row
    rblk((a + b) / 2 - .09, (a + b) / 2 + .09, fl + .7, fl + .715, kz1 - .015, kz1 + .01, .006, steel, false);
    rblk(Math.max(a, b) - .07, Math.max(a, b) - .055, fl + .44, fl + .56, kz1 - .015, kz1 + .01, .006, steel, false);
  }
  rblk(k1 - .01, k0 + .01, ktop - .04, ktop, kz0, kz1 + .015, .012, std('#D9DCDF', { roughness: .2, metalness: .7 }));   // stainless top
  // sink: a recessed basin, drain, a curved mixer tap
  const sx = -12.0;
  blk(sx - .27, sx + .27, ktop - .19, ktop - .02, kz0 + .1, kz1 - .1, std('#AEB3B8', { roughness: .25, metalness: .7, side: THREE.BackSide }), false);
  blk(sx - .25, sx + .25, ktop - .195, ktop - .19, kz0 + .12, kz1 - .12, std('#9CA1A6', { roughness: .3, metalness: .7 }), false);
  cyl0(.03, .03, .005, black, sx, ktop - .185, kzc);
  rblk(sx - .27, sx + .27, ktop, ktop + .004, kz0 + .1, kz1 - .1, .01, std('#A9AEB3', { roughness: .2, metalness: .7 }), false);   // the basin, seen from above
  rblk(sx - .24, sx + .24, ktop + .004, ktop + .006, kz0 + .13, kz1 - .13, .03, std('#7C8287', { roughness: .3, metalness: .6 }), false);
  cyl0(.03, .03, .004, black, sx, ktop + .008, kzc);
  cyl0(.025, .03, .05, steel, sx, ktop + .025, iS + .07);
  cyl0(.012, .012, .26, steel, sx, ktop + .15, iS + .07);
  const spout = mesh(new THREE.TorusGeometry(.09, .012, 8, 16, Math.PI), steel, sx, ktop + .28, iS + .16, G, false); spout.rotation.y = Math.PI / 2;
  rblk(sx - .01, sx + .01, ktop + .19, ktop + .21, iS + .03, iS + .1, .005, steel, false).rotation.x = -.3;       // lever
  R.things.tap = { x: sx, y: ktop + .2, z: iS + .25 };
  // dish rack beside the sink with a few plates and cups, a cutting board, a sponge
  const rx = -11.78;
  blk(rx - .14, rx + .14, ktop, ktop + .1, kz0 + .1, kz0 + .45, std('#E8E8E4', { roughness: .4, transparent: true, opacity: .85 }), false);
  for (let i = 0; i < 4; i++) { const p = cyl0(.1, .1, .01, std(['#FFFFFF', '#F4E3C3', '#FFFFFF', '#BFD9E8'][i]), rx, ktop + .12, kz0 + .16 + i * .07, 24); p.rotation.x = Math.PI / 2 - .25; }
  lathe([[0, 0], [.03, 0], [.04, .08], [.036, .085]], std('#D8433F'), rx + .08, ktop + .1, kz0 + .38);
  rblk(-12.62, -12.32, ktop, ktop + .02, kzc - .12, kzc + .1, .005, std('#E8D4B0', { roughness: .6 }), false);   // cutting board
  rblk(-12.3, -12.24, ktop, ktop + .03, kz0 + .08, kz0 + .14, .008, std('#F2C230'), false);
  // gas stove: dark top, two burners with grates and knobs; the red kettle and a pot on top
  const gx0 = -14.1, gx1 = -13.2;
  rblk(gx0, gx1, ktop, ktop + .03, kz0 + .02, kz1 - .02, .01, std('#2A2B2E', { roughness: .3 }));
  for (const bx of [-13.88, -13.42]) {
    cyl0(.075, .075, .01, std('#3C3D40', { roughness: .3, metalness: .5 }), bx, ktop + .035, kzc);
    mesh(new THREE.TorusGeometry(.085, .007, 6, 20), std('#1A1A1C'), bx, ktop + .05, kzc, G, false).rotation.x = Math.PI / 2;
    for (let a = 0; a < 4; a++) { const s = blk(bx - .09, bx + .09, ktop + .045, ktop + .055, kzc - .006, kzc + .006, std('#1A1A1C'), false); s.rotation.y = a * Math.PI / 4; }
    mesh(new THREE.CylinderGeometry(.016, .016, .025, 12), std('#C9CDD2', { metalness: .6, roughness: .3 }), bx, fl + .78, kz1 + .005, G, false).rotation.x = Math.PI / 2;
  }
  const kettle = new THREE.Group(); kettle.position.set(-13.42, ktop + .06, kzc); G.add(kettle);
  const red = std('#D8433F', { roughness: .3 });
  lathe([[0, 0], [.1, 0], [.11, .03], [.105, .1], [.08, .15], [.03, .17], [0, .175]], red, 0, 0, 0, kettle, 24);
  const sp = cyl(.012, .02, .12, red, -.1, .1, 0, 8, kettle, false); sp.rotation.z = .9;
  const hd = mesh(new THREE.TorusGeometry(.07, .01, 6, 16, Math.PI), black, 0, .17, 0, kettle, false); hd.rotation.y = Math.PI / 2;
  R.things.kettle = kettle;
  lathe([[0, 0], [.11, 0], [.11, .12], [.115, .125]], std('#B9BEC4', { metalness: .7, roughness: .25, side: THREE.DoubleSide }), -13.88, ktop + .06, kzc);   // pot
  for (const s of [-1, 1]) blk(-13.88 + s * .14 - .02, -13.88 + s * .14 + .02, ktop + .15, ktop + .165, kzc - .01, kzc + .01, black, false);
  // rice cooker, spice tray, a toaster
  const rc = new THREE.Group(); rc.position.set(-12.85, ktop, kzc - .05); G.add(rc);
  mesh(rboxGeo(.26, .2, .26, .08), std('#F5F3EE', { roughness: .3 }), 0, .1, 0, rc); mesh(rboxGeo(.26, .03, .26, .012), std('#D9D5CC'), 0, .205, 0, rc, false);
  rblk(-.06, .06, .08, .12, .125, .14, .005, std('#9AA0A8'), false, rc);
  for (let i = 0; i < 4; i++) cyl0(.022, .022, .08, std(['#C8372F', '#E3B23C', '#3E7D5A', '#8A5A3A'][i]), -11.68 - i * .055, ktop + .04, kz0 + .07);
  // backsplash, wall cabinets (doors, handles, a light strip below), the hood
  faceZ(k0 - k1, .72, M(T.subway, 2.6, 1), (k0 + k1) / 2, ktop + .36, iS + .004, 1);
  const wc = (a, b) => {
    rblk(a, b, fl + 1.58, fl + 2.24, iS, iS + .34, .008, oak, false);
    for (let x = a; x < b - .01; x += (b - a) / Math.round((b - a) / .5)) {
      const x2 = x + (b - a) / Math.round((b - a) / .5);
      faceZ(x2 - x - .01, .62, M(T.cabDoor), (x + x2) / 2, fl + 1.91, iS + .343, 1);
      rblk((x + x2) / 2 - .06, (x + x2) / 2 + .06, fl + 1.62, fl + 1.635, iS + .34, iS + .36, .005, steel, false);
    }
    blk(a + .03, b - .03, fl + 1.565, fl + 1.58, iS + .2, iS + .3, std('#FFF6E0', { emissive: 0xfff1d0, emissiveIntensity: .8 }), false);
  };
  wc(k1, -14.15); wc(-13.15, k0);
  const hood = new THREE.Group(); hood.position.set(-13.65, fl + 1.7, iS); G.add(hood);
  mesh(rboxGeo(.9, .14, .52, .02), std('#E8E9EB', { roughness: .3, metalness: .5 }), 0, 0, .26, hood);
  mesh(rboxGeo(.5, .66, .34, .02), std('#E8E9EB', { roughness: .3, metalness: .5 }), 0, .4, .17, hood, false);
  blk(-.38, .38, -.075, -.07, .06, .46, std('#5E6168', { roughness: .5 }), false, hood);
  solid(k1, k0, kz0, kz1);
  // a towel on the drawer handle, a utensil rail with a ladle and spatula
  const tw = blk(-12.55, -12.35, fl + .52, fl + .7, kz1 + .015, kz1 + .03, M(T.towel2), false);
  blk(-13.12, -12.7, fl + 1.45, fl + 1.47, iS + .03, iS + .05, steel, false);
  for (const [x, l] of [[-13.0, .2], [-12.85, .24]]) { cyl0(.006, .006, l, steel, x, fl + 1.46 - l / 2, iS + .05); cyl0(.03, .02, .02, steel, x, fl + 1.46 - l, iS + .05); }

  // ---------- the fridge: a tall two-door fridge, magnets and notes; the upper door opens (3692)
  const fx0 = -15.15, fx1 = -14.5, fz1 = iS + .68, fFront = fz1 - .05;
  rblk(fx0, fx1, fl, fl + 1.78, iS, fFront, .03, std('#D9DDE2', { roughness: .3, metalness: .3 }));
  blk(fx0 + .03, fx1 - .03, fl + .05, fl + 1.72, fFront - .02, fFront - .005, std('#F4F6F8', { emissive: 0xffffff, emissiveIntensity: .12 }), false);   // the lit inside
  for (const y of [.55, .95, 1.35]) blk(fx0 + .05, fx1 - .05, fl + y, fl + y + .015, iS + .08, fFront - .03, std('#EEF4F8', { transparent: true, opacity: .8 }), false);
  for (const [x, y, c] of [[-14.98, .97, '#E8F0D8'], [-14.85, .97, '#F2C230'], [-14.7, 1.37, '#C8643B'], [-14.95, 1.37, '#FFFFFF']]) rblk(x - .04, x + .04, fl + y, fl + y + .2, iS + .2, iS + .3, .015, std(c), false);
  const fd = new THREE.Group(); fd.position.set(fx1, fl + .62, fFront); scene.add(fd);
  mesh(rboxGeo(fx1 - fx0, 1.15, .05, .02), std('#E1E5EA', { roughness: .3, metalness: .3 }), -(fx1 - fx0) / 2, .575, .025, fd);
  const ff = mesh(new THREE.PlaneGeometry(fx1 - fx0 - .04, 1.1), std('#ffffff', { map: T.fridgeFront, roughness: .35 }), -(fx1 - fx0) / 2, .575, .052, fd, false);
  mesh(rboxGeo(.025, .45, .03, .01), steel, -(fx1 - fx0) + .05, .45, .07, fd);
  fd.traverse(o => { if (o.isMesh) o.userData.noCollide = true; }); dynAll(fd); R.things.fridge = fd;
  rblk(fx0, fx1, fl + .02, fl + .6, fFront, fFront + .05, .02, std('#E1E5EA', { roughness: .3, metalness: .3 }), false);   // freezer drawer
  rblk(fx0 + .15, fx1 - .15, fl + .5, fl + .52, fFront + .05, fFront + .08, .008, steel, false);
  solid(fx0, fx1, iS, fz1);
  // a microwave on top of the fridge
  const mw = new THREE.Group(); mw.position.set((fx0 + fx1) / 2, fl + 1.78, iS + .25); G.add(mw);
  mesh(rboxGeo(.5, .3, .38, .02), std('#F3F3F0', { roughness: .35 }), 0, .15, 0, mw);
  blk(-.22, .08, .05, .25, .19, .195, std('#1E2226', { roughness: .1 }), false, mw);
  blk(.11, .22, .06, .25, .19, .195, std('#D9D9D4'), false, mw);
  blk(.14, .19, .2, .22, .195, .2, std('#4FD86A', { emissive: 0x4fd86a, emissiveIntensity: .6 }), false, mw);

  // ---------- the dining table: rounded top, apron, tapered legs; placemats, a fruit bowl, a tissue box; four chairs
  const tx0 = -14.0, tx1 = -12.8, tz0 = -33.3, tz1 = -32.5, tH = fl + .72, tw0 = M(T.oakH, 1, 1, { roughness: .4 });
  rblk(tx0, tx1, tH - .04, tH, tz0, tz1, .015, tw0);
  blk(tx0 + .06, tx1 - .06, tH - .12, tH - .04, tz0 + .06, tz1 - .06, oak, false);
  for (const [x, z] of [[tx0 + .07, tz0 + .07], [tx1 - .07, tz0 + .07], [tx0 + .07, tz1 - .07], [tx1 - .07, tz1 - .07]]) cyl0(.025, .018, tH - .04 - fl, oak, x, fl + (tH - .04 - fl) / 2, z, 8);
  solid(tx0, tx1, tz0, tz1);
  for (const [x, z] of [[-13.7, tz1 - .15], [-13.1, tz1 - .15], [-13.7, tz0 + .15], [-13.1, tz0 + .15]]) floorPlane(x - .17, x + .17, z - .12, z + .12, std('#E9D9BC', { roughness: .9 }), tH + .002);
  lathe([[0, 0], [.07, 0], [.13, .06], [.14, .07]], std('#F4EEE2', { side: THREE.DoubleSide }), -13.4, tH, -32.9);
  for (const [dx, dz, c, r] of [[.03, .02, '#D8433F', .04], [-.04, .01, '#F2C230', .04], [0, -.04, '#7DB83A', .035], [.05, -.03, '#E8A33A', .035]]) mesh(new THREE.SphereGeometry(r, 12, 10), std(c, { roughness: .4 }), -13.4 + dx, tH + .05, -32.9 + dz, G, false);
  rblk(-13.0, -12.88, tH, tH + .08, -33.05, -32.8, .01, std('#FFFFFF'), false);
  const chairWood = M(T.oak, 1, 1, { roughness: .5 }), cush = M(T.seat, 1, 1, { roughness: .9 });
  for (const x of [-13.7, -13.1]) for (const [z, s] of [[tz1 + .42, 1], [tz0 - .42, -1]]) {
    const c = new THREE.Group(); c.position.set(x, fl, z); c.rotation.y = s > 0 ? 0 : Math.PI; G.add(c);
    mesh(rboxGeo(.42, .04, .4, .012), chairWood, 0, .43, 0, c);
    mesh(rboxGeo(.38, .05, .36, .02), cush, 0, .47, -.01, c, false);
    for (const [a, b] of [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]]) cyl(.016, .013, .43, chairWood, a, .215, b, 6, c, false);
    for (const a of [-.18, .18]) cyl(.016, .016, .5, chairWood, a, .7, .17, 6, c, false);
    mesh(rboxGeo(.4, .1, .025, .01), chairWood, 0, .92, .17, c, false);
    for (let i = 0; i < 3; i++) mesh(rboxGeo(.04, .3, .018, .006), chairWood, -.1 + i * .1, .7, .17, c, false);
    addSeat(x, z, s > 0 ? -Math.PI : 0, 1.15, fl); solid(x - .22, x + .22, z - .22, z + .22);
  }
  // the red pendant lamp over the table
  const px = (tx0 + tx1) / 2, pz = (tz0 + tz1) / 2;
  cyl0(.004, .004, .75, black, px, top - .375, pz, 4);
  cyl0(.04, .04, .03, black, px, top - .015, pz);
  const pend = new THREE.MeshStandardMaterial({ color: '#D8433F', roughness: .35, side: THREE.DoubleSide });
  lathe([[.03, .2], [.06, .19], [.18, .08], [.24, 0]], pend, px, top - .95, pz, G, 28);
  const bulb = new THREE.MeshStandardMaterial({ color: '#FFF4DA', emissive: 0xffe2a8, emissiveIntensity: 1.4 });
  mesh(new THREE.SphereGeometry(.05, 12, 10), bulb, px, top - .9, pz, G, false); R.rooms.ldk.glow.push(bulb);

  // ---------- the living corner: sofa with cushions and pillows, oval low table, rug, TV unit, a big plant, pictures, AC
  const sx0 = -17.6, sx1 = -15.5, sz0 = w1 - .9, sz1 = w1 - .05, sofa = M(T.sofa, 2, 1, { roughness: .95 }), sofaCush = M(T.cushion, 1, 1, { roughness: .95 });
  rblk(sx0 + .02, sx1 - .02, fl + .1, fl + .38, sz0, sz1, .05, sofa);
  rblk(sx0 + .02, sx1 - .02, fl + .38, fl + .82, sz1 - .22, sz1, .08, sofa);
  for (const x of [sx0 + .1, sx1 - .1]) rblk(x - .11, x + .11, fl + .1, fl + .62, sz0, sz1, .07, sofa);
  for (const [a, b] of [[sx0 + .21, (sx0 + sx1) / 2], [(sx0 + sx1) / 2, sx1 - .21]]) {
    rblk(a + .005, b - .005, fl + .38, fl + .5, sz0 + .02, sz1 - .2, .05, sofaCush);
    rblk(a + .01, b - .01, fl + .5, fl + .86, sz1 - .32, sz1 - .18, .07, sofaCush).rotation.x = -.12;
  }
  for (const x of [sx0 + .25, sx1 - .25]) for (const z of [sz0 + .05, sz1 - .05]) cyl0(.02, .015, .1, walnut, x, fl + .05, z, 6);
  for (const [x, t, r] of [[sx0 + .38, T.pillowY, .3], [sx1 - .38, T.pillowP, -.25]]) { const p = rblk(x - .18, x + .18, fl + .5, fl + .82, sz1 - .36, sz1 - .24, .06, M(t), false); p.rotation.set(-.2, 0, r); }
  for (const x of [-17.05, -16.05]) addSeat(x, w1 - .55, -Math.PI, 1.0, fl);
  solid(sx0, sx1, sz0, w1);
  floorPlane(-17.75, -15.25, -34.35, -32.55, std('#ffffff', { map: T.rug, roughness: 1 }), fl + .006);
  const lt = mesh(new THREE.CylinderGeometry(.6, .6, .04, 40), M(T.walnut, 1, 1, { roughness: .35 }), -16.5, fl + .34, -33.4, G); lt.scale.z = .55;
  for (const [x, z] of [[-16.95, -33.55], [-16.05, -33.55], [-16.95, -33.25], [-16.05, -33.25]]) cyl0(.022, .016, .32, walnut, x, fl + .16, z, 6);
  rblk(-16.75, -16.45, fl + .36, fl + .37, -33.5, -33.28, .004, std('#E3B23C'), false);                             // a magazine
  rblk(-16.3, -16.12, fl + .36, fl + .38, -33.45, -33.4, .008, black, false);                                         // the remote
  lathe([[0, 0], [.035, 0], [.04, .09], [.042, .095]], std('#FFFFFF', { roughness: .3 }), -16.25, fl + .36, -33.3);  // a mug
  solid(-17.1, -15.9, -33.75, -33.05);
  // the TV unit: low cabinet with shelves and drawers, a slim TV on a stand, a console, speakers, a photo
  const ty0 = -17.35, ty1 = -15.65, tz = iS + .44;
  rblk(ty0, ty1, fl + .06, fl + .46, iS, tz, .012, M(T.walnut, 2, 1, { roughness: .45 }));
  for (const x of [ty0 + .04, ty1 - .04]) blk(x - .02, x + .02, fl, fl + .06, iS + .05, tz - .05, black, false);
  blk(-16.8, -16.2, fl + .1, fl + .26, tz - .3, tz + .001, std('#1C1A18'), false);                                     // open shelf
  rblk(-16.75, -16.42, fl + .11, fl + .17, tz - .28, tz - .05, .01, std('#F4F4F2'), false);                            // a game console
  for (const [a, b] of [[ty0 + .04, -16.85], [-16.15, ty1 - .04]]) { faceZ(Math.abs(b - a), .32, M(T.cabWide), (a + b) / 2, fl + .26, tz + .002, 1); rblk((a + b) / 2 - .07, (a + b) / 2 + .07, fl + .36, fl + .37, tz, tz + .015, .005, steel, false); }
  blk(-16.65, -16.35, fl + .46, fl + .48, iS + .15, iS + .3, black, false); blk(-16.52, -16.48, fl + .48, fl + .6, iS + .2, iS + .23, black, false);
  rblk(-17.2, -15.8, fl + .58, fl + 1.38, iS + .2, iS + .25, .01, std('#151619', { roughness: .25 }));
  R.things.tv = faceZ(1.34, .74, new THREE.MeshStandardMaterial({ color: '#0B0C0F', emissive: 0xffffff, emissiveMap: T.tvOn, emissiveIntensity: 0, roughness: .15 }), -16.5, fl + .98, iS + .252, 1);
  for (const x of [-17.28, -15.72]) rblk(x - .05, x + .05, fl + .46, fl + .72, iS + .12, iS + .3, .02, std('#2A2A2E', { roughness: .5 }), false);
  rblk(-15.95, -15.8, fl + .46, fl + .62, iS + .08, iS + .1, .005, std('#C9A57A'), false).rotation.x = -.15;          // photo frame
  solid(ty0, ty1, iS, tz);
  // a big leafy plant in the corner by the balcony door
  const pot = lathe([[0, 0], [.16, 0], [.2, .38], [.21, .4]], std('#E8E2D6', { roughness: .5 }), -17.55, fl, iS + .32);
  cyl0(.012, .018, .9, std('#6E4F3E'), -17.55, fl + .8, iS + .32, 6);
  const leaf = std('#4E8A48', { roughness: .7, side: THREE.DoubleSide }), leaf2 = std('#62A35A', { roughness: .7, side: THREE.DoubleSide });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, h = .7 + (i % 7) * .1, r = .12 + (i % 5) * .05; const l = mesh(new THREE.SphereGeometry(.09, 8, 6), i % 2 ? leaf : leaf2, -17.55 + Math.cos(a) * r, fl + h, iS + .32 + Math.sin(a) * r, G, false); l.scale.set(1, .35, .6); l.rotation.set(rand(), a, rand() * .6); }
  solid(-17.8, -17.3, iS, iS + .58);
  // pictures over the sofa, the clock on the wall by the kitchen, an air conditioner over the TV
  for (const [x, t, w, h] of [[-17.0, T.art[0], .32, .4], [-16.55, T.art[1], .24, .3], [-16.15, T.art[2], .32, .4]]) {
    rblk(x - w / 2 - .02, x + w / 2 + .02, fl + 1.35 - h / 2 - .02, fl + 1.35 + h / 2 + .02, w1 - .075, w1 - .05, .005, walnut, false);
    faceZ(w, h, std('#ffffff', { map: t, roughness: .6 }), x, fl + 1.35, w1 - .077, -1);
  }
  const clk = new THREE.Group(); clk.position.set(-13.4, fl + 1.95, w1 - .05); G.add(clk);
  mesh(new THREE.CylinderGeometry(.18, .18, .04, 32), std('#3A3330'), 0, 0, -.02, clk, false).rotation.x = Math.PI / 2;
  const face = mesh(new THREE.PlaneGeometry(.32, .32), std('#ffffff', { map: T.clock }), 0, 0, -.041, clk, false); face.rotation.y = Math.PI;
  const ac = new THREE.Group(); ac.position.set(-16.5, fl + 2.08, iS); G.add(ac);
  mesh(rboxGeo(.86, .28, .24, .05), std('#F7F7F4', { roughness: .4 }), 0, 0, .12, ac);
  mesh(new THREE.PlaneGeometry(.84, .26), std('#ffffff', { map: T.ac, roughness: .4 }), 0, 0, .243, ac, false);
  // a floor lamp in the corner behind the sofa
  const lx = -17.72, lz = w1 - .22;
  cyl0(.13, .15, .02, black, lx, fl + .01, lz); cyl0(.012, .012, 1.45, std('#B9A27F', { metalness: .5, roughness: .3 }), lx, fl + .74, lz, 8);
  const lampShade = new THREE.MeshStandardMaterial({ color: '#FFF4DA', emissive: 0xffe2a8, emissiveIntensity: .5, roughness: .7, side: THREE.DoubleSide });
  lathe([[.1, .22], [.17, 0]], lampShade, lx, fl + 1.38, lz, G, 24); R.rooms.ldk.glow.push(lampShade);
  solid(-17.88, -17.58, w1 - .4, w1);
}
