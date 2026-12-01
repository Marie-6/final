// ---------------------------------------------------------------- room 101: 佐藤さん's entrance (玄関), behind the manager's door
// The さくら荘 ground floor under room 201 is one solid block (2593 part()). This cuts a small room out of it behind the
// drawn 101 door: a real steel door that swings out (Japanese apartment doors open outward), a tiled 玄関, the raised
// wooden floor (上がり框) with slippers, a shoe cabinet, a clock and a のれん at the back. 佐藤さん (36891-sato-3d.js)
// waits inside; knock (3689) and he comes to the door. You never walk in: the doorway always blocks.
const SATO_ROOM = { door: null, open: 0, target: 0, x: -10, dz: -33.75, fl: .33, stand: null, away: null };
function buildSatoRoom() {
  const S = SKS, FY = S.FY, R = SATO_ROOM, dz = R.dz = S.door ? S.door.z : -33.75;
  // the drawn 101 door (a card on the facade) and its name plate
  let drawn = null, plate = null;
  for (const o of scene.children) {
    if (!o.isMesh || Math.abs(o.position.z - dz) > .2 || o.position.y > FY || Math.abs(o.position.x - S.wall) > .05) continue;
    if (o.geometry === cardGeo && o.scale.y > 1.5 && o.scale.y < 6) drawn = o;
    else if (o.geometry.type === 'PlaneGeometry' && Math.abs((o.geometry.parameters.width || 0) - .62) < .01) plate = o;
  }
  // the solid ground-floor block under room 201
  const old = scene.children.find(o => o.isMesh && Array.isArray(o.material) && o.geometry.type === 'BoxGeometry'
    && Math.abs(o.position.y - FY / 2) < .01 && Math.abs(o.position.z - (ROOM201.zN + ROOM201.zS) / 2) < .01);
  if (!drawn || !old) return;
  const P = old.geometry.parameters, mats = old.material;
  const xF = old.position.x + P.width / 2, xB = old.position.x - P.width / 2, zN = old.position.z + P.depth / 2, zS = old.position.z - P.depth / 2;
  const w = drawn.scale.x, dh = drawn.scale.y, y0 = drawn.position.y - dh / 2, doorMatFace = drawn.material;
  scene.remove(old); scene.remove(drawn); if (plate) scene.remove(plate);

  const iF = xF - .12, xK = xF - 1.05, xR = xF - 3.2, ch = 2.45;            // inner face, 上がり框 edge, back wall, ceiling
  const rz0 = dz + 1.3, rz1 = Math.max(zS + .15, dz - 1.3), ed0 = dz + w / 2, ed1 = dz - w / 2, fl = R.fl = .15 + .18;
  const wallC = '#F4ECE6', paper = std('#EFE6D6', { roughness: .95 }), ceil = std('#F6F2EA', { roughness: .9 });
  const plaster = (a, b) => wallMat('plaster', wallC, a, b);
  const blk = (x0, x1, y0_, y1, z0, z1, mat, cast = true, parent = scene) => mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0_), Math.abs(z1 - z0)), mat, (x0 + x1) / 2, (y0_ + y1) / 2, (z0 + z1) / 2, parent, cast);
  const withFaces = f => { const m = mats.slice(); for (const k in f) m[k] = f[k]; return m; };   // px nx py ny pz nz

  // ---------- the block again, around the room
  // the outside wall is ONE plaster plane with a hole for the door, so its texture runs on without seams;
  // the blocks behind it don't draw their street side (nothing): only the plane shows there
  const none = new THREE.MeshBasicMaterial({ visible: false });
  blk(xB, xF, 0, FY, rz0, zN, withFaces({ 0: none, 5: paper }));                              // north of the room
  blk(xB, xF, 0, FY, zS, rz1, withFaces({ 0: none, 4: paper }));                              // south of it
  blk(xB, xR, 0, FY, rz1, rz0, withFaces({ 0: paper }));                                     // behind the back wall
  blk(xR, iF, ch, FY, rz1, rz0, withFaces({ 3: ceil }));                                     // above the ceiling
  const front = (z0, z1, a, b) => blk(iF, xF, a, b, z0, z1, [none, paper, paper, paper, paper, paper]);
  front(ed0, rz0, 0, FY); front(rz1, ed1, 0, FY); front(ed1, ed0, y0 + dh, FY);
  const sh = new THREE.Shape([[0, 0], [zN - zS, 0], [zN - zS, FY], [0, FY]].map(([u, v]) => new THREE.Vector2(u, v)));
  sh.holes.push(new THREE.Path([[zN - ed0, y0], [zN - ed1, y0], [zN - ed1, y0 + dh], [zN - ed0, y0 + dh]].map(([u, v]) => new THREE.Vector2(u, v))));
  const facade = mesh(new THREE.ShapeGeometry(sh), wallMat('plaster', wallC, 1, 1), xF + .001, 0, zN); facade.rotation.y = Math.PI / 2;   // uv in metres; 2 m per tile
  facade.userData.noCollide = true;
  const frameM = std('#3A3A36', { roughness: .4, metalness: .5 });
  for (const z of [ed0, ed1]) blk(iF - .02, xF + .02, y0, y0 + dh, z - .03, z + .03, frameM, false);          // steel door frame
  blk(iF - .02, xF + .02, y0 + dh, y0 + dh + .05, ed1 - .03, ed0 + .03, frameM, false);
  // the doorway never lets you in (an invisible wall; the door itself doesn't collide)
  dynAll(blk(iF, xF + .02, .2, 2, ed1, ed0, new THREE.MeshBasicMaterial({ visible: false }), false));

  // ---------- floors: a stone-tiled 玄関, then the raised wooden floor with a darker 框 edge
  const tileTex = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#8E8A83'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '40,36,32'},${Math.random() * .08})`; g.fillRect(Math.random() * W, Math.random() * H, 3, 3); }
    g.strokeStyle = '#6E6A64'; g.lineWidth = 4; g.strokeRect(0, 0, W, H); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  });
  blk(xK, iF, 0, .13, rz1, rz0, [paper, paper, std('#ffffff', { map: tileTex, roughness: .7 }), paper, paper, paper], false);
  blk(iF, xF + .03, 0, .16, ed1, ed0, std('#9EA2A6', { roughness: .3, metalness: .6 }), false);               // steel sill
  const woodTex = canvasTex(256, 256, (g, W, H) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#A97B52' : '#A3744B'; g.fillRect(0, i * H / 8, W, H / 8); g.fillStyle = 'rgba(60,35,20,.35)'; g.fillRect(0, i * H / 8, W, 1.5); }
    for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(80,45,25,${Math.random() * .12})`; g.beginPath(); const y = Math.random() * H; g.moveTo(0, y); g.bezierCurveTo(W / 3, y + 3, W * 2 / 3, y - 3, W, y); g.stroke(); }
  });
  blk(xR, xK, 0, fl, rz1, rz0, [std('#7A5236'), paper, std('#ffffff', { map: woodTex, roughness: .55 }), paper, paper, paper], false);
  blk(xK - .07, xK + .01, .12, fl + .01, rz1, rz0, std('#5E3D27', { roughness: .4 }), false);                   // the 上がり框
  // skirting along the walls
  const skirt = std('#7A5236', { roughness: .5 });
  blk(xR, xK, fl, fl + .07, rz0 - .015, rz0, skirt, false); blk(xR, xK, fl, fl + .07, rz1, rz1 + .015, skirt, false); blk(xR, xR + .015, fl, fl + .07, rz1, rz0, skirt, false);

  // ---------- the 玄関: a shoe cabinet (下駄箱) on the left, his sandals, slippers waiting for guests
  const oak = std('#B98E62', { roughness: .55 }), dark = std('#3A2A20', { roughness: .5 });
  blk(xK + .04, iF - .02, .13, 1.05, rz0 - .4, rz0, oak);
  blk(xK + .04, iF - .02, 1.05, 1.08, rz0 - .42, rz0, std('#8F6845', { roughness: .45 }), false);
  blk(xK + .3, xK + .32, .3, .9, rz0 - .41, rz0 - .4, dark, false);   // the gap between its two doors
  mesh(new THREE.CylinderGeometry(.05, .04, .18, 14), std('#E8E1D3', { roughness: .2 }), xK + .45, 1.17, rz0 - .2, scene, false);   // a vase
  for (const [dx, dy, c] of [[0, .3, '#F4A9BE'], [.04, .26, '#F7C6D3'], [-.04, .25, '#FFFFFF']]) mesh(new THREE.SphereGeometry(.035, 10, 8), std(c, { roughness: .8 }), xK + .45 + dx, 1.08 + dy, rz0 - .2 + dx, scene, false);
  for (const s of [-1, 1]) {
    blk(xK + .25, xK + .52, .13, .16, dz + .55 + s * .07 - .045, dz + .55 + s * .07 + .045, std('#4A5A6A', { roughness: .8 }), false);   // sandals
    blk(xK - .38, xK - .1, fl, fl + .03, dz - .25 + s * .09 - .05, dz - .25 + s * .09 + .05, std('#C9B8A0', { roughness: .9 }), false);   // slippers
    blk(xK - .2, xK - .1, fl + .03, fl + .055, dz - .25 + s * .09 - .05, dz - .25 + s * .09 + .05, std('#8E6F8E', { roughness: .9 }), false);
  }
  // a wall clock on the right wall
  const clock = mesh(new THREE.CylinderGeometry(.15, .15, .04, 24), std('#FAF7F0', { roughness: .4 }), xK - .9, 1.95, rz1 + .02, scene, false); clock.rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.15, .014, 8, 24), dark, xK - .9, 1.95, rz1 + .04, scene, false);
  for (const [len, a] of [[.08, .6], [.12, 2.2]]) { const hnd = blk(-.005, .005, 0, len, -.003, .003, dark, false); hnd.geometry.translate(0, len / 2, 0); hnd.position.set(xK - .9, 1.95, rz1 + .045); hnd.rotation.z = a; }

  // ---------- the back: a doorway with an indigo のれん (a pink さくら on it), off to one side so he doesn't hide it
  const nz = dz + .6;
  blk(xR, xR + .01, fl, fl + 1.95, nz - .5, nz + .5, std('#3A2C22', { roughness: .9 }), false);   // the dim room beyond
  const norenTex = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#2F4566'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .04})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 6); }
    g.fillStyle = '#FFC3D5'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.translate(W / 2, H * .45);
    for (let i = 0; i < 5; i++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -32, 20, 32, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
    g.fillStyle = '#FFC3D5'; g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#FFF6C8'; g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
  });
  const norenM = std('#ffffff', { map: norenTex, emissive: 0xffffff, emissiveMap: norenTex, emissiveIntensity: .35, roughness: .95, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {   // two panels, split in the middle, the halves of the flower meeting
    const g = new THREE.PlaneGeometry(.49, .95); const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * .5 + (s < 0 ? .5 : 0));
    const p = mesh(g, norenM, xR + .06, fl + 1.95 - .475, nz + s * .255, scene, false); p.rotation.y = Math.PI / 2;
  }
  blk(xR + .03, xR + .09, fl + 1.94, fl + 1.97, nz - .55, nz + .55, std('#6E4F3E'), false);   // the rod
  // a round ceiling light
  mesh(new THREE.CylinderGeometry(.2, .22, .06, 24), glowMat(null, null, .4, 1.6, { color: '#FFF3DC', emissive: 0xffe2b0 }), xK - .6, ch - .04, dz, scene, false);
  const l = new THREE.PointLight(0xffd8a8, 3, 5, 1.3); l.position.set(xK - .6, ch - .3, dz); scene.add(l);

  // ---------- the door: hinged on the south side, swings out toward the corridor (36891 opens it)
  const gD = new THREE.Group(); gD.position.set(xF, y0, ed1); scene.add(gD);
  const edge = std('#5B5E52', { roughness: .5, metalness: .3 }), inside = std('#7C7F6E', { roughness: .55, metalness: .2 });
  mesh(new THREE.BoxGeometry(.05, dh - .01, w - .02), [doorMatFace, inside, edge, edge, edge, edge], -.03, dh / 2, w / 2, gD);
  if (plate) { plate.position.set(.002, plate.position.y - y0, plate.position.z - ed1); gD.add(plate); }   // the 管理人 佐藤 plate rides on the door
  const hm = std('#B8BCC2', { roughness: .2, metalness: .8 });
  for (const s of [1, -1]) {   // lever handles on both sides, near the free edge
    mesh(new THREE.CylinderGeometry(.028, .028, .02, 14), hm, -.03 + s * .035, 1.0, w - .1, gD, false).rotation.z = Math.PI / 2;
    mesh(new THREE.BoxGeometry(.025, .025, .13), hm, -.03 + s * .055, 1.0, w - .15, gD, false);
  }
  gD.traverse(o => { if (o.isMesh) o.userData.noCollide = true; }); dynAll(gD);
  R.door = gD; R.x = xF;
  R.stand = [xK - .32, dz, Math.PI / 2];                       // just inside, at the 框, facing you
  R.away = [xR + .45, nz, -Math.PI / 2];                        // at the のれん, turned toward the back
}
