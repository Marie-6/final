// ---------------------------------------------------------------- room 201: the bedroom and the bathroom (furniture)
// Called from buildMyRoom (2593) with its helpers in C. Footprints added to R.solid keep you out; the desk chair is a seat.
// Things the interactions use (3692): R.bed, R.things.bath, .toilet, .basin. Doors 3 (トイレ) and 4 (浴室) open in 3691.
function myRoomBedBath(C) {
  const { R, G, T, M, mat, fl, iF, iB, iN, w1, w2, blk, rblk, solid, faceX, faceZ, floorPlane } = C;
  const { white, steel, black, oak, walnut, porcelain } = mat;
  const cyl0 = (r0, r1, h, m, x, y, z, seg = 16) => cyl(r0, r1, h, m, x, y, z, seg, G, false);

  // ---------- the bed: oak frame with drawers, a headboard shelf, mattress, a quilted duvet, pillows, a folded throw
  const bx0 = iB, bx1 = -15.6, bz1 = iN - 1.4, bz0 = iN, bzc = (bz0 + bz1) / 2;
  floorPlane(-16.6, -13.9, -29.3, -27.15, std('#ffffff', { map: T.bedRug, roughness: 1 }), fl + .005);
  rblk(bx0 + .26, bx1, fl + .04, fl + .32, bz1, bz0, .015, oak);
  for (const x of [-16.8, -16.15]) { faceZ(.55, .18, M(T.cabWide), x, fl + .18, bz1 - .003, -1); rblk(x - .07, x + .07, fl + .26, fl + .275, bz1 - .02, bz1 - .002, .005, steel, false); }
  rblk(bx0, bx0 + .27, fl, fl + .92, bz1, bz0, .015, oak);                                                       // headboard shelf
  rblk(bx0 - .01, bx0 + .29, fl + .92, fl + .95, bz1 - .01, bz0, .01, walnut, false);
  blk(bx0 + .02, bx0 + .25, fl + .62, fl + .64, bz1 + .02, bz0 - .02, walnut, false);
  for (let i = 0, z = bz1 + .08; i < 9; i++) { const w = .025 + (i % 3) * .01, h = .14 + (i * 7 % 5) * .015; blk(bx0 + .05, bx0 + .21, fl + .64, fl + .64 + h, z, z + w, std(['#B23A3A', '#2F5D8A', '#E3B23C', '#3E7D5A', '#6B4A8A', '#E9E2D0', '#22313F'][i % 7]), false); z += w + .005; }
  const ck = new THREE.Group(); ck.position.set(bx0 + .14, fl + .95, bz0 - .25); G.add(ck);
  mesh(rboxGeo(.1, .09, .05, .02), std('#F2C230', { roughness: .4 }), 0, .045, 0, ck); const cf = mesh(new THREE.CircleGeometry(.032, 20), std('#FFFFFF'), .051, .05, 0, ck, false); cf.rotation.y = Math.PI / 2;
  rblk(bx0 + .29, bx1 - .02, fl + .32, fl + .52, bz1 + .03, bz0 - .03, .06, M(T.sheet));                       // mattress
  rblk(bx0 + .85, bx1 + .04, fl + .45, fl + .6, bz1 - .03, bz0 + .01, .06, M(T.duvet, 1, 1, { roughness: .95 }));  // duvet, hanging over the side
  blk(bx0 + .88, bx1 + .02, fl + .27, fl + .47, bz1 - .03, bz1 - .01, M(T.duvet, 1, .3, { roughness: .95 }), false);
  rblk(bx1 - .55, bx1 + .02, fl + .6, fl + .66, bz1 + .02, bz0 - .02, .03, M(T.pillowY, 2, 1, { roughness: .95 }), false);   // folded throw
  for (const z of [bz0 - .36, bz1 + .36]) { const p = rblk(bx0 + .33, bx0 + .78, fl + .52, fl + .66, z - .28, z + .28, .06, M(T.sheet)); p.rotation.z = -.15; }
  solid(bx0, bx1, bz1, bz0); R.bed = { x: (bx0 + bx1) / 2, z: bzc };
  // air conditioner over the bed
  const ac = new THREE.Group(); ac.position.set(-16.65, fl + 2.08, iN); ac.rotation.y = Math.PI; G.add(ac);
  mesh(rboxGeo(.86, .28, .24, .05), std('#F7F7F4', { roughness: .4 }), 0, 0, .12, ac);
  mesh(new THREE.PlaneGeometry(.84, .26), std('#ffffff', { map: T.ac, roughness: .4 }), 0, 0, .243, ac, false);
  // ---------- desk under the window: drawers, an articulated lamp, a laptop, books, a mug and pens; the office chair
  const dz0 = -28.85, dz1 = -30.15, dxF = iB + .62, dH = fl + .72;
  rblk(iB, dxF, dH - .035, dH, dz1, dz0, .01, M(T.oakH, 1, 1, { roughness: .45 }));
  for (const z of [dz0 - .03, dz1 + .03]) rblk(iB + .02, dxF - .03, fl, dH - .035, z - .02, z + .02, .008, oak, false);
  rblk(iB + .02, dxF - .04, fl + .05, dH - .06, dz1 + .05, dz1 + .45, .01, oak);
  for (let i = 0; i < 3; i++) { const y = fl + .12 + i * .2; faceX(.36, .17, M(T.cabWide), dxF - .039, y + .07, dz1 + .25, 1); rblk(dxF - .04, dxF - .025, y + .1, y + .115, dz1 + .19, dz1 + .31, .005, steel, false); }
  const lap = new THREE.Group(); lap.position.set(iB + .32, dH, -29.45); G.add(lap);
  mesh(rboxGeo(.24, .015, .34, .006), std('#B9C0C8', { metalness: .6, roughness: .3 }), 0, .008, 0, lap);
  const scr = new THREE.Group(); scr.position.set(-.12, .015, 0); scr.rotation.z = -.3; lap.add(scr);
  mesh(rboxGeo(.012, .23, .34, .005), std('#B9C0C8', { metalness: .6, roughness: .3 }), 0, .115, 0, scr);
  const sm = mesh(new THREE.PlaneGeometry(.31, .2), std('#2F5D8A', { emissive: 0x9cc6e0, emissiveIntensity: .35 }), .007, .12, 0, scr, false); sm.rotation.y = Math.PI / 2;
  const lampG = new THREE.Group(); lampG.position.set(iB + .12, dH, dz0 - .12); G.add(lampG);
  const lm = std('#F2F2EE', { roughness: .35 });
  cyl(.07, .08, .02, lm, 0, .01, 0, 20, lampG, false);
  const a1 = cyl(.008, .008, .35, lm, .05, .17, 0, 6, lampG, false); a1.rotation.z = -.3;
  const a2 = cyl(.008, .008, .3, lm, .19, .38, 0, 6, lampG, false); a2.rotation.z = 1.0;
  const hd = mesh(new THREE.ConeGeometry(.06, .1, 16, 1, true), std('#F2F2EE', { side: THREE.DoubleSide }), .32, .32, 0, lampG, false); hd.rotation.z = .6;
  for (let i = 0; i < 4; i++) rblk(iB + .08, iB + .3, dH + i * .03, dH + .028 + i * .03, dz1 + .1, dz1 + .38, .004, std(['#2F5D8A', '#E3B23C', '#B23A3A', '#3E7D5A'][i]), false);
  lathe([[0, 0], [.035, 0], [.04, .09], [.042, .095]], std('#7FA8C9', { roughness: .3 }), dxF - .12, dH, -29.0);
  cyl0(.03, .03, .1, std('#3A3330'), iB + .1, dH + .05, -29.05); for (const [dx, c] of [[-.01, '#C8372F'], [.01, '#2F5D8A']]) cyl0(.004, .004, .14, std(c), iB + .1 + dx, dH + .1, -29.05, 5);
  solid(iB, dxF, dz1, dz0);
  const chX = -16.95, chZ = -29.5, ch = new THREE.Group(); ch.position.set(chX, fl, chZ); ch.rotation.y = Math.PI / 2; G.add(ch);   // backrest to the room: you face the desk
  const fab = M(T.chairFab, 1, 1, { roughness: .9 });
  mesh(rboxGeo(.46, .08, .44, .035), fab, 0, .47, 0, ch);
  mesh(rboxGeo(.42, .48, .07, .035), fab, 0, .82, .22, ch);
  cyl(.012, .012, .3, black, 0, .72, .2, 6, ch, false).rotation.x = .2;
  cyl(.025, .025, .3, black, 0, .28, 0, 10, ch, false);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, leg = mesh(rboxGeo(.28, .025, .04, .01), black, Math.cos(a) * .14, .06, Math.sin(a) * .14, ch, false); leg.rotation.y = -a; mesh(new THREE.SphereGeometry(.025, 8, 6), black, Math.cos(a) * .27, .025, Math.sin(a) * .27, ch, false); }
  addSeat(chX, chZ, -Math.PI / 2, 1.15, fl); R.deskSeat = { x: chX, z: chZ };   // sitting here at bedtime opens the diary (3692) solid(chX - .25, chX + .25, chZ - .25, chZ + .25);
  // ---------- bookshelf on the bathroom wall: separate books, boxes, a plant
  const sx0 = w2 - .05, sx1 = w2 - .4, sz0 = -28.6, sz1 = -27.3;
  rblk(sx1, sx0, fl, fl + 1.8, sz0, sz1, .01, M(T.oak, 1, 2, { roughness: .5 }));
  blk(sx1 + .02, sx0 - .02, fl + .03, fl + 1.77, sz0 + .02, sz1 - .02, std('#5A4030'), false);
  const bookCols = ['#B23A3A', '#2F5D8A', '#E3B23C', '#3E7D5A', '#6B4A8A', '#E9E2D0', '#22313F', '#C8643B', '#7FA8C9'];
  for (const [y, fill] of [[.04, 1], [.47, .8], [.9, 1], [1.33, .6]]) {
    blk(sx1 + .01, sx0 - .01, fl + y, fl + y + .025, sz0 + .02, sz1 - .02, oak, false);
    let z = sz0 + .04;
    while (z < sz0 + .04 + (sz1 - sz0 - .08) * fill) { const w = .02 + rand() * .03, h = .22 + rand() * .14; blk(sx1 + .05, sx1 + .27, fl + y + .025, fl + y + .025 + h, z, z + w, std(pick(bookCols), { roughness: .6 }), false); z += w + .003; }
    if (fill < 1) rblk(sx1 + .04, sx1 + .3, fl + y + .025, fl + y + .2, sz1 - .3, sz1 - .05, .01, std(y > 1 ? '#E9E2D0' : '#9CC6E0'), false);
  }
  lathe([[0, 0], [.06, 0], [.07, .1]], std('#E8E2D6'), sx1 + .17, fl + 1.8, -27.6); mesh(new THREE.SphereGeometry(.1, 10, 8), std('#5F8F52', { roughness: .8 }), sx1 + .17, fl + 1.95, -27.6, G, false);
  solid(sx1, sx0, sz0, sz1);
  // ---------- the closet: sliding doors with a frame and handles
  const cx0 = -17.6, cx1 = -15.4, cz = w1 + .65;
  rblk(cx0, cx1, fl, fl + 2.2, w1 + .05, cz, .01, oak);
  for (const [a, b] of [[cx0 + .04, -16.48], [-16.52, cx1 - .04]]) { faceZ(b - a, 2.06, M(T.closet), (a + b) / 2, fl + 1.1, cz + .004, 1); rblk(b - .1, b - .07, fl + 1.0, fl + 1.2, cz, cz + .015, .006, steel, false); }
  blk(cx0, cx1, fl + 2.17, fl + 2.2, cz, cz + .02, walnut, false);
  solid(cx0, cx1, w1, cz);
  // a calendar and a small framed picture
  faceZ(.3, .41, std('#ffffff', { map: T.calendar }), -14.4, fl + 1.42, iN - .006, -1);
  rblk(-15.75, -15.35, fl + 1.3, fl + 1.8, iN - .025, iN - .005, .005, walnut, false); faceZ(.34, .44, std('#ffffff', { map: T.art[2] }), -15.55, fl + 1.55, iN - .027, -1);

  // ---------- the bathroom side: three rooms, the way most Japanese flats have them
  //   洗面所 (changing room: washbasin, washing machine, towels) behind the おふろ door from the LDK;
  //   a partition at z = p with the トイレ door (west) and the 浴室 door (east);
  //   トイレ: x w2 … tw, toilet with a washlet and a hand basin on the tank;  浴室: x tw … iF, a wet room with a deep tub,
  //   a wash area (stool, bucket, shower and mirror) and the water heater panel.
  const { door, lamp, tag, newDoor, ih, FY, top } = C;
  const p = -29.75, tw = -12.3, td = { x0: -13.25, x1: -12.65 }, wd = { x0: -11.85, x1: -11.1 }, paper = mat.paper;
  for (const [x0, x1] of [[w2 + .05, td.x0], [td.x1, wd.x0], [wd.x1, iF]]) { blk(x0, x1, FY, top, p - .05, p + .05, paper); solid(x0, x1, p - .05, p + .05); }
  for (const s of [td, wd]) {
    blk(s.x0, s.x1, ih, top, p - .05, p + .05, paper);
    for (const x of [s.x0, s.x1]) blk(x - .04, x + .04, fl, ih + .07, p - .075, p + .075, mat.trim, false);
    blk(s.x0 - .04, s.x1 + .04, ih, ih + .07, p - .075, p + .075, mat.trim, false);
  }
  blk(tw - .05, tw + .05, FY, top, p + .05, iN, paper); solid(tw - .05, tw + .05, p, iN);
  // floors: cushion-floor vinyl in the 洗面所 and トイレ, the textured bath floor in the 浴室
  floorPlane(w2, iF, w1, p, M(T.vinyl, 1.6, .9, { roughness: .45 }), fl + .003);
  floorPlane(w2, tw, p, iN, M(T.vinyl, .5, 1.3, { roughness: .45 }), fl + .003);
  floorPlane(tw, iF, p, iN, M(T.bathFloor, 1.3, 1.6, { roughness: .6 }), fl + .003);
  // skirting in the dry rooms
  const sk = (ax, a0, a1, c, s) => { const lo = Math.min(a0, a1), hi = Math.max(a0, a1), o = s * .012; ax === 'z' ? blk(lo, hi, fl, fl + .07, c + o - .012, c + o + .012, mat.trim, false) : blk(c + o - .012, c + o + .012, fl, fl + .07, lo, hi, mat.trim, false); };
  sk('z', w2 + .05, -12.49, w1 + .05, 1); sk('z', -11.51, iF, w1 + .05, 1); sk('z', w2 + .05, td.x0 - .04, p - .05, -1); sk('z', td.x1 + .04, wd.x0 - .04, p - .05, -1); sk('z', wd.x1 + .04, iF, p - .05, -1);
  sk('x', w1, p, w2 + .05, 1); sk('x', w1, p, iF, -1); sk('x', p, iN, w2 + .05, 1); sk('x', p, iN, tw - .05, -1); sk('z', w2, tw, iN, -1);
  // the 浴室 walls: unit-bath panels
  const ub = w => M(T.ubPanel, Math.max(1, Math.round(w / .9)), 1, { roughness: .3 });
  const wl = iN - (p + .05), H2 = top - FY;
  faceX(wl, H2, ub(wl), iF - .005, FY + H2 / 2, (iN + p + .05) / 2, -1);
  faceX(wl, H2, ub(wl), tw + .055, FY + H2 / 2, (iN + p + .05) / 2, 1);
  faceZ(iF - tw - .05, H2, ub(iF - tw), (iF + tw + .05) / 2, FY + H2 / 2, iN - .005, -1);
  for (const [x0, x1] of [[tw + .05, wd.x0 - .04], [wd.x1 + .04, iF]]) faceZ(x1 - x0, H2, ub(x1 - x0), (x0 + x1) / 2, FY + H2 / 2, p + .056, 1);
  // doors: the トイレ (white, a name plate) and the 浴室 (frosted panel in a frame), both 引き戸 sliding +x on the 洗面所 side
  // (nothing swings into these small rooms, so you never get stuck behind a door); 3691 opens them like the others
  const frost = std('#E9EEF1', { roughness: .25, transparent: true, opacity: .92 });
  for (const [id, s, face, t] of [['toilet', td, M(T.whiteDoor, 1, 1, { roughness: .45 }), 'トイレ'], ['wet', wd, frost, null]]) {
    const dr = { id, g: door(s.x1, p - .1, s.x1 - s.x0, 'x', face, null, 1), open: 0, target: 0, slide: 1, hx: s.x1, w: s.x1 - s.x0,
      lane: { x0: s.x0, x1: s.x1, z0: p - .4, z1: p + .4 }, leaf: null,
      spots: [[(s.x0 + s.x1) / 2, p - .6, fl], [(s.x0 + s.x1) / 2 - .2, p + .55, fl]] };
    if (t) { const pl = mesh(new THREE.PlaneGeometry(.22, .085), std('#ffffff', { map: tag(t) }), -(s.x1 - s.x0) / 2, 1.55, -.022, dr.g, false); pl.rotation.y = Math.PI; }
    else for (const y of [.25, 1.0, 1.75]) blk(-(s.x1 - s.x0) + .02, -.02, y - .015, y + .015, -.025, .025, std('#C9CED3', { metalness: .5, roughness: .3 }), false, dr.g);   // the frame's rails
    newDoor(dr);
  }

  // ---------- 浴室: tub, lid rolled at the end, a ledge; mixer, shower on a slide bar, mirror, bottles; stool, bucket; heater panel
  const tubM = std('#F4F1EA', { roughness: .22 }), tb = { x0: tw + .08, x1: -10.85, z0: iN - .78, z1: iN };
  rblk(tb.x0, tb.x1, fl, fl + .58, tb.z0, tb.z1, .035, tubM);
  blk(tb.x0 + .07, tb.x1 - .07, fl + .2, fl + .59, tb.z0 + .07, tb.z1 - .07, std('#EAF0F2', { roughness: .15, side: THREE.BackSide }), false);
  blk(tb.x0 + .08, tb.x1 - .08, fl + .47, fl + .48, tb.z0 + .08, tb.z1 - .08, new THREE.MeshStandardMaterial({ color: '#8FCBE3', roughness: .05, transparent: true, opacity: .7 }), false);
  for (const y of [.15, .3, .45]) blk(tb.x0 + .1, tb.x1 - .1, fl + y, fl + y + .006, tb.z0 - .004, tb.z0 - .002, std('#E5E0D6'), false);   // apron grooves
  const lidRoll = cyl(.13, .13, tb.z1 - tb.z0 - .12, std('#D9E4EA', { roughness: .45 }), tb.x1 - .2, fl + .71, (tb.z0 + tb.z1) / 2, 24, G, false); lidRoll.rotation.x = Math.PI / 2;   // 風呂ふた, rolled up
  for (const dz of [-.22, 0, .22]) { const r = mesh(new THREE.TorusGeometry(.131, .006, 6, 24), std('#BFCBD2'), tb.x1 - .2, fl + .71, (tb.z0 + tb.z1) / 2 + dz, G, false); }
  rblk(tb.x1, iF, fl, fl + .58, tb.z0 + .22, iN, .03, tubM);                                                       // the ledge at the tub's end
  for (const [dz, c, h] of [[.1, '#FFFFFF', .2], [.2, '#F4A9BE', .16], [.3, '#7FB6E6', .18]]) cyl0(.035, .035, h, std(c, { roughness: .3 }), -10.45, fl + .58 + h / 2, tb.z0 + .22 + dz);
  R.things.bath = { x: (tb.x0 + tb.x1) / 2, z: (tb.z0 + tb.z1) / 2 };
  solid(tb.x0, iF, tb.z0, iN);
  const fz = -28.55;   // the wash place on the front wall
  rblk(iF - .07, iF, fl + .63, fl + .71, fz - .24, fz + .24, .03, steel, false);                                      // thermostatic mixer
  for (const s of [-1, 1]) { const k = cyl0(.04, .04, .05, std('#E8EAEC', { metalness: .4, roughness: .3 }), iF - .09, fl + .67, fz + s * .2, 20); k.rotation.z = Math.PI / 2; }
  rblk(iF - .2, iF - .06, fl + .6, fl + .63, fz - .02, fz + .02, .01, steel, false);                                  // spout
  cyl0(.012, .012, 1.0, steel, iF - .04, fl + 1.35, fz + .38, 8);                                                     // slide bar
  const head = new THREE.Group(); head.position.set(iF - .08, fl + 1.65, fz + .38); G.add(head);
  cyl(.04, .03, .03, steel, 0, 0, 0, 16, head, false).rotation.z = Math.PI / 2 + .5; cyl(.012, .012, .16, steel, .02, -.09, 0, 6, head, false);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(iF - .07, fl + .67, fz + .2), new THREE.Vector3(iF - .12, fl + .4, fz + .3), new THREE.Vector3(iF - .1, fl + .9, fz + .4), new THREE.Vector3(iF - .08, fl + 1.52, fz + .38)]), 24, .008, 6), steel, 0, 0, 0, G, false);
  rblk(iF - .015, iF, fl + 1.0, fl + 1.62, fz - .25, fz + .2, .01, std('#D8DCDF'), false);                            // mirror and its frame
  faceX(.41, .58, std('#ffffff', { map: T.mirror, roughness: .08, metalness: .05, emissive: 0xdfeaf0, emissiveMap: T.mirror, emissiveIntensity: .35 }), iF - .017, fl + 1.31, fz - .025, -1);
  rblk(iF - .13, iF, fl + .86, fl + .88, fz - .3, fz + .25, .008, std('#E9ECEE', { roughness: .3 }), false);           // shelf with shampoo, rinse, body soap
  for (const [dz, c] of [[-.2, '#FFFFFF'], [-.1, '#2B2B2E'], [0, '#7DB83A']]) { cyl0(.03, .032, .2, std(c, { roughness: .3 }), iF - .065, fl + .98, fz + dz); cyl0(.008, .008, .05, std('#DDDDDD'), iF - .065, fl + 1.1, fz + dz, 6); rblk(iF - .1, iF - .06, fl + 1.12, fl + 1.13, fz + dz - .006, fz + dz + .006, .003, std('#DDDDDD'), false); }
  rblk(iF - .09, iF - .03, fl + .88, fl + .92, fz + .1, fz + .18, .015, std('#F2C230'), false);                       // sponge
  const stool = new THREE.Group(); stool.position.set(-10.62, fl, fz); G.add(stool);                                 // 風呂椅子
  const stM = std('#F4F6F8', { roughness: .3 });
  mesh(rboxGeo(.3, .04, .26, .015), stM, 0, .3, 0, stool); for (const s of [-1, 1]) mesh(rboxGeo(.04, .29, .24, .012), stM, s * .12, .145, 0, stool, false);
  solid(-10.8, -10.44, fz - .16, fz + .16);
  lathe([[0, 0], [.1, 0], [.15, .1], [.155, .105]], std('#EDF1F4', { roughness: .3, side: THREE.DoubleSide }), -10.6, fl, fz - .5);   // 洗面器
  cyl0(.05, .05, .006, std('#9AA0A6', { metalness: .5 }), -10.4, fl + .006, -29.45);                                  // drain
  const hp = { x: tw + .06, y: fl + 1.15, z: -28.35 };                                                                 // 給湯 remote: お風呂が沸きました
  rblk(hp.x, hp.x + .025, hp.y - .09, hp.y + .09, hp.z - .07, hp.z + .07, .01, std('#F7F7F4'), false);
  faceX(.09, .05, std('#2E4A3A', { emissive: 0x7ed49a, emissiveIntensity: .5 }), hp.x + .026, hp.y + .03, hp.z, 1);
  for (const [dy, dz, c] of [[-.04, -.035, '#3A7FD0'], [-.04, 0, '#E3B23C'], [-.04, .035, '#D8433F']]) cyl0(.011, .011, .01, std(c), hp.x + .03, hp.y + dy, hp.z + dz, 10).rotation.z = Math.PI / 2;
  cyl(.012, .012, iF - tw - .1, steel, (tw + iF) / 2, top - .3, -29.0, 8, G, false).rotation.z = Math.PI / 2;       // the drying pole
  for (const x of [tw + .06, iF - .01]) blk(x - .01, x + .01, top - .32, top - .28, -29.03, -28.97, steel, false);
  blk(-11.35, -11.05, top - .012, top - .002, -28.15, -27.85, std('#E6E8EA'), false);                                 // ventilation fan grille
  for (let i = 0; i < 6; i++) blk(-11.33, -11.07, top - .014, top - .012, -28.13 + i * .05, -28.11 + i * .05, std('#9AA0A6'), false);
  faceX(.46, .4, std('#EEF4F7', { roughness: .2, emissive: 0xffffff, emissiveIntensity: .2 }), iF - .008, fl + 1.65, -27.48, -1);   // frosted window
  for (const z of [-27.25, -27.71]) blk(iF - .03, iF, fl + 1.43, fl + 1.87, z - .02, z + .02, std('#C9CED3'), false);
  for (const y of [1.45, 1.85]) blk(iF - .03, iF, fl + y - .02, fl + y + .02, -27.73, -27.23, std('#C9CED3'), false);
  lamp('bath', -11.2, -28.6, .16, 1, false);

  // ---------- トイレ: toilet with a washlet seat and its side panel, a hand basin on the tank; paper holder, cabinet, mat, slippers
  const tx = -12.85, tz = -27.62, toilet = new THREE.Group(); toilet.position.set(tx, fl, tz); toilet.rotation.y = Math.PI / 2; G.add(toilet);
  const base = lathe([[0, 0], [.14, 0], [.12, .2], [.18, .36], [.19, .38]], porcelain, .04, 0, 0, toilet, 24); base.scale.z = .8;
  const rim = mesh(new THREE.TorusGeometry(.17, .028, 8, 24), white, .06, .41, 0, toilet, false); rim.rotation.x = Math.PI / 2; rim.scale.y = .8;
  const lid = mesh(new THREE.CylinderGeometry(.19, .19, .025, 24), std('#F7F7F5', { roughness: .25 }), .06, .45, 0, toilet, false); lid.scale.z = .8;
  mesh(rboxGeo(.16, .1, .42, .03), white, -.19, .45, 0, toilet);                                                       // the washlet unit
  const arm = new THREE.Group(); arm.position.set(0, .49, .25); toilet.add(arm);
  mesh(rboxGeo(.32, .05, .07, .02), white, 0, 0, 0, arm);
  for (const [dx, c] of [[-.08, '#3A7FD0'], [-.02, '#E8A7AE'], [.05, '#E3B23C'], [.11, '#D8433F']]) cyl(.011, .011, .012, std(c), dx, .03, 0, 10, arm, false);
  mesh(rboxGeo(.2, .42, .46, .03), porcelain, -.38, .58, 0, toilet);                                                    // tank
  lathe([[0, 0], [.13, 0], [.16, .035], [.165, .04]], porcelain, -.38, .79, 0, toilet, 24).scale.z = 1.25;            // the hand basin on top
  mesh(new THREE.TorusGeometry(.055, .009, 6, 12, Math.PI), steel, -.44, .82, 0, toilet, false);                     // its little spout
  mesh(rboxGeo(.03, .02, .07, .006), steel, -.27, .7, .2, toilet, false);                                              // lever
  R.things.toilet = { x: tx, z: tz };
  solid(-13.12, -12.58, -27.95, iN);
  const hz = -27.98;   // a double paper holder with a shelf on top, on the wall by the toilet
  rblk(tw - .17, tw - .05, fl + .75, fl + .77, hz - .26, hz + .26, .006, steel, false);
  for (const dz of [-.13, .13]) { const r = cyl0(.055, .055, .11, std('#FFFFFF', { roughness: .85 }), tw - .11, fl + .68, hz + dz, 16); r.rotation.x = Math.PI / 2; }
  rblk(-13.3, -12.42, fl + 1.55, fl + 1.95, iN - .24, iN, .01, oak);                                                    // wall cabinet over the toilet
  for (const [a, b] of [[-13.29, -12.865], [-12.855, -12.43]]) { faceZ(b - a, .38, M(T.cabDoor), (a + b) / 2, fl + 1.75, iN - .243, -1); rblk((a + b) / 2 + (a < -13 ? .15 : -.15) - .008, (a + b) / 2 + (a < -13 ? .15 : -.15) + .008, fl + 1.62, fl + 1.72, iN - .26, iN - .245, .004, steel, false); }
  cyl0(.035, .04, .12, std('#BFE3C3', { roughness: .3 }), -13.1, fl + 2.01, iN - .12); for (let i = 0; i < 4; i++) { const st = cyl0(.003, .003, .16, std('#6E4F3E'), -13.1 + (i - 1.5) * .008, fl + 2.12, iN - .12, 4); st.rotation.z = (i - 1.5) * .15; }   // a reed diffuser
  for (const x of [-12.58, -12.71]) cyl0(.055, .055, .1, std('#FFFFFF', { roughness: .85 }), x, fl + 2.0, iN - .12, 16);   // spare rolls
  floorPlane(-13.2, -12.5, -28.4, -27.85, M(T.towel, 2, 2, { roughness: 1 }), fl + .006);                              // toilet mat
  for (const dx of [-.07, .07]) rblk(-12.85 + dx - .045, -12.85 + dx + .045, fl, fl + .035, -29.45, -29.2, .015, std('#9CCB9A', { roughness: .8 }), false);   // toilet slippers
  rblk(w2 + .05, w2 + .07, fl + 1.2, fl + 1.56, -28.75, -28.47, .004, walnut, false); faceX(.24, .32, std('#ffffff', { map: T.poster }), w2 + .072, fl + 1.38, -28.61, 1);
  lamp('bath', -12.85, -28.55, .13, 1, false);

  // ---------- 洗面所: vanity with a mirror cabinet, washing machine with a rack over it, a laundry basket, towels, bath mat
  const vx0 = w2 + .05, vx1 = -12.8, vz0 = -31.2, vz1 = -30.35, vH = fl + .82, vzc = (vz0 + vz1) / 2;
  rblk(vx0, vx1, fl + .06, vH - .03, vz0, vz1, .01, M(T.whiteDoor, 1, 1, { roughness: .4 }));
  blk(vx0 + .02, vx1 - .03, fl, fl + .06, vz0 + .03, vz1 - .03, std('#3A302A'), false);
  for (const [a, b] of [[vz0 + .02, vzc - .005], [vzc + .005, vz1 - .02]]) { faceX(b - a, .6, M(T.whiteDoor), vx1 + .003, fl + .4, (a + b) / 2, 1); rblk(vx1, vx1 + .015, fl + .55, fl + .7, (a < vzc ? b - .06 : a + .06) - .008, (a < vzc ? b - .06 : a + .06) + .008, .004, steel, false); }
  rblk(vx0, vx1 + .02, vH - .03, vH, vz0 - .02, vz1 + .02, .01, std('#F7F7F5', { roughness: .15 }));
  const bowl = lathe([[0, 0], [.08, 0], [.17, .1], [.18, .11]], std('#FFFFFF', { roughness: .1, side: THREE.DoubleSide }), (vx0 + vx1) / 2 + .03, vH - .1, vzc); bowl.scale.x = .8;
  cyl0(.02, .025, .14, steel, vx0 + .07, vH + .07, vzc); const vsp = cyl0(.012, .012, .14, steel, vx0 + .14, vH + .14, vzc, 8); vsp.rotation.z = Math.PI / 2; R.things.basinTap = { x: vx0 + .2, y: vH + .13, z: vzc };
  rblk(vx0 + .04, vx0 + .07, vH + .14, vH + .16, vzc - .01, vzc + .01, .005, steel, false).rotation.z = -.4;          // lever
  rblk(vx0, vx0 + .15, fl + 1.05, fl + 1.85, vz0, vz1, .01, std('#F2F0EA'));                                          // mirror cabinet
  faceX(.6, .7, std('#ffffff', { map: T.mirror, roughness: .08, metalness: .05, emissive: 0xdfeaf0, emissiveMap: T.mirror, emissiveIntensity: .35 }), vx0 + .152, fl + 1.45, vzc + .08, 1);
  for (const z of [vz0 + .06, vz0 + .17]) faceX(.09, .7, std('#E8E5DD'), vx0 + .152, fl + 1.45, z, 1);                // a side shelf strip
  const vLight = std('#FFFDF6', { emissive: 0xfff4dc, emissiveIntensity: .8 }); blk(vx0, vx0 + .14, fl + 1.86, fl + 1.9, vz0, vz1, vLight, false); R.rooms.bath.glow.push(vLight);
  lathe([[0, 0], [.03, 0], [.035, .09]], std('#BFD9E8', { roughness: .3 }), vx0 + .06, vH, vz0 + .12);                // cup and toothbrushes
  for (const [dz, c] of [[-.01, '#D8433F'], [.01, '#2F6FB8']]) { const t = cyl0(.004, .004, .16, std(c), vx0 + .06, vH + .1, vz0 + .12 + dz, 5); t.rotation.x = dz * 10; }
  cyl0(.03, .032, .13, std('#F0C66A', { roughness: .3 }), vx0 + .07, vH + .065, vz1 - .1); cyl0(.008, .008, .04, std('#DDDDDD'), vx0 + .07, vH + .15, vz1 - .1, 6);   // hand soap
  rblk(vx0 + .04, vx0 + .1, vH, vH + .02, vz1 - .26, vz1 - .18, .006, std('#9CCB9A'), false);                         // a soap dish
  // its collision stops .35 short of the toilet end: the toilet doorway is right past the basin's end, and with your body's
  // width on both sides there was no way left to step into it (now you can stand at the door's spot, z −30.35)
  solid(vx0, vx1, vz0, vz1 - .35); R.things.basin = { x: (vx0 + vx1) / 2, z: vzc };
  // washing machine: rounded body, a round glass door, a control panel; a rack over it with towels and detergent
  const wm = new THREE.Group(); wm.position.set(-10.45, fl, -31.0); G.add(wm);
  mesh(rboxGeo(.6, .85, .6, .04), std('#F7F7F5', { roughness: .35 }), 0, .425, 0, wm);
  const ring = mesh(new THREE.TorusGeometry(.17, .025, 8, 28), std('#C9CDD2', { metalness: .6, roughness: .3 }), -.3, .42, 0, wm, false); ring.rotation.y = Math.PI / 2;
  const glassDoor = mesh(new THREE.CircleGeometry(.16, 28), std('#3B4A5A', { roughness: .05, metalness: .3 }), -.302, .42, 0, wm, false); glassDoor.rotation.y = -Math.PI / 2;
  blk(-.305, -.3, .72, .8, -.25, .25, std('#E3E6E9'), false, wm);
  for (const dz of [-.15, 0, .12]) mesh(new THREE.CylinderGeometry(.02, .02, .01, 12), std('#9AA0A8'), -.31, .76, dz, wm, false).rotation.z = Math.PI / 2;
  solid(-10.8, iF, -31.35, -30.65);
  for (const z of [-31.33, -30.67]) blk(-10.78, -10.75, fl, fl + 1.95, z - .015, z + .015, steel, false);             // rack posts
  for (const y of [1.25, 1.65]) {
    blk(-10.78, iF, fl + y - .01, fl + y, -31.35, -30.65, std('#D9DCDF', { metalness: .5, roughness: .4 }), false);
    for (let i = 0; i < 3; i++) rblk(-10.62, -10.22, fl + y, fl + y + .06, -31.3 + i * .21, -31.12 + i * .21, .02, M([T.towel, T.towel2, T.pillowY][(i + (y > 1.4)) % 3], 1, 1, { roughness: 1 }), false);
  }
  for (let i = 0; i < 3; i++) rblk(-10.68 + i * .14, -10.56 + i * .14, fl + 1.65, fl + 1.65 + .18 + (i % 2) * .05, -31.25, -31.12, .02, std(['#7FA8C9', '#F4F4F2', '#E3B23C'][i], { roughness: .35 }), false);
  const bk = lathe([[0, 0], [.17, 0], [.2, .42], [.205, .43]], std('#C9A57A', { roughness: .8, side: THREE.DoubleSide }), -10.45, fl, -30.3, G, 20);   // laundry basket
  mesh(new THREE.SphereGeometry(.15, 10, 8), std('#9CC6E0', { roughness: .9 }), -10.43, fl + .38, -30.3, G, false).scale.y = .5;
  solid(-10.66, -10.24, -30.52, -30.08);
  floorPlane(-11.8, -11.15, -30.4, -29.88, M(T.towel2, 2, 2, { roughness: 1 }), fl + .006);                              // bath mat by the 浴室 door
  blk(-11.15, -10.75, fl + 1.2, fl + 1.22, w1 + .07, w1 + .09, steel, false);                                          // towel bar
  rblk(-11.12, -10.78, fl + .75, fl + 1.23, w1 + .08, w1 + .11, .01, M(T.towel), false);
}
