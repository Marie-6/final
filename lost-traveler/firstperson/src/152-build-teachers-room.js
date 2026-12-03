// ---------------------------------------------------------------- 職員室: the teachers' room, walk-in
// Behind the 受付 window (150-build-the-school.js), between the stairs wall (z 7.6) and the entrance wall (z 12.5).
// The sliding door on the hallway opens. Inside: an island of four grey steel office desks (事務机) facing each other,
// 田中先生's by the window with a stack of homework, a red pen and a mug; filing cabinets, a whiteboard with the week,
// a tea corner. Tanaka sits here between talks and checks homework (367-tanaka-3d.js).
// TROOM.chair: where he sits (root position, facing -x). TROOM.todo / TROOM.done: the two piles of notebooks he moves.
const TROOM = { chair: [-16.95, 10.0, -Math.PI / 2], chairG: null, todo: [], done: [], open: null, doneAt: [-17.55, 9.62] };
function buildTeachersRoom() {
  const { fx, part, FL, H } = SCH, G = new THREE.Group(); scene.add(G);
  const xa = part + .07, xb = fx - .2, za = 7.67, zb = 12.43;
  const steel = std('#B9BEC4', { roughness: .5, metalness: .25 }), steelDark = std('#8E949B', { roughness: .5, metalness: .3 });
  const top = std('#DCD6C8', { roughness: .55 }), mat = std('#5D7A68', { roughness: .8 }), black = std('#2B2D33', { roughness: .5 });
  const blk = (x0, x1, y0, y1, z0, z1, m, cast = true) => box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, FL + (y0 + y1) / 2, (z0 + z1) / 2, G, cast);
  const slab = (x0, x1, y0, y1, z0, z1, m, cast) => blk(Math.min(x0, x1), Math.max(x0, x1), y0, y1, z0, z1, m, cast);

  // the floor (grey office lino) and a fluorescent lamp with its light
  { const t = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#C3C6C2'; g.fillRect(0, 0, w, h); speckle(g, w, h, .05, 1500);
      g.strokeStyle = 'rgba(80,85,85,.25)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    }, [(xb - xa) / .9, (zb - za) / .9]);
    const f = mesh(new THREE.PlaneGeometry(xb - xa, zb - za), std('#ffffff', { map: t, roughness: .4 }), (xa + xb) / 2, FL, (za + zb) / 2, G, false);
    f.rotation.x = -Math.PI / 2; f.userData.noCollide = true; }
  const fluo = glowMat(null, null, 1.1, 1.7, { color: '#F6F9FF', emissive: 0xf2f6ff });
  for (const x of [-21.6, -17.8]) { box(1.3, .05, .24, std('#E9E9E6'), x, H - .03, 10.0, G, false); box(1.2, .03, .14, fluo, x, H - .065, 10.0, G, false); }
  { const l = new THREE.PointLight(0xf4f6ff, 3.5, 10, 1.3); l.position.set(-19.6, H - .45, 10.0); scene.add(l); schoolLights.push(l); l.userData.k = 1; }
  // baseboards
  for (const [x0, x1, z0, z1] of [[xa, xb, za, za + .02], [xa, xb, zb - .02, zb], [xa, xa + .02, za, 10.6], [xa, xa + .02, 12.0, zb]]) blk(x0, x1, 0, .1, z0, z1, std('#5E6B66'), false);

  // ---------- the desk island: two rows of 事務机 facing each other, a low divider down the middle
  // x0..x1 is the desk's depth, `sitX` the side the chair is on (+1: the chair is at +x, the sitter faces -x)
  const desk = (x0, x1, z0, z1, sitX) => {
    blk(x0, x1, .68, .71, z0, z1, top);                                          // the top
    blk(x0 + .03, x1 - .03, .711, .714, z0 + .05, z1 - .05, mat, false);       // the green desk mat
    const front = sitX > 0 ? x1 : x0, back = sitX > 0 ? x0 : x1;
    slab(back, back + sitX * .02, .05, .68, z0, z1, steel);   // the modesty panel at the back
    // a pedestal of three drawers on the left of the sitter, an open knee space on the right
    const pz0 = sitX > 0 ? z1 - .42 : z0, pz1 = sitX > 0 ? z1 : z0 + .42;
    blk(x0, x1, .02, .68, pz0, pz1, steel);
    for (let i = 0; i < 3; i++) {
      const y0 = .06 + i * .2;
      slab(front, front + sitX * .012, y0, y0 + .17, pz0 + .02, pz1 - .02, steelDark, false);
      slab(front + sitX * .012, front + sitX * .03, y0 + .12, y0 + .14, (pz0 + pz1) / 2 - .07, (pz0 + pz1) / 2 + .07, black, false);   // handle
    }
    blk(x0, x1, .02, .68, sitX > 0 ? z0 : z1 - .03, sitX > 0 ? z0 + .03 : z1, steel);   // the far leg panel
    slab(front, front + sitX * .012, .58, .66, sitX > 0 ? pz0 - .5 : pz1 + .02, sitX > 0 ? pz0 - .02 : pz1 + .5, steelDark, false);   // the flat middle drawer over the knee space
  };
  const chair = (x, z, ry, out = 0) => {                                        // an office chair on five casters
    const c = group(x, FL, z, ry); G.add(c);
    const fab = std('#3E4A5C', { roughness: .95 });
    box(.46, .07, .44, fab, 0, .44, -out, c); box(.44, .42, .06, fab, 0, .76, -.22 - out, c);
    box(.04, .3, .03, black, 0, .5, -.2 - out, c, false);
    cyl(.025, .025, .3, steelDark, 0, .26, -out, 8, c, false);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, leg = box(.28, .025, .04, black, Math.cos(a) * .14, .06, Math.sin(a) * .14 - out, c, false); leg.rotation.y = -a; cyl(.025, .025, .04, black, Math.cos(a) * .27, .025, Math.sin(a) * .27 - out, 8, c, false); }
    c.traverse(o => { if (o.isMesh) o.userData.noCollide = true; });   // chairs don't block you (the desks do)
    return c;
  };
  // Tanaka's row (by the window, chairs at +x) and the row across (chairs at -x)
  desk(-17.9, -17.2, 9.4, 10.6, 1); desk(-17.9, -17.2, 8.2, 9.4, 1);
  desk(-18.6, -17.9, 9.4, 10.6, -1); desk(-18.6, -17.9, 8.2, 9.4, -1);
  blk(-17.92, -17.88, .71, .86, 8.2, 10.6, std('#9AA3AA', { roughness: .6 }));   // the divider between the rows
  TROOM.chairG = dynAll(chair(-16.95, 10.0, -Math.PI / 2));                       // his chair: 367 pulls it out when he stands
  chair(-16.85, 8.8, -Math.PI / 2 + .2); chair(-19.0, 10.05, Math.PI / 2 - .15); chair(-19.05, 8.75, Math.PI / 2 + .1);

  // ---------- on his desk (he faces -x: his left hand is toward +z)
  const y = FL + .716, X = -17.55;
  const covers = ['#D8433F', '#2F6FB8', '#3C9D5D', '#F2C230', '#E58A3A', '#8A6BB8', '#F4A9BE', '#2E3550'];
  const notebook = (c, x, z, yy, rz) => { const n = box(.18, .012, .25, std(c, { roughness: .8 }), x, yy, z, scene, false); n.rotation.y = rz; n.userData.noCollide = true; dynamic.add(n); return n; };
  for (let i = 0; i < 8; i++) TROOM.todo.push(notebook(covers[i], X, 10.38, y + .006 + i * .013, range(-.08, .08)));   // homework to check, on his left
  // the open notebook in front of him: two white pages and lines of writing
  { const g = new THREE.Group(); g.position.set(X + .12, y, 10.0); g.rotation.y = Math.PI / 2 + .05; scene.add(g);
    box(.36, .008, .25, std('#FBFAF5', { roughness: .8 }), 0, .004, 0, g, false);
    box(.004, .01, .25, std('#C9C2B4'), 0, .006, 0, g, false);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) box(.12, .002, .004, std('#6E7FA0'), s * .09, .009, -.09 + k * .035, g, false);
    const mark = box(.05, .002, .05, std('#D8433F'), .12, .011, .08, g, false); mark.rotation.y = .6;   // his red ○ on the page
    g.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; dynamic.add(o); } });
    TROOM.open = g; }
  // a pen stand, a mug of tea, a small desk lamp, textbooks between bookends, a little plant
  cyl(.035, .035, .1, std('#3A3F47'), X - .2, y + .05, 9.55, 10, G, false);
  for (const [dx, dz, c] of [[0, 0, '#D8433F'], [.012, .01, '#2F6FB8'], [-.01, .012, '#2B2D33']]) { const p = cyl(.005, .005, .15, std(c), X - .2 + dx, y + .12, 9.55 + dz, 6, G, false); p.rotation.z = dx * 8; }
  cyl(.04, .036, .09, std('#F1ECE3', { roughness: .4 }), X + .25, y + .045, 9.55, 14, G, false);
  cyl(.034, .034, .002, std('#9C7A3C'), X + .25, y + .085, 9.55, 14, G, false);
  { const tor = mesh(new THREE.TorusGeometry(.025, .007, 6, 12), std('#F1ECE3'), X + .25, y + .045, 9.51, G, false); tor.rotation.y = Math.PI / 2; }
  cyl(.06, .07, .02, black, X - .25, y + .01, 10.45, 14, G, false);
  { const arm = cyl(.008, .008, .4, black, X - .25, y + .2, 10.45, 6, G, false); arm.rotation.x = .25;
    const sh = cyl(.03, .08, .1, std('#2F6FB8', { roughness: .4 }), X - .25, y + .38, 10.37, 12, G, false); sh.rotation.x = .9; }
  for (let i = 0; i < 6; i++) blk(-17.88 + i * .045, -17.88 + i * .045 + .04, .714, .714 + .24 + (i % 2) * .03, 9.75, 9.9, std(['#1D2B4A', '#C0392B', '#3C9D5D', '#F2C230', '#7FA3C8', '#6B4A32'][i], { roughness: .7 }), false);
  for (const z of [9.6, 10.2]) { const s = notebook('#2E3550', -17.8, z, y + .06, 0); s.scale.set(.25, 10, .7); }   // two binders standing at the far edge
  cyl(.05, .04, .07, std('#B5652E'), X + .27, y + .035, 10.52, 10, G, false);
  foliage(G, X + .27, y + .12, 10.52, .07, .06, .07, 'green', 6, .05);
  // the other desks: a laptop, a stack of printouts, a pen tray
  blk(-18.4, -18.1, .714, .73, 9.8, 10.2, std('#9EA4AC', { roughness: .35, metalness: .4 }), false);
  blk(-18.45, -18.15, .714, .76, 8.6, 8.95, std('#F7F5EE'), false);
  blk(-17.6, -17.3, .714, .725, 8.6, 9.0, std('#F7F5EE'), false);

  // ---------- along the walls: steel filing cabinets, a whiteboard with the week, a tea corner, a wall clock
  for (let i = 0; i < 3; i++) {
    const z0 = 7.75 + i * .9;
    blk(xa, xa + .45, 0, 1.8, z0, z0 + .88, steel);
    for (let k = 0; k < 2; k++) blk(xa + .45, xa + .46, .1 + k * .5, .55 + k * .5, z0 + .05, z0 + .83, steelDark, false);
    blk(xa + .45, xa + .47, 1.15, 1.75, z0 + .05, z0 + .83, std('#DDEBF2', { transparent: true, opacity: .45, roughness: .1 }), false);   // glass doors on top
    for (let k = 0; k < 7; k++) blk(xa + .1, xa + .35, 1.22, 1.22 + .28 + (k % 3) * .04, z0 + .1 + k * .1, z0 + .17 + k * .1, std(covers[k], { roughness: .7 }), false);
  }
  { const wb = canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = '#FBFCFC'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1D2B4A'; g.font = 'bold 30px "Klee One", sans-serif'; g.fillText('時間割', 18, 40);
      const days = ['月', '火', '水', '木', '金'];
      g.strokeStyle = '#7A8A9A'; g.lineWidth = 2;
      days.forEach((d, i) => { const x = 20 + i * 96; g.strokeRect(x, 60, 92, 176); g.fillStyle = '#2F6FB8'; g.font = 'bold 28px "Klee One", sans-serif'; g.fillText(d, x + 34, 92); });
      g.fillStyle = '#D8433F'; g.font = 'bold 16px "Klee One", sans-serif'; g.fillText('漢字テスト', 116, 140); g.fillText('遠足', 420, 140);
      g.fillStyle = '#3C9D5D'; g.fillText('初級クラス', 24, 140); g.fillText('初級クラス', 212, 190);
      g.fillStyle = '#1D2B4A'; g.fillText('０９：００', 24, 180); g.fillText('図書室', 316, 160);
    });
    blk(-22.4, -19.6, 1.0, 2.3, za, za + .03, std('#C9CDD2', { metalness: .4, roughness: .4 }), false);
    const b = mesh(new THREE.PlaneGeometry(2.7, 1.2), std('#ffffff', { map: wb, roughness: .3 }), -21.0, FL + 1.65, za + .035, G, false); b.userData.noCollide = true;
    blk(-22.0, -20.0, .98, 1.0, za + .03, za + .1, std('#C9CDD2'), false);   // the marker tray
    for (const [dx, c] of [[0, '#2B2D33'], [.15, '#D8433F'], [.3, '#2F6FB8']]) { const m = cyl(.012, .012, .13, std(c), -21.6 + dx, FL + 1.01, za + .065, 6, G, false); m.rotation.z = Math.PI / 2; }
  }
  // the tea corner by the window: a low cabinet with an electric kettle, a tray of cups and a tin of tea
  blk(xb - .45, xb, 0, .85, 11.0, 11.9, std('#D9D2C2', { roughness: .6 }));
  cyl(.08, .09, .22, std('#F4F2EC', { roughness: .3 }), xb - .22, FL + .96, 11.2, 14, G, false);
  blk(xb - .38, xb - .08, .85, .87, 11.45, 11.8, std('#8A5A36'), false);
  for (const dz of [11.52, 11.62, 11.72]) cyl(.03, .025, .06, std('#E9E4D6'), xb - .23, FL + .9, dz, 10, G, false);
  cyl(.05, .05, .14, std('#3C6B4A'), xb - .3, FL + .92, 11.32, 12, G, false);
  // a clock over the door
  { const ck = mesh(new THREE.CircleGeometry(.18, 28), std('#FBFCFC'), xa + .02, FL + 2.5, 11.3, G, false); ck.rotation.y = Math.PI / 2;
    const rim = mesh(new THREE.TorusGeometry(.18, .015, 6, 28), black, xa + .02, FL + 2.5, 11.3, G, false); rim.rotation.y = Math.PI / 2;
    for (const [len, a] of [[.1, .6], [.14, -1.9]]) { const h = box(.004, len, .01, black, xa + .03, FL + 2.5 + Math.cos(a) * len / 2, 11.3 + Math.sin(a) * len / 2, G, false); h.rotation.x = a; } }
  // a potted plant by the door
  cyl(.16, .12, .35, std('#E9E4D6'), xa + .35, FL + .175, 12.2, 12, G);
  foliage(G, xa + .35, FL + .6, 12.2, .26, .3, .26, 'green', 12, .2);
}
