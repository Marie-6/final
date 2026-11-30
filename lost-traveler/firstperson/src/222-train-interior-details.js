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
  trainEndDetails(c);
}

// ---- the car ends, inside: gangway door in a steel frame, end windows either side, the line band, a route map over
// the door, a fire extinguisher and an emergency intercom. The end wall's inside face is at x = ±9.67 (220).
function trainEndTex() {
  const D = trainInteriorTex(); if (D.endDoor) return D;
  const tx = canvasText, brushed = (g, w, h, c = '#C9CED4') => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(255,255,255,${.05 + rand() * .07})`; g.fillRect(x, 0, 1, h); } };
  // fake glass: what you'd see through it (painted), plus two reflection streaks
  const glass = (g, x, y, w, h, r, scene) => {
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); scene(g, x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(x + w * .15, y); g.lineTo(x + w * .45, y); g.lineTo(x + w * .05, y + h); g.lineTo(x - w * .25, y + h); g.fill();
    g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(x + w * .6, y); g.lineTo(x + w * .7, y); g.lineTo(x + w * .3, y + h); g.lineTo(x + w * .2, y + h); g.fill();
    g.restore(); g.strokeStyle = '#8E959E'; g.lineWidth = 5; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke();
  };
  // the gangway door, 0.8 x 1.9 m: the window shows the bellows and the next car's lit door
  D.endDoor = std('#ffffff', { map: canvasTex(160, 380, (g, w, h) => {
    brushed(g, w, h);
    glass(g, 28, 34, 104, 156, 16, (g, x, y, w, h) => {
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#3A4049'); gr.addColorStop(1, '#22262C'); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.strokeStyle = '#151719'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.roundRect(x + i * 6, y + i * 8, w - i * 12, h - i * 10, 8); g.stroke(); }   // bellows folds
      g.fillStyle = '#B9BEC4'; g.fillRect(x + 32, y + 46, w - 64, h - 46);                 // the next car's door
      g.fillStyle = '#F4E9C8'; g.beginPath(); g.roundRect(x + 40, y + 54, w - 80, 46, 5); g.fill();   // its window, lit
      g.fillStyle = '#E6D7A8'; g.fillRect(x + 32, y + h - 12, w - 64, 12);
    });
    g.fillStyle = '#5A6068'; g.beginPath(); g.roundRect(132, 196, 14, 62, 7); g.fill();     // handle recess
    g.fillStyle = '#E8ECF0'; g.beginPath(); g.roundRect(135, 200, 8, 54, 4); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(40, 214, 80, 30, 5); g.fill();       // sticker
    g.fillStyle = '#2F6FB8'; g.fillRect(40, 214, 80, 9); tx(g, 'しずかに', 80, 234, 13, '#1D2B4A', 900, 'center', 74);
    g.fillStyle = '#8E959E'; g.fillRect(0, h - 44, w, 44); g.fillStyle = 'rgba(0,0,0,.15)'; for (let x = 4; x < w; x += 8) g.fillRect(x, h - 40, 4, 36);   // kick plate
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
  }), roughness: .38, metalness: .25 });
  // an end window: cream wall around, a rounded steel frame, a pale view of the next car's end
  D.endWin = std('#ffffff', { map: canvasTex(140, 150, (g, w, h) => {
    g.fillStyle = '#EAE6DC'; g.fillRect(0, 0, w, h);
    glass(g, 10, 10, w - 20, h - 20, 14, (g, x, y, w, h) => {
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#DCEAF2'); gr.addColorStop(.55, '#B7C7D2'); gr.addColorStop(1, '#8C99A4'); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(60,70,80,.35)'; g.fillRect(x, y + h * .62, w, 4);
    });
  }), roughness: .3 });
  // route map strip over the door: うみべ — みなと (now) — さくらまち
  D.route = std('#ffffff', { map: canvasTex(600, 96, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = '#1D2B4A'; g.fillRect(0, 0, w, 22);
    tx(g, 'みなと線  Minato Line', 12, 11, 13, '#FFFFFF', 900, 'left');
    tx(g, 'つぎの駅 · Stations', w - 12, 11, 12, '#C5D0E6', 700, 'right');
    g.fillStyle = '#7DB83A'; g.fillRect(30, 46, w - 60, 8);
    const st = [['M03', 'はまべ', 70], ['M04', 'うみべ', 185], ['M05', 'みなと', 300], ['M06', 'さくらまち', 415], ['M07', 'やまて', 530]];
    for (const [no, nm, x] of st) {
      const now = no === 'M05';
      g.fillStyle = '#FFFFFF'; g.strokeStyle = now ? '#D8433F' : '#7DB83A'; g.lineWidth = 5; g.beginPath(); g.arc(x, 50, now ? 11 : 8, 0, 7); g.fill(); g.stroke();
      tx(g, nm, x, 74, now ? 17 : 14, now ? '#D8433F' : '#1D2B4A', 900, 'center', 108);
      tx(g, no, x, 89, 10, '#7A8699', 700, 'center');
    }
    g.fillStyle = '#D8433F'; g.beginPath(); g.roundRect(282, 25, 36, 13, 6); g.fill(); tx(g, 'いま', 300, 32, 10, '#FFFFFF', 900, 'center');
  }), roughness: .6 });
  // fire extinguisher box and emergency intercom
  D.fire = std('#ffffff', { map: canvasTex(64, 104, (g, w, h) => {
    g.fillStyle = '#C8372F'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; g.fillRect(6, 8, w - 12, 26);
    tx(g, '消火器', w / 2, 21, 15, '#C8372F', 900, 'center', w - 16);
    g.fillStyle = '#A52A24'; g.beginPath(); g.roundRect(18, 44, 28, 50, 8); g.fill(); g.fillStyle = '#2B2D33'; g.fillRect(26, 38, 12, 8);
  }), roughness: .5 });
  D.sos = std('#ffffff', { map: canvasTex(64, 104, (g, w, h) => {
    brushed(g, w, h, '#B9BEC4'); g.fillStyle = '#F2C230'; g.fillRect(0, 0, w, 24); tx(g, '非常通報', w / 2, 12, 12, '#1E1E22', 900, 'center', w - 8);
    g.fillStyle = '#3B3F46'; for (let y = 32; y < 60; y += 6) for (let x = 14; x < 52; x += 6) { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
    g.fillStyle = '#7E1C18'; g.beginPath(); g.arc(w / 2, 80, 13, 0, 7); g.fill(); g.fillStyle = '#E3412F'; g.beginPath(); g.arc(w / 2, 79, 10, 0, 7); g.fill();
  }), roughness: .45, metalness: .2 });
  D.band = std('#7DB83A', { roughness: .5 });
  return D;
}
function trainEndDetails(c) {
  const D = trainEndTex(), F = STA.PL, hw = 1.45;
  const add = (w, h, d, mat, x, y, z) => box(w, h, d, mat, x, y, z, c, false);
  for (const e of [-1, 1]) {
    const xw = e * 9.67, face = (w, h, mat, dx, y, z) => { const p = mesh(new THREE.PlaneGeometry(w, h), mat, xw - e * dx, y, z, c, false); p.rotation.y = -e * Math.PI / 2; return p; };
    face(.8, 1.9, D.endDoor, .012, F + .95, 0);
    for (const z of [-.44, .44]) add(.05, 1.98, .07, D.chrome, xw - e * .02, F + .99, z);      // door frame
    add(.05, .07, .95, D.chrome, xw - e * .02, F + 1.95, 0);
    add(.03, .62, .04, D.chrome, xw - e * .05, F + 1.0, e * .3);                             // grab handle beside the door
    for (const s of [-1, 1]) {
      face(.68, .74, D.endWin, .006, F + 1.42, s * .93);
      add(.02, .055, .98, D.band, xw - e * .008, F + 1.0, s * .955);                         // the line band at the top of the seat backs
    }
    face(1.32, .21, D.route, .008, F + 2.1, 0);
    // fire extinguisher on one side of the door, the intercom on the other (below the windows, between the seat and the door)
    add(.08, .32, .2, std('#B23128'), xw - e * .025, F + .62, -.66 * e); face(.2, .32, D.fire, .068, F + .62, -.66 * e);   // box, then its label on the front
    face(.17, .28, D.sos, .008, F + .7, .66 * e);
  }
}
// the car number (号車) plate over each end door, per car (called from buildTrain, 220)
function trainCarNumber(car, i) {
  const m = std('#ffffff', { map: canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = '#F29A38'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 10); g.fill();
    canvasText(g, String(i + 1), w / 2, 26, 34, '#FFFFFF', 900, 'center'); canvasText(g, '号車', w / 2, 52, 13, '#FFFFFF', 900, 'center');
  }), roughness: .5 });
  for (const e of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(.17, .17), m, e * 9.66, STA.PL + 2.1, .82, car, false); p.rotation.y = -e * Math.PI / 2; }
}
