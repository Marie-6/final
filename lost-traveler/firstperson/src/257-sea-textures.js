// ---------------------------------------------------------------- the sea: textures (built in 258-build-sea.js)
// Water: a clear anime blue with short light wave crests and darker troughs, tileable. Sparkle: tiny sun glints on a
// transparent layer that drifts the other way over the water.
let _seaTex;
function seaTex() {
  if (_seaTex) return _seaTex;
  const T = {};
  // draw a shape at (x, y) and its wrapped copies, so the tile repeats without seams
  const wrapped = (w, h, x, y, fn) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(x + dx, y + dy); };
  T.water = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2A88C9'); gr.addColorStop(.5, '#2580C2'); gr.addColorStop(1, '#2A88C9');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const x = rand() * w, y = rand() * h, l = 8 + rand() * 34, th = 1.2 + rand() * 2.2, dark = rand() < .45;
      g.fillStyle = dark ? `rgba(12,70,130,${.18 + rand() * .2})` : `rgba(180,228,252,${.2 + rand() * .35})`;
      wrapped(w, h, x, y, (px, py) => { g.beginPath(); g.ellipse(px, py, l / 2, th / 2, 0, 0, 7); g.fill(); });
    }
  }, [1, 1]);
  T.water.wrapS = T.water.wrapT = THREE.RepeatWrapping;
  T.spark = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rand() * w, y = rand() * h, r = .8 + rand() * 1.8;
      wrapped(w, h, x, y, (px, py) => {
        g.fillStyle = 'rgba(255,255,245,.95)'; g.beginPath(); g.ellipse(px, py, r * 2.4, r * .7, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,245,.5)'; g.fillRect(px - .5, py - r * 1.6, 1, r * 3.2);
      });
    }
  }, [1, 1]);
  T.spark.wrapS = T.spark.wrapT = THREE.RepeatWrapping;
  // a boat's name on its bow
  T.boatName = name => canvasTex(128, 32, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); canvasText(g, name, w / 2, h / 2 + 1, 20, '#1D2B4A', 900, 'center', w - 8); });
  return (_seaTex = T);
}
