// ================================================================ ラーメン 一番: the front, from the street
// Instead of the closed wooden lattice of wafuFront (120), the shop shows its inside, as real ramen shops do: big
// glass windows in dark wooden sliding sashes over a dark board wainscot, so from the street you see the warm room,
// the counter and people eating, and know you can walk in. A 餃子 photo poster taped inside the glass and a 営業中 plaque
// by the door. The window openings themselves (RAMEN.win, wy0, wy1) are cut in 176-build-ramen-shop.js.
// Called once from 260-build-everything.js, after wafuFront(B, '麺', hint.ramen, { lattice: false }).
Object.assign(hint, {
  eigyochu: { ruby: [['営業中', 'えいぎょうちゅう']], ro: 'eigyōchū', en: 'Open (for business)', zh: '营业中' },
});

// dark vertical boards, for the wall under the windows
const ramenBoardTex = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#4A2F20'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) {
    g.fillStyle = x % 64 ? '#53352A' : '#4A2F20'; g.fillRect(x, 0, 32, h);
    g.fillStyle = 'rgba(255,220,180,.05)'; for (let k = 0; k < 4; k++) g.fillRect(x + 4 + k * 7, 0, 1, h);
    g.fillStyle = '#24160F'; g.fillRect(x, 0, 3, h);
  }
  g.fillStyle = '#2A1A12'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 10, w, 10);
});
ramenBoardTex.wrapS = ramenBoardTex.wrapT = THREE.RepeatWrapping;

// a photo poster for the window: the dish seen from above on a warm background, its name and price underneath
function ramenPosterTex(name, price, broth, bg) {
  const T = ramenTex();
  return canvasTex(256, 352, (g, w, h) => {
    g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h);
    g.fillStyle = bg; g.fillRect(10, 10, w - 20, 236);
    const r = g.createRadialGradient(w / 2, 128, 20, w / 2, 128, 130); r.addColorStop(0, 'rgba(255,240,200,.45)'); r.addColorStop(1, 'rgba(0,0,0,.25)');
    g.fillStyle = r; g.fillRect(10, 10, w - 20, 236);
    if (broth) {   // a bowl from above: white rim, the soup texture from 175 inside it
      g.fillStyle = '#1E1A18'; g.beginPath(); g.arc(w / 2, 128, 100, 0, 7); g.fill();
      g.fillStyle = '#F6F1E6'; g.beginPath(); g.arc(w / 2, 128, 92, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(w / 2, 128, 78, 0, 7); g.clip(); g.drawImage(T.broth[broth].image, w / 2 - 78, 50, 156, 156); g.restore();
    } else {       // gyoza: five golden dumplings on a plate
      g.fillStyle = '#F6F1E6'; g.beginPath(); g.ellipse(w / 2, 132, 104, 70, 0, 0, 7); g.fill();
      for (let i = 0; i < 5; i++) {
        const x = w / 2 - 68 + i * 34;
        g.fillStyle = '#E7C98E'; g.beginPath(); g.ellipse(x, 132, 18, 46, .25, 0, 7); g.fill();
        g.fillStyle = '#B9752F'; g.beginPath(); g.ellipse(x + 4, 140, 10, 34, .25, 0, 7); g.fill();
      }
    }
    g.fillStyle = '#C0392B'; g.fillRect(10, 18, 92, 34);
    g.fillStyle = '#FFF'; g.font = '900 24px "Zen Maru Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('おすすめ', 56, 36);
    g.fillStyle = '#2B2120'; g.font = '900 40px "Zen Maru Gothic"'; g.fillText(name, w / 2, 282);
    g.fillStyle = '#C0392B'; g.font = '900 36px "Zen Maru Gothic"'; g.fillText(price, w / 2, 328);
  });
}

function ramenFront(B) {
  if (!RAMEN.win) return;
  const ry = B.n > 0 ? Math.PI / 2 : -Math.PI / 2, s = B.out(1) < B.out(0) ? 1 : -1;   // s: +1 if inward is +x
  const fx = B.out(0), wy0 = RAMEN.wy0, wy1 = RAMEN.wy1, dz = B.zc, DW = RAMEN.DW;
  const frameM = std('#2E1D14', { roughness: .6 }), sillM = std('#3A2618', { roughness: .55 });
  const card = (mat, x, y, z, w, h) => { const p = mesh(cardGeo, mat, x, y, z, scene, false); p.rotation.y = ry; p.scale.set(w, h, 1); return p; };
  // the whole front edge to edge, the door left out
  const z0 = Math.min(B.uToZ(0), B.uToZ(B.len)), z1 = Math.max(B.uToZ(0), B.uToZ(B.len));
  for (const [a, b] of [[z0 + .3, dz - DW], [dz + DW, z1 - .3]]) {
    // board wainscot up to the window sill, and a thin cap on it
    const bt = ramenBoardTex.clone(); bt.needsUpdate = true; bt.repeat.set((b - a) / 1.0, 1);
    card(std('#ffffff', { map: bt, roughness: .75 }), B.out(.012), wy0 / 2, (a + b) / 2, b - a, wy0);
    box(.07, .05, b - a, sillM, B.out(.03), wy0 - .02, (a + b) / 2);
  }
  for (const [w0, w1] of RAMEN.win) {
    const wm = (w0 + w1) / 2, ww = w1 - w0, n = Math.max(2, Math.round(ww / .8)), ty = wy1 - .38;
    // a deeper sill outside, the outer frame, and the sashes: n sliding panes under a row of fixed lights
    box(.16, .05, ww + .16, sillM, B.out(.06), wy0 - .03, wm);
    for (const y of [wy0 + .03, wy1 - .03]) box(.07, .06, ww + .1, frameM, B.out(.02), y, wm, scene, false);
    for (const z of [w0, w1]) box(.07, wy1 - wy0, .07, frameM, B.out(.02), (wy0 + wy1) / 2, z, scene, false);
    box(.05, .045, ww, frameM, B.out(-.02), ty, wm, scene, false);                      // transom
    for (let i = 1; i < n; i++) box(.05, wy1 - wy0, .045, frameM, B.out(-.02), (wy0 + wy1) / 2, w0 + ww * i / n, scene, false);
  }
  // a photo poster taped inside the glass of the window past the ticket machine, at the end away from the door
  const wb = RAMEN.win[1], pos = [
    [ramenPosterTex('餃子', '380円', null, '#3A2A20'), wb[1] - .5, hint.gyoza],
  ];
  for (const [t, z, info] of pos) sign({ tex: t, w: .44, h: .6, frame: false, day: .35, night: .7 }, fx + s * .08, wy0 + .42, z, ry, info).traverse(o => o.userData.noCollide = true);
  // a wooden 営業中 plaque hanging on a cord by the door
  const pz = dz - DW - .2;
  const pt = canvasTex(96, 224, (g, w, h) => {
    g.fillStyle = '#B8322B'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F4E3C3'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#FFF'; g.font = '900 54px "Zen Maru Gothic"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [...'営業中'].forEach((c, i) => g.fillText(c, w / 2, 48 + i * 64));
  });
  sign({ tex: pt, w: .22, h: .52, frameColor: '#3A2618', day: .35, night: .8 }, B.out(.06), 1.55, pz, ry, hint.eigyochu).traverse(o => o.userData.noCollide = true);
  for (const dzc of [-.08, .08]) { const c = box(.005, .2, .005, std('#E8DCC0'), B.out(.06), 1.88, pz + dzc, scene, false); c.rotation.x = dzc * 2.5; c.userData.noCollide = true; }
}
