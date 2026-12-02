// ---------------------------------------------------------------- the title loop's tunnel lining (used by titleTunnels in 3696)
// Painted with the light already in it (the bores use unlit materials, so both tunnels look the same whatever the sun does).
// Every texture repeats along x on the bore's grids: the wall and ceiling every 8 m (a lamp at u 0, a ring joint at u .5),
// so the jump between the two bores lines up. Wall: 8 m x 6.84 m, from the floor (8.56 above the viaduct's rails' datum) up.
const TUN_PX = 128;   // canvas px per metre
function tunnelCanvas(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function tunnelSpeckle(g, w, h, n, cols) {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = 1 + rand() * 3; g.fillRect(rand() * w, rand() * h, s, s); }
}
// a soft warm pool of lamplight, drawn at both ends so it wraps across the tile edge
function tunnelGlow(g, w, x, y, r, a) {
  for (const cx of [x, x + w, x - w]) {
    const gr = g.createRadialGradient(cx, y, 0, cx, y, r);
    gr.addColorStop(0, `rgba(255,214,150,${a})`); gr.addColorStop(.35, `rgba(240,180,110,${a * .45})`); gr.addColorStop(1, 'rgba(240,180,110,0)');
    g.fillStyle = gr; g.fillRect(cx - r, y - r, 2 * r, 2 * r);
  }
}
let _tunTex;
function titleTunnelTex() {
  if (_tunTex) return _tunTex;
  const P = TUN_PX, my = m => m * P;
  const wall = tunnelCanvas(8 * P, Math.round(6.84 * P), (g, w, h) => {
    const Y = m => h - my(m);   // metres above the floor → canvas y
    // the concrete lining: darker up into the vault, a little lighter at eye height
    const base = g.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#0e0f11'); base.addColorStop(.45, '#1f2023'); base.addColorStop(.85, '#1a1b1e'); base.addColorStop(1, '#141517');
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    tunnelSpeckle(g, w, h, 7000, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.2)', 'rgba(255,240,220,.05)']);
    // shutter-form lines every 1.2 m up the lining
    for (let m = 1.2; m < 6.8; m += 1.2) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, Y(m), w, 3); g.fillStyle = 'rgba(255,230,200,.1)'; g.fillRect(0, Y(m) + 3, w, 2); }
    // lamplight on the wall (the lamp sits at u 0, 3.84 m up)
    tunnelGlow(g, w, 0, Y(3.84), 560, .85);
    // the ring joint between two lining segments, with lime leaching out of it and running down
    const jx = w / 2;
    g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(jx - 4, 0, 7, h); g.fillStyle = 'rgba(255,240,220,.14)'; g.fillRect(jx + 3, 0, 3, h);
    for (let i = 0; i < 14; i++) {
      const x = jx + (rand() - .5) * 60, y0 = rand() * h * .5, len = 80 + rand() * 300;
      const gr = g.createLinearGradient(0, y0, 0, y0 + len); gr.addColorStop(0, 'rgba(225,222,210,.3)'); gr.addColorStop(1, 'rgba(225,222,210,0)');
      g.fillStyle = gr; g.fillRect(x, y0, 3 + rand() * 6, len);
    }
    // damp patches and dark drips
    for (let i = 0; i < 10; i++) {
      const x = rand() * w, y = rand() * h * .6, r = 40 + rand() * 120, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(10,12,14,.22)'); gr.addColorStop(1, 'rgba(10,12,14,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 26; i++) { const x = rand() * w, y0 = rand() * h * .7; g.fillStyle = 'rgba(8,9,11,.18)'; g.fillRect(x, y0, 2, 30 + rand() * 160); }
    // the cable rack: steel brackets every metre, three cables sagging slightly between them
    const ry = Y(1.55);
    for (let x = 32; x < w; x += P) {
      g.fillStyle = '#17181a'; g.fillRect(x - 5, ry - 34, 10, 70);
      g.fillStyle = 'rgba(255,230,200,.3)'; g.fillRect(x - 5, ry - 34, 3, 70);
    }
    [[ry - 22, 9, '#141516'], [ry, 12, '#1b1c1e'], [ry + 22, 8, '#262420']].forEach(([y, th, c]) => {
      g.strokeStyle = c; g.lineWidth = th; g.beginPath();
      for (let x = 0; x <= w; x += 8) { const t = ((x - 32) / P) % 1; g.lineTo(x, y + 6 * Math.sin(Math.PI * (t < 0 ? t + 1 : t))); }
      g.stroke();
      g.strokeStyle = 'rgba(255,230,190,.22)'; g.lineWidth = 2; g.stroke();
    });
    // the walkway edge along the foot of the wall: a lighter concrete kerb, a yellow line, grime above it
    g.fillStyle = '#5a5955'; g.fillRect(0, Y(.42), w, my(.42));
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, Y(.42) - 3, w, 3);
    g.fillStyle = '#B8962E'; g.fillRect(0, Y(.32), w, 7);
    const grime = g.createLinearGradient(0, Y(1.1), 0, Y(.42)); grime.addColorStop(0, 'rgba(20,16,12,0)'); grime.addColorStop(1, 'rgba(20,16,12,.4)');
    g.fillStyle = grime; g.fillRect(0, Y(1.1), w, my(.68));
    tunnelGlow(g, w, 0, Y(.4), 300, .35);   // the lamp's light down on the kerb
  });
  // the vault over the track: soot along the middle from years of trains, joints, a little lamplight at the sides
  const ceil = tunnelCanvas(8 * P, Math.round(5.6 * P / 2), (g, w, h) => {
    g.fillStyle = '#232427'; g.fillRect(0, 0, w, h);
    tunnelSpeckle(g, w, h, 2500, ['rgba(255,255,255,.03)', 'rgba(0,0,0,.1)']);
    const soot = g.createLinearGradient(0, 0, 0, h); soot.addColorStop(0, 'rgba(0,0,0,0)'); soot.addColorStop(.5, 'rgba(0,0,0,.45)'); soot.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = soot; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(w / 2 - 3, 0, 5, h);
    for (const y of [0, h]) tunnelGlow(g, w, 0, y, 300, .2);
  });
  // the floor: ballast between concrete edges, two rails catching the lamps
  const floor = tunnelCanvas(8 * P, Math.round(5.6 * P / 2), (g, w, h) => {
    g.fillStyle = '#2b2a28'; g.fillRect(0, 0, w, h);
    tunnelSpeckle(g, w, h, 9000, ['#3a3835', '#1d1c1a', '#45423d', '#252422']);
    for (let x = 0; x < w; x += .62 * P) { g.fillStyle = '#4a4946'; g.fillRect(x, h * .22, 30, h * .56); }   // sleepers
    for (const y of [h * .31, h * .69]) { g.fillStyle = '#1a1b1d'; g.fillRect(0, y - 5, w, 10); g.fillStyle = 'rgba(220,215,205,.45)'; g.fillRect(0, y - 2, w, 3); }
    for (const y of [0, h]) tunnelGlow(g, w, 0, y, 360, .16);
  });
  // a refuge niche (2 x 2.2 m): a recess in the lining with a white frame and a little lamp inside
  const niche = tunnelCanvas(256, 282, (g, w, h) => {
    g.fillStyle = '#9a9890'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#141517'; g.fillRect(14, 14, w - 28, h - 14);
    const gr = g.createRadialGradient(w / 2, 40, 0, w / 2, 40, 180); gr.addColorStop(0, 'rgba(255,220,160,.35)'); gr.addColorStop(1, 'rgba(255,220,160,0)');
    g.fillStyle = gr; g.fillRect(14, 14, w - 28, h - 14);
    g.fillStyle = '#FFE9B8'; g.fillRect(w / 2 - 18, 22, 36, 8);
    g.fillStyle = '#E8E6DE'; g.fillRect(w / 2 - 50, h - 90, 100, 34); g.fillStyle = '#1D2B4A'; g.font = '900 22px "Zen Maru Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('待避所', w / 2, h - 72);
  });
  // the emergency phone: a green box with a lit sign over it
  const phone = tunnelCanvas(256, 384, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#2F9E55'; g.fillRect(16, 0, w - 32, 96); g.fillStyle = '#FFFFFF'; g.font = '900 46px "Zen Maru Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('非常電話', w / 2, 52);
    g.fillStyle = '#1F6E3A'; g.fillRect(40, 130, w - 80, 230); g.fillStyle = '#2A8A4A'; g.fillRect(48, 138, w - 96, 214);
    g.fillStyle = '#E8E6DE'; g.fillRect(76, 170, w - 152, 60); g.fillStyle = '#C0392B'; g.beginPath(); g.arc(w / 2, 290, 26, 0, 7); g.fill();
    g.fillStyle = '#1D2B4A'; g.font = '900 30px "Zen Maru Gothic"'; g.fillText('SOS', w / 2, 200);
  });
  return (_tunTex = { wall, ceil, floor, niche, phone });
}
