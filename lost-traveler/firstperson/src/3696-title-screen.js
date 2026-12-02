// ---------------------------------------------------------------- title screen: you ride the train toward みなと
// The game opens with you sitting on the long seat of the last car (car 5, which stops by the みなと 駅名標 at x 28), looking across the aisle at the opposite seat and
// window while the train runs along the viaduct (it loops: out of the 岬トンネル, through みなと without stopping, into a second
// tunnel past the station whose inside matches the 岬トンネル's, so it comes round to the first view with no cut, see `tun`). The title is printed in the scene itself, at the wall's angle: the name on the window, the menu on
// the seat back, the controls on the panel under the seat. Sunlight patches on the floor flicker as poles go by, dust
// floats in the air. はじめる / START fades the words out and the train brakes slowly into 1番線. When it stops
// (TRAIN.state 'dwell'), you're left sitting on the seat with control; move to stand up, and the doors open as usual (220).
//   Skipped with ?title=0, ?cam=..., ?bench, or ?ui=0. Hooks: 370-loop.js calls titleTick() and skips updateTrain();
//   3275 (passport) and 3295 (tour) wait while body.title is on.
// the day つづける would take you back to (3693's save), else day 1
function titleDay() { const s = saveHas() && saveRead(); return (s && s.day) || 1; }
const TITLE = {
  on: !(params.get('title') === '0' || params.has('cam') || params.has('bench') || SHOT),
  go: false, goT: 0,             // START pressed: the train is braking into the station
  v: 16, x0: 0, x1: 0, start: -800,   // cruise speed (m/s); the loop's ends (train x) are set in titleBuild from `tun`
  // the loop never goes dark: out of the 岬トンネル (x -1322, 2586), through みなと without stopping, into a second bore past the
  // station (from x 238) whose inside matches the 岬トンネル's exactly (same walls, lamps every 8 m). `depth` m inside it you're
  // moved back `D` m into the 岬トンネル, at the same depth, and ride out into the first view again. D is a multiple of `lamp`.
  tun: { west: -1322, D: 1680, depth: 60, lamp: 8, westEnd: -1475, eastEnd: 400 },
  turnS: 2,                      // how long the turn to the window takes, once the train has stopped
  dark: 1.4, jumpTo: 60, vIn: 20, // after START: the words fade, black at `dark` s, out jumpTo m before the stop at vIn m/s, braking in (~6 s)
  vGo: 24, braking: false, vB: 0, // after START: speed up to vGo, then brake from vB over `brake` m
  fogFar: 640, fogNear: 150,     // clearer air while the title is up (the sea and sky stay blue); eases back to normal as the train brakes
  brake: 120,                    // braking distance (m), so the stop takes about 12 s
  ids: saveHas() ? ['set', 'cont', 'go'] : ['set', 'go'],   // the menu on the seat back; つづける only once there's a save (3693)
  sel: 1, lang: '', hover: -1, cont: false,
  carI: 4,                       // the last car: when it stops, its door at x 29.2 opens right by the 駅名標 (x 28, 210)
  seatX: 3.3, yaw: -.62, pitch: -.13, eye: 1.26,     // your seat (car-local x, north side), looking across and down the car
  arriveYaw: -.35,               // where you end up looking when the train stops: through the window at the 駅名標
  seg: [3.05, 6.55],             // the opposite seat (south side) the words are printed on
  seat: null, meshes: [], dust: null, sun: [], mats: [],
};
if (TITLE.on) document.body.classList.add('title');

// ---- the screen-space layer: vignette, light leaks, grain, the loop blink, a tiny corner tag
const titleEl = (() => {
  const st = document.createElement('style');
  const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")`;
  st.textContent = `
body.title > :not(canvas):not(#title):not(#set):not(#nbk):not(#toast):not(#loading):not(style):not(script){visibility:hidden}
#title{position:fixed;inset:0;z-index:20;font-family:var(--font);color:#fff;user-select:none;-webkit-user-select:none;cursor:default}
#title.hot{cursor:pointer}
body:not(.title) #title{display:none}
#title > div{position:absolute;inset:0;pointer-events:none}
#title .tt-vig{background:radial-gradient(ellipse 75% 70% at 52% 48%,transparent 55%,rgba(18,14,34,.5) 100%);transition:opacity 2s}
#title .tt-leak{mix-blend-mode:screen;background:
  radial-gradient(ellipse 18% 55% at 0% 62%,rgba(255,90,140,.32),transparent 70%),
  radial-gradient(ellipse 14% 40% at 100% 70%,rgba(80,220,255,.22),transparent 70%),
  radial-gradient(ellipse 35% 20% at 70% 0%,rgba(255,236,190,.28),transparent 70%);animation:ttLeak 7s ease-in-out infinite alternate}
@keyframes ttLeak{from{opacity:.65}to{opacity:1}}
#title .tt-grain{background-image:${grain};opacity:.13;mix-blend-mode:overlay;animation:ttGrain .5s steps(4) infinite}
@keyframes ttGrain{0%{background-position:0 0}25%{background-position:-40px 30px}50%{background-position:30px -50px}75%{background-position:-20px -10px}}
#title .tt-fade{background:#0C1220;opacity:0}
#title .tt-tag{inset:auto 20px 16px auto;font-size:12px;font-weight:700;letter-spacing:.16em;color:rgba(255,255,255,.6);text-shadow:0 1px 6px rgba(0,0,0,.4);transition:opacity 1s}
#title.going .tt-tag{opacity:0}
#title.going .tt-vig{opacity:.5}
#title.arrived .tt-vig,#title.arrived .tt-leak,#title.arrived .tt-grain,#title.arrived .tt-tag{display:none}`;   /* off in the black, so nothing changes when the doors open */
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'title';
  el.innerHTML = '<div class="tt-vig"></div><div class="tt-leak"></div><div class="tt-grain"></div><div class="tt-fade"></div><div class="tt-tag">みなと町 · DAY ' + titleDay() + '</div>';
  document.body.appendChild(el);
  return el;
})();
const titleFade = titleEl.querySelector('.tt-fade');

// ---- the words, painted on canvases that go on the wall, the seat back and the panel under the seat
function titleText(g, t, x, y, size, color, weight = 900, align = 'left', chroma = 0, spacing = 0) {
  g.font = `${weight} ${size}px "Zen Maru Gothic"`; g.textAlign = align; g.textBaseline = 'alphabetic';
  if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
  if (chroma) {     // a printed-slightly-off look: red and cyan ghosts either side
    g.globalAlpha = .55; g.fillStyle = '#FF3E78'; g.fillText(t, x - chroma, y);
    g.fillStyle = '#2EC9FF'; g.fillText(t, x + chroma, y); g.globalAlpha = 1;
  }
  g.fillStyle = color; g.fillText(t, x, y);
  const w = g.measureText(t).width; if ('letterSpacing' in g) g.letterSpacing = '0px';
  return w;
}
const TT = {
  // the window: 3.4 x 1.0 m
  title: { w: 2048, h: 600, draw(g, w, h) {
    g.clearRect(0, 0, w, h);
    // the line badge, like a sticker on the glass
    // the line badge, like a sticker on the glass, beside the English name (the top of the window is behind the rack)
    const bx = 940, by = 444;     // starts just right of the grab pole in front of the window, so the pole doesn't hide the M
    g.fillStyle = 'rgba(29,43,74,.88)'; g.beginPath(); g.roundRect(bx, by, 560, 64, 32); g.fill();
    g.fillStyle = '#7DB83A'; g.beginPath(); g.arc(bx + 34, by + 32, 24, 0, 7); g.fill();
    titleText(g, 'M', bx + 34, by + 46, 34, '#fff', 900, 'center');
    let x = bx + 76; x += titleText(g, 'みなと線', x, by + 46, 34, '#C5D0E6', 700) + 20;
    x += titleText(g, '普通', x, by + 46, 34, '#4FD86A', 900) + 20; titleText(g, 'みなと ゆき', x, by + 46, 34, '#FFC93C', 900);
    titleText(g, '迷子の旅人', 60, 380, 270, '#1D2B4A', 900, 'left', 9, 6);
    titleText(g, '[ Lost Traveler ]', 74, 500, 84, '#1D2B4A', 700, 'left', 4);
    titleText(g, `DAY ${titleDay()} · v0.1`, 1500, 574, 36, '#1D2B4A', 900, 'left', 2, 2);
    // little paper scraps stuck on the glass
    g.fillStyle = '#1D2B4A'; g.save(); g.translate(1930, 120); g.rotate(.5); g.fillRect(-14, -40, 28, 80); g.restore();
    g.save(); g.translate(1450, 560); g.rotate(-.3); g.fillRect(-10, -18, 20, 36); g.restore();
  } },
  // the seat back: 3.4 x .46 m. Item hit boxes are in canvas x.
  menu: { w: 2048, h: 280, items: [], draw(g, w, h) {
    g.clearRect(0, 0, w, h);
    const en = lang === 'en', three = TITLE.ids.length > 2, fs = three ? 140 : 170;
    const L = { set: ['設定', en ? 'OPTIONS' : '选项'], cont: ['つづける', en ? 'CONTINUE' : '继续'], go: ['はじめる', en ? 'START' : '开始'] };
    this.items = three ? [[170, 500], [640, 1220], [1360, 1940]] : [[420, 1000], [1120, 1760]];
    TITLE.ids.forEach((id, i) => {
      const [jp, sub] = L[id], [a] = this.items[i], on = TITLE.sel === i, col = on ? '#FFC93C' : '#FFFFFF';
      if (on) { g.fillStyle = col; g.beginPath(); g.moveTo(a - 70, 112); g.lineTo(a - 26, 140); g.lineTo(a - 70, 168); g.fill(); }
      titleText(g, jp, a, 190, fs, col, 900, 'left', 6, 4);
      titleText(g, sub, a + 6, 254, three ? 40 : 46, on ? '#FFC93C' : 'rgba(255,255,255,.8)', 900, 'left', 0, 10);
    });
  } },
  // the panel under the seat: 3.4 x .33 m
  // the panel under the seat: 3.4 x .33 m. A notice plate screwed onto the steel, dressed like the game's signs:
  // navy plate, green line stripe on top, corner bolts, white keycaps, a Japanese word with small EN / 中文 under it.
  keys: { w: 2048, h: 200, draw(g, w, h) {
    g.clearRect(0, 0, w, h);
    const en = lang === 'en', x0 = 70, x1 = w - 70, y0 = 26, y1 = h - 22;
    g.fillStyle = 'rgba(10,16,30,.35)'; g.beginPath(); g.roundRect(x0 + 4, y0 + 6, x1 - x0, y1 - y0, 18); g.fill();     // a soft shadow on the steel
    g.fillStyle = '#1D2B4A'; g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 18); g.fill();
    g.save(); g.clip(); g.fillStyle = '#7DB83A'; g.fillRect(x0, y0, x1 - x0, 12); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x0 + 10, y0 + 20, x1 - x0 - 20, y1 - y0 - 30, 10); g.stroke();
    for (const [bx, by] of [[x0 + 24, y0 + 34], [x1 - 24, y0 + 34], [x0 + 24, y1 - 16], [x1 - 24, y1 - 16]]) {
      g.fillStyle = '#8E98A8'; g.beginPath(); g.arc(bx, by, 7, 0, 7); g.fill(); g.fillStyle = '#C5D0E6'; g.beginPath(); g.arc(bx - 1.5, by - 1.5, 3, 0, 7); g.fill();
    }
    const key = (t, x, y) => {          // a white keycap; returns its width
      g.font = '900 38px "Zen Maru Gothic"'; const kw = Math.max(62, g.measureText(t).width + 34);
      g.fillStyle = '#B9C3D6'; g.beginPath(); g.roundRect(x, y + 5, kw, 62, 12); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(x, y, kw, 60, 12); g.fill();
      g.fillStyle = '#1D2B4A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + kw / 2, y + 32);
      return kw;
    };
    const items = [
      [['N'], 'てちょう', en ? 'NOTEBOOK' : '手帐'],
      [['Enter'], 'けってい', en ? 'CONFIRM' : '确认'],
      [['Esc'], 'せってい', en ? 'OPTIONS' : '设置'],
      [['Click'], 'ことばをおす', en ? 'OR CLICK A WORD' : '或点击文字'],
    ];
    const cw = (x1 - x0 - 80) / items.length, ky = 80;
    items.forEach(([ks, jp, sub], i) => {
      let x = x0 + 60 + i * cw;
      for (const k of ks) x += key(k, x, ky - 22) + 12;
      x += 10;
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.font = '900 44px "Zen Maru Gothic"'; g.fillStyle = '#FFFFFF'; g.fillText(jp, x, ky + 16);
      g.font = '700 26px "Zen Maru Gothic"'; g.fillStyle = '#C5D0E6'; if ('letterSpacing' in g) g.letterSpacing = '3px';
      g.fillText(sub, x, ky + 56); if ('letterSpacing' in g) g.letterSpacing = '0px';
      if (i) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x0 + 40 + i * cw, y0 + 40, 2, y1 - y0 - 66); }
    });
  } },
};
for (const k in TT) {
  const T = TT[k], cv = document.createElement('canvas'); cv.width = T.w; cv.height = T.h;
  T.g = cv.getContext('2d'); T.tex = new THREE.CanvasTexture(cv); T.tex.colorSpace = THREE.SRGBColorSpace; T.tex.anisotropy = 8;
}
function titlePaint() {
  TITLE.lang = lang;
  for (const k in TT) { TT[k].draw(TT[k].g, TT[k].w, TT[k].h); TT[k].tex.needsUpdate = true; }
}
// put the words, the floor light and the dust into your car (car-local: x along, z across, y as in the world)
function titleBuild() {
  const car = train.children[TITLE.carI], F = STA.PL, [a, b] = TITLE.seg, cx = (a + b) / 2, hw = 1.45;
  const word = (T, w, h, x, y, z, rx = 0) => {
    const m = new THREE.MeshBasicMaterial({ map: T.tex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.x = rx; p.renderOrder = 5;
    car.add(p); TITLE.meshes.push(p); TITLE.mats.push(m); return p;
  };
  word(TT.title, 3.4, 1.0, cx + .25, F + 1.5, -(hw - .07));
  TITLE.menuMesh = word(TT.menu, 3.4, .46, cx, F + .74, -(hw - .155), -.12);
  word(TT.keys, 3.4, .33, cx, F + .165, -(hw - .61));   // just in front of the heater panel (222)
  // sunlight through the south windows, lying on the floor and the seats; it flickers as poles pass outside
  const sunM = new THREE.MeshBasicMaterial({ color: '#FFE2A0', transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  for (const [wa, wb] of TRAIN_WINS) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry((wb - wa) * .9, .7), sunM.clone());
    p.rotation.x = -Math.PI / 2; p.rotation.z = .25; p.position.set((wa + wb) / 2 + .6, F + .012, .2); p.renderOrder = 4;
    car.add(p); TITLE.meshes.push(p); TITLE.sun.push(p);
  }
  // dust floating in the light
  const n = 160, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set([-9 + rand() * 18, F + .2 + rand() * 2.2, -1.3 + rand() * 2.6], i * 3);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  { const g = dot.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,248,225,1)'); r.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }
  const dm = new THREE.PointsMaterial({ size: .035, map: new THREE.CanvasTexture(dot), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  TITLE.dust = new THREE.Points(dg, dm); TITLE.dust.renderOrder = 6; car.add(TITLE.dust); TITLE.meshes.push(TITLE.dust); TITLE.mats.push(dm);
  titleTunnels();
  // your seat: the nearest train seat slot to TITLE.seatX on the north side of car 0
  const cc = TRAIN.stop - TITLE.carI * 20, want = cc + TITLE.seatX;   // car centers sit 20 m apart (220)
  TITLE.fog = [scene.fog.near, scene.fog.far];
  TITLE.far = camera.far; camera.far = 4600; camera.updateProjectionMatrix();   // far enough for 富士山 and the ranges (2586)
  TITLE.seat = seats.filter(s => s.y === STA.PL && s.z > VIA.z && Math.abs(s.x - cc) < 10).sort((p, q) => Math.abs(p.x - want) - Math.abs(q.x - want))[0];
  // the loop's ends in train x (your camera rides at T.x + off): `depth` m inside the 岬トンネル, and D m on
  const U = TITLE.tun, off = TITLE.seat.x - TRAIN.stop;
  TITLE.x0 = U.west - U.depth - off; TITLE.x1 = TITLE.x0 + U.D;
  titlePaint();
}
// the two tunnel bores the loop joins up (title only: removed with TITLE.meshes). Their insides are built from the same numbers,
// relative to the rails (the line runs CTRY.low lower out west), with lamps on the same 8 m grid, so the jump between them can't be seen.
function titleTunnels() {
  const U = TITLE.tun, Z = VIA.z, eastPortal = U.west + U.D - 2 * U.depth, add = m => (TITLE.meshes.push(m), m);
  const inner = new THREE.MeshBasicMaterial({ color: '#1C1D20', side: THREE.DoubleSide, fog: false }), none = new THREE.MeshBasicMaterial({ visible: false });
  const lampM = new THREE.MeshBasicMaterial({ color: '#FFE3A8', fog: false, toneMapped: false }), conc = concMat('#BFC0BA', 4, 1);
  const housingM = new THREE.MeshBasicMaterial({ color: '#4a4b4e', fog: false }), TT_ = titleTunnelTex(), lm = t => new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false });
  const lin = { wall: lm(TT_.wall), ceil: lm(TT_.ceil), floor: lm(TT_.floor), nicheM: lm(TT_.niche), phoneM: lm(TT_.phone) };
  lin.phoneM.alphaTest = .5;   // a cut-out, so it sorts behind the title's words on the glass
  // the portal face with its arch cut open (the painted one, 2586, is hidden while the title is up)
  const src = CTRY.portal[0].material.map.image, cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
  { const g = cv.getContext('2d'), w = cv.width, h = cv.height; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.moveTo(52, h); g.lineTo(52, 96); g.arc(w / 2, 96, 76, Math.PI, 0); g.lineTo(204, h); g.fill(); }
  const ptex = new THREE.CanvasTexture(cv); ptex.colorSpace = THREE.SRGBColorSpace;
  const portalM = std('#ffffff', { map: ptex, roughness: .9, alphaTest: .5 });
  for (const m of CTRY.portal) m.visible = false;
  // the hill's toe bulges ~7 m past the portal, right where the train comes out: cut a notch for the line (a fragment goes only when
  // it's inside all four planes: east of the portal, within the bore's width, below the portal's top)
  renderer.localClippingEnabled = true;
  CTRY.hillMat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), U.west - .5), new THREE.Plane(new THREE.Vector3(0, 0, -1), Z - 3.2),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -(Z + 3.2)), new THREE.Plane(new THREE.Vector3(0, 1, 0), -(12 + CTRY.low + 4.5))];   // the portal face (2586) is 9 m tall, centred at 12 + CTRY.low
  CTRY.hillMat.clipIntersection = true; CTRY.hillMat.needsUpdate = true;
  const bore = (a, b, dy, openEast) => {   // a..b in x; dy: rail height relative to the viaduct. Floor over the rails, walls inside the viaduct's parapets (230)
    const yB = 8.56 + dy, yT = 15.4 + dy, L = b - a, cx = (a + b) / 2, cy = (yB + yT) / 2;
    const ends = (m, closed) => openEast ? [none, closed] : [closed, none];   // BoxGeometry faces: +x, -x, +y, -y, +z, -z
    add(mesh(new THREE.BoxGeometry(L, yT - yB + .8, 6.4), [...ends(none, conc), conc, conc, conc, conc], cx, cy + .4, Z, scene, false));
    // the lining (36955): walls, vault and floor, mapped by world x (u = x / 8) so both bores line up on the lamp grid
    const W = 2.8, quad = (mat, pts, uv) => { const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv.flat(), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new THREE.Mesh(g, mat); scene.add(m); return add(m); };
    const u0 = a / U.lamp, u1 = b / U.lamp;
    for (const s of [-1, 1]) quad(lin.wall, [[a, yB, Z + s * W], [b, yB, Z + s * W], [b, yT, Z + s * W], [a, yT, Z + s * W]], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
    quad(lin.ceil, [[a, yT, Z - W], [b, yT, Z - W], [b, yT, Z + W], [a, yT, Z + W]], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
    quad(lin.floor, [[a, yB, Z - W], [b, yB, Z - W], [b, yB, Z + W], [a, yB, Z + W]], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
    { const x = openEast ? a : b; quad(inner, [[x, yB, Z - W], [x, yB, Z + W], [x, yT, Z + W], [x, yT, Z - W]], [[0, 0], [1, 0], [1, 1], [0, 1]]); }   // the far end, lost in the dark
    // lamps every 8 m (a dark housing, the lit tube), a refuge niche each side every 48 m, an emergency phone every 48 m on the south wall
    const g48 = x0 => { const r = []; for (let x = Math.ceil((a - x0) / 48) * 48 + x0; x < b - 1; x += 48) r.push(x); return r; };
    for (let x = Math.ceil(a / U.lamp) * U.lamp; x < b; x += U.lamp) for (const s of [-1, 1]) {
      add(box(1.15, .3, .08, housingM, x, 12.4 + dy, Z + s * 2.76, scene, false)); add(box(.9, .14, .1, lampM, x, 12.4 + dy, Z + s * 2.72, scene, false)); }
    for (const x of g48(28)) for (const s of [-1, 1]) { const p = add(mesh(new THREE.PlaneGeometry(2, 2.2), lin.nicheM, x, yB + .42 + 1.1, Z + s * (W - .01), scene, false)); if (s > 0) p.rotation.y = Math.PI; }
    for (const x of g48(4)) add(mesh(new THREE.PlaneGeometry(1, 1.5), lin.phoneM, x, yB + .5 + .75, Z - W + .015, scene, false));
    const p = add(mesh(new THREE.PlaneGeometry(12, 9), portalM, openEast ? b + .05 : a - .05, 12 + dy, Z, scene, false)); p.rotation.y = openEast ? Math.PI / 2 : -Math.PI / 2;
  };
  bore(U.westEnd, U.west, CTRY.low, true);
  bore(eastPortal, U.eastEnd, 0, false);
  TITLE.inTun = x => (x > U.westEnd && x < U.west) || (x > eastPortal && x < U.eastEnd);
}
function titleSelect(i) { if (TITLE.sel === i) return; TITLE.sel = i; titlePaint(); }
function titleAct(i) {
  if (TITLE.go) return;
  const id = TITLE.ids[i];
  if (id === 'set') return settingsOpen();
  if (id === 'cont') TITLE.cont = saveLoad(); else saveClear();   // 3693: つづける picks up your save, はじめる starts over
  TITLE.go = true; titleEl.classList.add('going');
  titleEl.classList.remove('hot');
  const en = lang === 'en';
  if (!TITLE.cont) titleAnnounce();   // only when you start a new game (はじめる), not on つづける
}
// the train announcement as you pull into みなと: a two-tone chime, then the Japanese and the English recordings
// (sounds/announce-minato-ja.mp3 / -en.mp3, made with Fish Audio's "JR" voice), each with its subtitle.
// Until the recordings have loaded, just the subtitle shows.
function titleAnnounce() {
  const en = lang === 'en', ja = sfx.clips.annJa, eng = sfx.clips.annEn, t0 = .8, tJa = t0 + 1.0;
  sfxBell(1046, t0, .1); sfxBell(784, t0 + .38, .1);
  sfxClip('annJa', tJa);
  setTimeout(() => toast(`まもなく、みなと、みなとです。お<ruby>出口<rt>でぐち</rt></ruby>は、<ruby>左側<rt>ひだりがわ</rt></ruby>です。 · ${en ? 'Arriving at Minato soon.' : '即将到达みなと站。'}`, ja ? ja.duration * 1000 : 4200), tJa * 1000);
  if (!ja || !eng) return;
  const tEn = tJa + ja.duration + .5;
  sfxClip('annEn', tEn);
  setTimeout(() => toast('The next station is Minato. The doors on the left side will open.', eng.duration * 1000 + 300), tEn * 1000);
}
// the mouse: which word on the seat back is under the pointer
const _ttRay = new THREE.Raycaster(), _ttP = new THREE.Vector2();
function titleHit(e) {
  if (!TITLE.menuMesh || TITLE.go) return -1;
  _ttP.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); _ttRay.setFromCamera(_ttP, camera);
  const h = _ttRay.intersectObject(TITLE.menuMesh)[0]; if (!h) return -1;
  const x = h.uv.x * TT.menu.w; return TT.menu.items.findIndex(([a, b]) => x > a - 80 && x < b);
}
titleEl.addEventListener('pointermove', e => { const i = titleHit(e); titleEl.classList.toggle('hot', i >= 0); if (i >= 0) titleSelect(i); });
titleEl.addEventListener('click', e => { const i = titleHit(e); if (i >= 0) titleAct(i); });
// sound on the first page: try to start it as soon as the game has loaded (it plays right away wherever the browser allows
// sound without a click, e.g. Safari's "Allow All Auto-Play" for this site, or once Chrome knows the site). Otherwise it starts
// on your first key or click, which still does what it normally does.
function titleWake() { if (TITLE.on) { const ac = sfxAC(); if (ac.state !== 'running') ac.resume().catch(() => {}); } }
for (const ev of ['keydown', 'pointerdown', 'pointerup', 'touchend']) addEventListener(ev, titleWake, true);
addEventListener('keydown', e => {
  if (!TITLE.on || setEl.classList.contains('on') || nbkEl.classList.contains('on')) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (TITLE.go || e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'a' || k === 'arrowleft') titleSelect(Math.max(0, TITLE.sel - 1));
  else if (k === 'd' || k === 'arrowright') titleSelect(Math.min(TITLE.ids.length - 1, TITLE.sel + 1));
  else if (k === 'enter' || k === ' ' || k === 'f') titleAct(TITLE.sel);
  else if (k === 'escape') settingsOpen();
  else if (k === 'n') notebookOpen();   // 3405
}, true);

// the ride's sound: a real recording (sounds/train-ride.mp3, 8–20 s of a ride cut into a seamless 11 s loop), louder with the
// train's speed and gone once you're off. Sound can only start after a click or key, so the first one on the title starts it.
const titleRide = { src: null, g: null };
// braking into みなと: the recording slows and fades with the speed and is silent the moment the train stops; a low brake grind
// takes over, a squeal rises over the last few metres, and the air brakes hiss once it has stopped
function titleRideSound(T) {
  const buf = sfx.clips.ride; if (!buf) return;
  const ac = chimeCtx && sfx.out ? chimeCtx : sfxAC();   // made right away (once, not resumed every frame); if the browser holds it until a click, the loop just begins then
  const R = titleRide, now = ac.currentTime;
  if (!R.src) {
    R.g = ac.createGain(); R.g.gain.value = 0; R.g.connect(sfx.out);
    const s = R.src = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = .03; s.loopEnd = buf.duration - .03;   // skip the mp3's padding
    s.connect(R.g); s.start();
    const n = ac.createBufferSource(); n.buffer = sfxNoiseBuf(ac); n.loop = true;                       // brake grind: low, rough
    R.bp = ac.createBiquadFilter(); R.bp.type = 'bandpass'; R.bp.frequency.value = 320; R.bp.Q.value = 1.2;
    R.grind = ac.createGain(); R.grind.gain.value = 0; n.connect(R.bp).connect(R.grind).connect(sfx.out); n.start();
    R.sq = ac.createOscillator(); R.sq.frequency.value = 2600;                                          // the squeal, wavering
    const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 6; vg.gain.value = 40; vib.connect(vg).connect(R.sq.frequency); vib.start();
    R.sqG = ac.createGain(); R.sqG.gain.value = 0; R.sq.connect(R.sqG).connect(sfx.out); R.sq.start();
    R.extra = [n, vib];
  }
  const braking = TITLE.on && TITLE.arrived, stopped = TITLE.stopT !== undefined || !TITLE.on;
  const sp = stopped ? 0 : braking ? Math.min(1, T.v / TITLE.vIn) : Math.min(1, T.v / TITLE.v);
  R.g.gain.setTargetAtTime(stopped ? 0 : .9 * (braking ? sp * sp : .25 + .75 * sp), now, stopped ? .12 : .25);
  R.src.playbackRate.setTargetAtTime(braking && !stopped ? .72 + .28 * sp : 1, now, .3);              // winding down
  R.grind.gain.setTargetAtTime(braking && !stopped ? .05 * Math.sin(Math.min(1, sp) * Math.PI) + .015 : 0, now, .15);
  R.sqG.gain.setTargetAtTime(braking && !stopped && T.v < 5 && T.v > .2 ? .012 * (1 - T.v / 5) + .004 : 0, now, .08);
  R.sq.frequency.setTargetAtTime(2400 + T.v * 120, now, .1);
  if (stopped && !R.hissed && TITLE.arrived) { R.hissed = true; sfxHiss(.15, 1.4, .16, { type: 'highpass', f: 2500, a: .01, hold: .35 }); }   // プシュー
  if (!TITLE.on && !R.done) { R.done = true; const all = [R.src, R.sq, ...R.extra]; setTimeout(() => all.forEach(o => { try { o.stop(); } catch (e) {} }), 1500); }
}
// every frame while the title is up (called from 370 instead of updateTrain): run the train and ride along in it
function titleTick(dt, t) {
  const T = TRAIN;
  titleRideSound(T);
  if (!TITLE.seat) titleBuild();
  if (TITLE.lang !== lang) titlePaint();
  if (T.state !== 'title') { T.state = 'title'; T.x = TITLE.start; T.v = TITLE.v; T.doors = 0; T.said = 'soon'; }
  let fade = 0;
  if (!TITLE.go) {
    T.x += T.v * dt;
    if (T.x > TITLE.x1) T.x -= TITLE.x1 - TITLE.x0;
  } else {
    TITLE.goT += dt;
    // fade to black, come out already pulling into 1番線 (jumpTo m from the stop), and brake gently to the stop
    if (!TITLE.arrived && TITLE.goT >= TITLE.dark && TITLE.cont && saveSpot) return titleEnd();   // つづける off the station: no pull-in, you fade in where you were (3693)
    if (!TITLE.arrived && TITLE.goT >= TITLE.dark) { TITLE.arrived = true; titleEl.classList.add('arrived'); T.x = T.stop - TITLE.jumpTo; T.v = TITLE.vIn; }
    if (!TITLE.arrived) T.x += T.v * dt;
    else { const left = T.stop - T.x; T.v = TITLE.vIn * Math.sqrt(Math.max(left, 0) / TITLE.jumpTo) + .15; T.x = Math.min(T.stop, T.x + T.v * dt); }
    fade = TITLE.goT < TITLE.dark ? Math.max(0, (TITLE.goT - TITLE.dark + .6) / .6) : Math.max(0, 1 - (TITLE.goT - TITLE.dark - .25) / .8);
  }
  titleFade.style.opacity = fade.toFixed(3);
  { const k = TITLE.arrived ? 1 : 0, [n0, f0] = TITLE.fog;   // town haze from the moment you come out
    scene.fog.near = TITLE.fogNear + (n0 - TITLE.fogNear) * k; scene.fog.far = TITLE.fogFar + (f0 - TITLE.fogFar) * k; }
  train.position.x = T.x;
  for (const l of T.leaves) l.g.position.x = l.home;
  // the words fade out once you've pressed START
  const wa = TITLE.go ? Math.max(0, 1 - TITLE.goT / 1.4) : 1;
  for (const m of TITLE.mats) m.opacity = m.isPointsMaterial ? .8 : wa;
  TITLE.dust.visible = !TITLE.arrived;   // the dust is gone once you come out of the black
  // sun patches: bright, broken up by poles and wires passing outside (slower as the train slows)
  const sway = Math.min(1, T.v / TITLE.v), inStation = T.x > STA.px0 + 10;
  TITLE.sun.forEach((p, i) => {
    const pass = Math.sin(T.x * .9 + i * 1.7) * Math.sin(T.x * .37 + i), cut = pass > .55 ? .25 : 1;
    p.material.opacity = TITLE.inTun(T.x + TITLE.seat.x - T.stop) ? 0 : (inStation ? .02 : .07) * cut;
  });
  // the dust drifts up and sideways, wrapping around inside the car
  const dp = TITLE.dust.geometry.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    let y = dp.getY(i) + dt * (.03 + (i % 7) * .006), x = dp.getX(i) + Math.sin(t * .4 + i) * dt * .05;
    if (y > STA.PL + 2.4) y = STA.PL + .2;
    dp.setXY(i, x, y);
  }
  dp.needsUpdate = true;
  // sitting: a little rocking that fades out as the train slows
  const s = TITLE.seat;
  // out west the line runs low on an embankment (2586). On the ramp the whole train tilts to the slope under your seat,
  // pivoted so your seat stays exactly on the track (a level car on a slope would have the rails come up through its floor)
  const camX = T.x + (s.x - T.stop), dy = CTRY.lowY(camX), th = CTRY.slope(camX), lx = s.x - T.stop, F = STA.PL;
  train.rotation.z = th;
  train.position.x = camX - lx * Math.cos(th) + F * Math.sin(th);
  train.position.y = F + dy - lx * Math.sin(th) - F * Math.cos(th);
  player.pos.set(camX, 0, s.z); player.fy = STA.PL + dy; frame.fy = player.fy;
  // after START, you slowly turn to look out of the window opposite (where the みなと sign will stop)
  if (TITLE.arrived && T.x >= T.stop && TITLE.stopT === undefined) TITLE.stopT = TITLE.goT;
  const look = TITLE.stopT !== undefined ? THREE.MathUtils.smootherstep(TITLE.goT - TITLE.stopT, .15, .15 + TITLE.turnS) : 0;   // still until stopped, then a slow turn to the window
  player.yaw = TITLE.yaw + (TITLE.arriveYaw - TITLE.yaw) * look + Math.sin(t * .7) * .008 * sway;
  player.pitch = TITLE.pitch * (1 - look) + .02 * look + Math.sin(t * 1.9) * .003 * sway;
  eyeY = TITLE.eye + (Math.sin(t * 8.3) * .004 + Math.sin(t * 3.1) * .005) * sway;
  if (TITLE.stopT !== undefined && TITLE.goT - TITLE.stopT > TITLE.turnS + .5) titleEnd();   // turned: the doors open and you have control
}
// the train has stopped at 1番線: hand it back to the station loop (doors open), leave you sitting with control
function titleEnd() {
  const T = TRAIN, s = TITLE.seat;
  T.x = T.stop; T.v = 0; T.state = 'dwell'; T.t = 0; T.said = '';
  TITLE.on = false; titleFade.style.opacity = 0; train.position.y = 0; train.rotation.z = 0; [scene.fog.near, scene.fog.far] = TITLE.fog;
  camera.far = TITLE.far; camera.updateProjectionMatrix();
  for (const m of TITLE.meshes) m.parent.remove(m);
  for (const m of CTRY.portal) m.visible = true;   // the painted 岬トンネル portal back in place, and the hill whole again
  CTRY.hillMat.clippingPlanes = null; CTRY.hillMat.needsUpdate = true; renderer.localClippingEnabled = false;
  player.pos.set(s.x, 0, s.z); eyeY = TITLE.eye;
  seated = { seat: s, from: new THREE.Vector3(s.x, 0, VIA.z + .35) };   // move to stand up into the aisle
  document.body.classList.remove('title');
  titleRideSound(T);   // fade the ride's recording out
  if (sfx.tr) sfx.tr.state = 'dwell';   // 3690: the stop's hiss already played here, don't hiss again
  saveStart();     // 3693: from here on, what you do is saved
  if (TITLE.cont) saveSpotEnter();
  if (TITLE.cont) return toast(`おかえりなさい · ${lang === 'en' ? 'okaerinasai · Welcome back' : '欢迎回来'}`, 3200);   // つづける: no passport, note or tour
  introStart();   // passport, then the tour (3697)
}
