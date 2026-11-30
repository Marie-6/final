// ---------------------------------------------------------------- the train car, inside details (called from trainCar in 220)
// Closer to a real 通勤電車: tan laminate panels at the seat ends with a curved chrome grab bar, a slotted heater panel
// under each seat, wire-mesh luggage racks on brackets, chrome window frames with a middle bar, an air-con strip down
// the ceiling, and steel plates on the floor at each door. Car-local coordinates: x along the car, z across, y as in the world.
let _trainIn;
function trainInteriorTex() {
  if (_trainIn) return _trainIn;
  const D = {};
  // heater panel under the seats: brushed steel with rows of slots
  D.grille = std('#ffffff', { map: canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#B9BEC4'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, 0, 2, h); }
    g.fillStyle = '#3B3F46';
    for (let y = 14; y < h - 8; y += 9) for (let x = 6; x < w - 4; x += 15) { g.beginPath(); g.roundRect(x, y, 11, 4, 2); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
  }, [6, 1]), roughness: .45, metalness: .35 });
  // luggage rack: a steel frame around a wire mesh (see-through)
  D.rack = std('#ffffff', { map: canvasTex(256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#C9CED4'; g.lineWidth = 1.5;
    for (let x = 0; x < w; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#C9CED4'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);
  }, [3, 1]), alphaTest: .4, side: THREE.DoubleSide, roughness: .4, metalness: .5 });
  // seat-end panel: warm tan laminate with a darker edge
  D.panel = std('#ffffff', { map: canvasTex(64, 96, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#E2B57A'); gr.addColorStop(1, '#C9965C');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,80,40,.45)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(6, 6, w - 12, 8);
  }), roughness: .35 });
  // air-con strip in the ceiling: louvers
  D.louver = std('#ffffff', { map: canvasTex(64, 32, (g, w, h) => {
    g.fillStyle = '#E4E0D6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#9A9890'; for (let x = 2; x < w; x += 5) g.fillRect(x, 6, 2, h - 12);
    g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2);
  }, [24, 1]), roughness: .7 });
  // floor plate at the doors: checker steel
  D.plate = std('#ffffff', { map: canvasTex(64, 16, (g, w, h) => {
    g.fillStyle = '#A7ACB2'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 2; x < w; x += 6) for (let y = 2; y < h; y += 6) g.fillRect(x + (y % 12 ? 3 : 0), y, 3, 1.5);
    g.fillStyle = '#E8C23A'; g.fillRect(0, h - 3, w, 3);
  }, [4, 1]), roughness: .4, metalness: .5 });
  D.chrome = std('#E4E8EC', { roughness: .28, metalness: .3 });   // low metalness: there is no environment map to reflect, high reads black
  return (_trainIn = D);
}

function trainInteriorDetails(c) {
  const D = trainInteriorTex(), F = STA.PL, hw = 1.45, L = 19.5;
  const add = (w, h, d, mat, x, y, z) => box(w, h, d, mat, x, y, z, c, false);
  const tube = (pts, r = .016) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 6, false), D.chrome, 0, 0, 0, c, false);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (const s of [-1, 1]) {
    TRAIN_SEGS.forEach(([a, b]) => {
      const len = b - a, x = (a + b) / 2;
      add(len - .02, .32, .02, D.grille, x, F + .17, s * (hw - .585));                 // heater panel, just in front of 220's kick plate
      // luggage rack: mesh shelf, chrome front bar, brackets from the wall
      const rk = mesh(new THREE.PlaneGeometry(len - .2, .32), D.rack, x, F + 1.82, s * (hw - .2), c, false); rk.rotation.x = -Math.PI / 2;
      cyl(.012, .012, len - .2, D.chrome, x, F + 1.83, s * (hw - .37), 6, c, false).rotation.z = Math.PI / 2;
      for (let bx = a + .2; bx <= b - .19; bx += Math.max(.6, (len - .4) / Math.max(1, Math.round((len - .4) / 1.2)))) {
        add(.025, .025, .36, D.chrome, bx, F + 1.76, s * (hw - .2)).rotation.x = s * -.35;
      }
      // the seat ends: tan panel and a grab bar following its top edge down to the seat
      for (const e of [a, b]) if (Math.abs(e) < 9) {
        const out = e === a ? -1 : 1, ex = e + out * .03, bx = ex + out * .035;
        add(.035, .86, .55, D.panel, ex, F + .62, s * (hw - .33));
        tube([V(bx, F + 1.02, s * (hw - .06)), V(bx, F + 1.03, s * (hw - .5)), V(bx, F + .96, s * (hw - .63)), V(bx, F + .78, s * (hw - .64)), V(bx, F + .5, s * (hw - .62))]);
      }
    });
    // window frames: chrome around each window, a middle bar in the wide ones, a sill
    for (const [a, b] of TRAIN_WINS) {
      const z = s * (hw - .075), cx = (a + b) / 2, w = b - a;
      add(w + .08, .04, .03, D.chrome, cx, 11.12, z); add(w + .08, .05, .05, D.chrome, cx, 10.13, s * (hw - .09));
      for (const x of [a - .02, b + .02]) add(.04, 1.0, .03, D.chrome, x, 10.625, z);
      if (w > 2) add(.05, .95, .035, D.chrome, cx, 10.625, z);
    }
    // door bays: a checker plate at the threshold, and a chrome pole by each door edge
    for (const d of TRAIN.doorX) {
      const pl = mesh(new THREE.PlaneGeometry(1.3, .26), D.plate, d, F + .006, s * (hw - .2), c, false); pl.rotation.x = -Math.PI / 2;
      for (const k of [-1, 1]) cyl(.016, .016, 1.4, D.chrome, d + k * .72, F + 1.05, s * (hw - .09), 6, c, false);
    }
  }
  // ceiling: an air-con strip down the middle, with a vent box every few meters
  const lv = mesh(new THREE.PlaneGeometry(L - 1.4, .34), D.louver, 0, 11.58, 0, c, false); lv.rotation.x = Math.PI / 2;
  const vent = std('#D8D3C8', { roughness: .7 });
  for (const x of [-7, -2.4, 2.4, 7]) add(.9, .05, .5, vent, x, 11.6, 0);
}
