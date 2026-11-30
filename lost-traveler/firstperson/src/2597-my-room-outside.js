// ---------------------------------------------------------------- room 201: what you see out of the back windows (called by buildMyRoom, 2593)
// A real balcony (slab, frosted railing, the 隔て板 between flats, laundry poles with washing, the AC's outdoor unit, plants,
// sandals) and behind it a painted view in layers at different distances, so it shifts as you move (parallax):
//   street (3D ground) → houses with tiled roofs, utility poles and wires (x -44) → apartment blocks and a tower (x -95)
//   → sky, clouds, far hills and the sea (x -170). Each painted layer has a day and a night picture.
// R.outside: the painted layers; 3692 shows them only while you're in room 201 (from the street they'd stick up over the town)
// and swaps day/night maps with the time of day.
function myRoomOutside(C) {
  const { R, G, T, M, mat, FY, fl, top, blk, rblk, faceX } = C;
  const B = R.back, z0 = -36.0, z1 = -31.4;   // balcony along the LDK
  const cyl0 = (r0, r1, h, m, x, y, z, seg = 16) => cyl(r0, r1, h, m, x, y, z, seg, G, false);

  // ---------- the balcony
  const conc = std('#C9C6BF', { roughness: .9 }), alu = std('#D6D9DC', { metalness: .6, roughness: .35 });
  blk(B - 1.3, B, FY - .25, FY - .05, z0, z1, conc);                                                    // slab, a step down from the room
  blk(B - 1.3, B, top + .05, top + .22, z0, z1, conc, false);                                           // the balcony above
  const fro = new THREE.MeshStandardMaterial({ color: '#E3EBEF', roughness: .3, transparent: true, opacity: .55 });
  blk(B - 1.27, B - 1.24, FY - .05, FY + .95, z0 + .05, z1 - .05, fro, false);                          // frosted railing panel
  blk(B - 1.3, B - 1.2, FY + .95, FY + 1.02, z0, z1, alu, false);                                        // top rail
  for (let z = z0 + .05; z <= z1 - .04; z += .9) blk(B - 1.29, B - 1.23, FY - .05, FY + .96, z - .025, z + .025, alu, false);
  const plate = canvasTex(256, 384, (g, W, Hh) => {                                                     // 隔て板: the emergency partition
    g.fillStyle = '#F3F1EC'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#C9C6BF'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, Hh - 8);
    g.fillStyle = '#FFFFFF'; g.fillRect(40, 120, W - 80, 110); g.strokeStyle = '#C8372F'; g.lineWidth = 3; g.strokeRect(40, 120, W - 80, 110);
    canvasText(g, '非常の際は', W / 2, 148, 22, '#C8372F'); canvasText(g, 'ここを破って', W / 2, 176, 22, '#C8372F'); canvasText(g, '隣戸へ避難できます', W / 2, 204, 18, '#C8372F');
  });
  for (const [z, s] of [[z0, 1], [z1, -1]]) {
    blk(B - 1.25, B, FY - .05, FY + 1.75, z - .02, z + .02, std('#F3F1EC', { roughness: .5 }), false);
    const p = mesh(new THREE.PlaneGeometry(1.2, 1.75), std('#ffffff', { map: plate, roughness: .5 }), B - .63, FY + .83, z + s * .025, G, false); p.rotation.y = s > 0 ? 0 : Math.PI;
  }
  // laundry: two poles on ceiling hangers, a towel and a T-shirt on hangers, a clip ring with socks
  for (const z of [z0 + .3, z1 - .3]) { blk(B - .72, B - .68, top - .45, top + .05, z - .015, z + .015, alu, false); blk(B - .9, B - .5, top - .47, top - .44, z - .015, z + .015, alu, false); }
  for (const x of [B - .85, B - .55]) cyl0(.015, .015, z1 - z0 - .5, alu, x, top - .46, (z0 + z1) / 2).rotation.x = Math.PI / 2;
  const cloth = (x, z, w, h, c, shirt) => {
    const g = new THREE.Group(); g.position.set(x, top - .46, z); G.add(g);
    mesh(new THREE.TorusGeometry(.03, .004, 6, 10, Math.PI), alu, 0, -.02, 0, g, false).rotation.y = Math.PI / 2;
    const geo = pleatGeo(w, h, 3, .02), m = std(c, { roughness: .95, side: THREE.DoubleSide });
    const p = mesh(geo, m, 0, -.06 - h / 2, 0, g, false); p.rotation.y = Math.PI / 2;
    if (shirt) for (const s of [-1, 1]) { const sl = mesh(new THREE.PlaneGeometry(.16, .18), m, 0, -.12, s * (w / 2 + .05), g, false); sl.rotation.set(0, Math.PI / 2, s * .6); }
    return g;
  };
  cloth(B - .85, -34.9, .42, .7, '#F4A9BE'); cloth(B - .85, -34.2, .44, .55, '#FFFFFF', true); cloth(B - .55, -33.3, .5, .9, '#9CC6E0');
  const ring = new THREE.Group(); ring.position.set(B - .55, top - .62, -32.4); G.add(ring);
  mesh(new THREE.TorusGeometry(.18, .008, 6, 24), std('#7DB83A'), 0, 0, 0, ring, false).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; mesh(new THREE.PlaneGeometry(.06, .16), std(['#2B2B2E', '#F4F4F2', '#E3B23C'][i % 3], { side: THREE.DoubleSide }), Math.cos(a) * .18, -.1, Math.sin(a) * .18, ring, false).rotation.y = -a; }
  // the AC's outdoor unit, facing in, with its fan behind a grille
  const ou = new THREE.Group(); ou.position.set(B - 1.0, FY - .05, -35.35); G.add(ou);
  mesh(rboxGeo(.3, .58, .8, .02), std('#EDEBE6', { roughness: .5 }), 0, .29, 0, ou);
  const gr = mesh(new THREE.CircleGeometry(.2, 28), std('#55595E', { roughness: .6 }), .152, .3, -.1, ou, false); gr.rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const r = mesh(new THREE.TorusGeometry(.05 + i * .035, .005, 4, 24), std('#9AA0A6'), .156, .3, -.1, ou, false); r.rotation.y = Math.PI / 2; }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(B - 1.0, FY + .45, -35.0), new THREE.Vector3(B - .5, FY + .55, -35.0), new THREE.Vector3(B - .05, FY + 1.85, -35.4)]), 16, .025, 6), std('#EEEDE8'), 0, 0, 0, G, false);
  // plants along the railing, sandals by the door
  for (const [z, s] of [[-32.0, 1], [-32.6, .8]]) {
    lathe([[0, 0], [.12 * s, 0], [.15 * s, .26 * s], [.16 * s, .27 * s]], std('#C9744F', { roughness: .8 }), B - 1.05, FY - .05, z);
    for (let i = 0; i < 9; i++) { const l = mesh(new THREE.SphereGeometry(.07 * s, 8, 6), std(i % 2 ? '#4E8A48' : '#6FA85E', { roughness: .7 }), B - 1.05 + Math.cos(i * 2.3) * .08 * s, FY + .3 * s + (i % 4) * .05, z + Math.sin(i * 2.3) * .08 * s, G, false); l.scale.set(1, .6, 1); }
  }
  for (const dz of [-.08, .08]) rblk(B - .4, B - .12, FY - .05, FY - .02, -33.6 + dz - .05, -33.6 + dz + .05, .02, std('#5E6168', { roughness: .8 }), false);
  // the bedroom window: an aluminium bar across the outside
  blk(B - .14, B - .1, fl + 1.3, fl + 1.34, -30.25, -28.75, alu, false);
  for (const z of [-30.2, -28.8]) blk(B - .14, B - .02, fl + 1.3, fl + 1.34, z - .02, z + .02, alu, false);

  // ---------- the painted view, in layers. Each picture is drawn twice: day and night.
  const L = (w, h, draw) => ({ day: canvasTex(w, h, (g, W, Hh) => draw(g, W, Hh, false)), night: canvasTex(w, h, (g, W, Hh) => draw(g, W, Hh, true)) });
  const winGrid = (g, x, y, w, h, cols, rows, night, base) => {   // a facade's windows: some lit at night
    const cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lit = night && rand() < .45;
      g.fillStyle = lit ? pick(['#FFD98A', '#FFE7B0', '#F6C46A']) : night ? 'rgba(20,28,48,.85)' : shade(base, .55 + rand() * .15);
      g.fillRect(x + c * cw + cw * .2, y + r * rh + rh * .22, cw * .6, rh * .5);
      if (!night) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + c * cw + cw * .2, y + r * rh + rh * .22, cw * .6, 2); }
    }
  };
  // far: sky, clouds, hills, the sea
  const sky = L(1024, 448, (g, W, Hh, night) => {
    const gr = g.createLinearGradient(0, 0, 0, Hh);
    if (night) { gr.addColorStop(0, '#0B1430'); gr.addColorStop(.6, '#1D2B5A'); gr.addColorStop(1, '#3B4A7A'); }
    else { gr.addColorStop(0, '#3F8FD8'); gr.addColorStop(.55, '#8CC6EE'); gr.addColorStop(.85, '#D9EEF8'); gr.addColorStop(1, '#EEF6F8'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    if (night) {
      for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,240,${.3 + rand() * .7})`; const s = rand() < .1 ? 2 : 1; g.fillRect(rand() * W, rand() * Hh * .6, s, s); }
      const mx = W * .62, my = 90; g.fillStyle = 'rgba(255,245,210,.18)'; g.beginPath(); g.arc(mx, my, 34, 0, 7); g.fill(); g.fillStyle = '#FFF6D8'; g.beginPath(); g.arc(mx, my, 18, 0, 7); g.fill();
    } else for (let i = 0; i < 9; i++) {                                         // cumulus: lit tops, soft blue-grey bellies
      const cx = rand() * W, cy = 60 + rand() * 170, s = .6 + rand() * .9;
      for (let k = 0; k < 9; k++) { const x = cx + (k - 4) * 22 * s, y = cy - Math.sin(k / 8 * Math.PI) * 26 * s, r = (20 + rand() * 18) * s;
        const cg = g.createRadialGradient(x, y - r * .4, r * .2, x, y, r); cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(.7, '#F2F7FA'); cg.addColorStop(1, 'rgba(200,216,232,.0)'); g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(170,190,215,.35)'; g.beginPath(); g.ellipse(cx, cy + 14 * s, 90 * s, 10 * s, 0, 0, 7); g.fill();
    }
    const hz = Hh * .8;                                                            // far hills, the sea with a shimmer
    g.fillStyle = night ? '#1A2547' : '#8FA9C4'; g.beginPath(); g.moveTo(0, hz);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, hz - 18 - Math.sin(x * .006) * 22 - Math.sin(x * .021) * 8); g.lineTo(W, hz); g.fill();
    g.fillStyle = night ? '#142040' : '#6FA8D0'; g.fillRect(0, hz, W, Hh - hz);
    for (let i = 0; i < 160; i++) { g.fillStyle = night ? `rgba(255,220,150,${rand() * .25})` : `rgba(255,255,255,${.2 + rand() * .4})`; g.fillRect(rand() * W, hz + 2 + rand() * (Hh - hz - 4), 6 + rand() * 18, 1); }
  });
  // mid: apartment blocks, offices, a red-and-white tower, trees in front
  const city = L(1440, 320, (g, W, Hh, night) => {
    g.clearRect(0, 0, W, Hh);
    const tx = W * .7;                                                             // the tower
    g.strokeStyle = night ? '#3A4466' : '#C8372F'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) { g.strokeStyle = night ? '#4A5478' : (i % 2 ? '#FFFFFF' : '#D8433F'); g.beginPath(); g.moveTo(tx - 22 + i * 2.2, Hh - 40 - i * 26); g.lineTo(tx + 22 - i * 2.2, Hh - 40 - i * 26); g.lineTo(tx + 20 - (i + 1) * 2.2, Hh - 40 - (i + 1) * 26); g.lineTo(tx - 20 + (i + 1) * 2.2, Hh - 40 - (i + 1) * 26); g.closePath(); g.stroke(); }
    if (night) { g.fillStyle = '#FF5A4A'; g.beginPath(); g.arc(tx, Hh - 280, 3, 0, 7); g.fill(); }
    for (let x = -10; x < W;) {
      const w = 50 + rand() * 90, h = 50 + rand() * 170, base = pick(['#E8E1D4', '#D7DCE2', '#F1ECE4', '#C9D2DB', '#E2D6C6', '#BFC9D3']);
      const c = night ? shade('#2A3354', .8 + rand() * .3) : base;
      g.fillStyle = c; g.fillRect(x, Hh - h, w, h);
      g.fillStyle = night ? 'rgba(0,0,0,.25)' : 'rgba(80,90,110,.18)'; g.fillRect(x + w * .75, Hh - h, w * .25, h);   // the shaded side
      winGrid(g, x + 4, Hh - h + 8, w - 8, h - 14, Math.max(2, Math.round(w / 16)), Math.max(2, Math.round(h / 18)), night, base);
      if (rand() < .4) { g.fillStyle = night ? '#232B48' : '#9AA4AE'; g.fillRect(x + w * .3, Hh - h - 10, 14, 10); }   // rooftop water tank
      if (night && rand() < .5) { g.fillStyle = '#FF5A4A'; g.fillRect(x + w / 2, Hh - h - 2, 2, 2); }
      x += w + rand() * 10;
    }
    for (let x = 0; x < W; x += 18) { g.fillStyle = night ? '#18243A' : pick(['#5F8F52', '#6FA85E', '#4E8A48']); g.beginPath(); g.arc(x + rand() * 10, Hh - 6, 14 + rand() * 14, 0, 7); g.fill(); }
  });
  // near: two-storey houses with tiled roofs and balconies, block walls, utility poles with wires, trees
  const houses = L(1280, 256, (g, W, Hh, night) => {
    g.clearRect(0, 0, W, Hh);
    for (let x = -20; x < W;) {
      const w = 90 + rand() * 60, h = 80 + rand() * 30, wall = pick(['#F1E6D2', '#E9DCC8', '#DCE3E6', '#F4EEE4', '#E4D2BC']), roof = pick(['#4B5563', '#5A4A42', '#3E5A7A', '#6B4E3D']);
      const wc = night ? shade('#3A4260', .85 + rand() * .25) : wall, y0 = Hh - h;
      g.fillStyle = wc; g.fillRect(x, y0, w, h);
      g.fillStyle = night ? 'rgba(0,0,0,.25)' : 'rgba(90,80,70,.15)'; g.fillRect(x, y0, w, 6);
      g.fillStyle = night ? '#1C2236' : roof; g.beginPath(); g.moveTo(x - 10, y0 + 4); g.lineTo(x + w * .5, y0 - 34); g.lineTo(x + w + 10, y0 + 4); g.fill();   // 瓦 roof
      g.strokeStyle = night ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.12)'; g.lineWidth = 1;
      for (let k = 1; k < 7; k++) { g.beginPath(); g.moveTo(x - 10 + k * 3, y0 + 4 - k * 5); g.lineTo(x + w + 10 - k * 3, y0 + 4 - k * 5); g.stroke(); }
      for (const [wx, wy] of [[.15, .2], [.6, .2], [.15, .6]]) {
        const lit = night && rand() < .6; g.fillStyle = lit ? '#FFD98A' : night ? '#1A2238' : '#8FB0C8'; g.fillRect(x + w * wx, y0 + h * wy, w * .25, h * .22);
        g.strokeStyle = night ? '#2A3354' : '#FFFFFF'; g.lineWidth = 2; g.strokeRect(x + w * wx, y0 + h * wy, w * .25, h * .22);
      }
      g.fillStyle = night ? '#2A3354' : '#C9C6BF'; g.fillRect(x + w * .55, y0 + h * .47, w * .4, 4); for (let b = 0; b < 8; b++) g.fillRect(x + w * .55 + b * w * .05, y0 + h * .47, 2, 16);   // balcony rail
      if (!night && rand() < .6) { g.fillStyle = pick(['#F4A9BE', '#FFFFFF', '#9CC6E0']); g.fillRect(x + w * .62, y0 + h * .5, 10, 16); g.fillRect(x + w * .75, y0 + h * .5, 14, 12); }   // laundry
      x += w + 16 + rand() * 20;
    }
    g.fillStyle = night ? '#2A3048' : '#B9B4AA'; g.fillRect(0, Hh - 26, W, 26);                       // block walls
    g.strokeStyle = night ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.12)'; for (let x = 0; x < W; x += 24) { g.beginPath(); g.moveTo(x, Hh - 26); g.lineTo(x, Hh); g.stroke(); }
    for (let x = 30; x < W; x += 70 + rand() * 60) { g.fillStyle = night ? '#142033' : pick(['#4E8A48', '#5F8F52', '#3E7D5A']); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 10 - 15, Hh - 30 - rand() * 14, 16 + rand() * 8, 0, 7); g.fill(); } }
    const poles = [140, 520, 900, 1230];                                           // 電柱 with crossarms and a transformer
    for (const px of poles) {
      g.fillStyle = night ? '#3A4058' : '#9A9E9F'; g.fillRect(px - 4, 10, 8, Hh - 10);
      g.fillRect(px - 26, 22, 52, 4); g.fillRect(px - 20, 40, 40, 3);
      g.fillStyle = night ? '#2F354A' : '#7F8587'; g.fillRect(px + 6, 54, 14, 22);
      if (night) { g.fillStyle = 'rgba(255,240,200,.85)'; g.fillRect(px - 16, 66, 10, 3); g.fillStyle = 'rgba(255,240,200,.12)'; g.beginPath(); g.arc(px - 11, 70, 26, 0, 7); g.fill(); }
    }
    g.strokeStyle = night ? 'rgba(160,170,200,.35)' : 'rgba(40,40,45,.6)'; g.lineWidth = 1.2;
    for (const dy of [24, 30, 42]) for (let i = 0; i < poles.length - 1; i++) { const a = poles[i], b = poles[i + 1]; g.beginPath(); g.moveTo(a, dy); g.quadraticCurveTo((a + b) / 2, dy + 22, b, dy); g.stroke(); }
  });
  // ground below: the lane behind さくら荘, a sidewalk, grass
  const ground = L(256, 256, (g, W, Hh, night) => {
    g.fillStyle = night ? '#1E2433' : '#7E8B74'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = night ? '#2A2F3C' : '#8A8D90'; g.fillRect(40, 0, 70, Hh);                            // the lane
    g.fillStyle = night ? '#3A3F4C' : '#F2F2EE'; for (let y = 0; y < Hh; y += 28) g.fillRect(74, y, 3, 14);
    g.fillStyle = night ? '#323746' : '#B7B2A8'; g.fillRect(110, 0, 16, Hh);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${rand() * .08})`; g.fillRect(rand() * W, rand() * Hh, 2, 2); }
  });
  const O = new THREE.Group(); scene.add(O); R.outside = { g: O, layers: [] };
  const layer = (tex, w, h, x, y, z, cut) => {
    const m = new THREE.MeshBasicMaterial({ map: tex.day, transparent: !!cut, alphaTest: cut ? .02 : 0, fog: false, toneMapped: false, depthWrite: !cut || true });
    const p = mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, O, false); p.rotation.y = Math.PI / 2; p.receiveShadow = false;
    R.outside.layers.push({ m, tex }); return p;
  };
  layer(sky, 720, 315, -170, 40, -32, false);
  layer(city, 260, 58, -95, 26, -32, true);
  layer(houses, 110, 22, -44, 9.5, -32, true);
  const gm = new THREE.MeshBasicMaterial({ map: ground.day, fog: false, toneMapped: false });
  ground.day.wrapS = ground.day.wrapT = ground.night.wrapS = ground.night.wrapT = THREE.RepeatWrapping; ground.day.repeat.set(1, 8); ground.night.repeat.set(1, 8);
  const gp = mesh(new THREE.PlaneGeometry(28, 160), gm, -32, .02, -32, O, false); gp.rotation.x = -Math.PI / 2; R.outside.layers.push({ m: gm, tex: ground });
  O.traverse(o => { if (o.isMesh) dynamic.add(o); });
}
