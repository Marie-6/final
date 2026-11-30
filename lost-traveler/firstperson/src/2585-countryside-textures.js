// ---------------------------------------------------------------- the countryside west of town: textures (built in 2586)
let _ctryTex;
function ctryTex() {
  if (_ctryTex) return _ctryTex;
  const T = {}, tx = canvasText;
  const spk = (g, w, h, n, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1 + rand() * 2); } };
  // grass
  T.grass = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#7FA65A'; g.fillRect(0, 0, w, h); spk(g, w, h, 900, ['#6E9A4C', '#93B86A', '#86AD5E', '#A3C47A']); }, [1, 1]);
  T.grass.wrapS = T.grass.wrapT = THREE.RepeatWrapping;
  // a flooded paddy with rows of young rice, the sky reflected in the water between them
  T.paddy = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8FB7CF'); gr.addColorStop(1, '#7AA0B4'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    spk(g, w, h, 300, ['rgba(255,255,255,.25)', 'rgba(90,110,90,.25)']);
    for (let y = 6; y < h; y += 12) for (let x = 4; x < w; x += 9) { g.fillStyle = rand() < .5 ? '#5E9A3E' : '#73AE4C'; g.fillRect(x + range(-1, 1), y + range(-1, 1), 3, 6); }
  }, [1, 1]);
  // 瓦 roof tiles: dark grey-blue rows with a light edge on each course
  T.kawara = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#4A5260'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 6, 0, 2, h); }
    for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y, w, 2); }
  }, [3, 2]);
  // old house wall: dark wooden boards below, white plaster above, a wooden lattice window
  T.machiya = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#EFE9DC'; g.fillRect(0, 0, w, h * .45);
    g.fillStyle = '#5A3F2C'; g.fillRect(0, h * .45, w, h * .55);
    for (let x = 0; x < w; x += 10) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, h * .45, 2, h * .55); }
    g.fillStyle = '#3E2A1C'; g.fillRect(0, h * .43, w, 5);
    g.fillStyle = '#3E2A1C'; g.fillRect(w * .3, h * .55, w * .3, h * .3); g.fillStyle = '#C9B896'; for (let x = w * .3 + 4; x < w * .6; x += 7) g.fillRect(x, h * .57, 3, h * .26);
    g.fillStyle = '#E3DCCB'; g.fillRect(w * .66, 10, w * .22, h * .25); g.strokeStyle = '#5A3F2C'; g.lineWidth = 3; g.strokeRect(w * .66, 10, w * .22, h * .25);
  }, [1, 1]);
  // farmhouse wall: white plaster over a dark wooden skirt
  T.farm = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#F1ECE0'; g.fillRect(0, 0, w, h); g.fillStyle = '#4E3828'; g.fillRect(0, h * .7, w, h * .3);
    for (let x = 0; x < w; x += 64) { g.fillStyle = '#4E3828'; g.fillRect(x, 0, 6, h); }
    g.fillStyle = '#4E3828'; g.fillRect(0, 0, w, 6);
    g.fillStyle = '#D9D2C2'; g.fillRect(90, 24, 70, 44); g.fillStyle = '#4E3828'; for (let x = 92; x < 160; x += 9) g.fillRect(x, 24, 2, 44);
  }, [1, 1]);
  // Mount Fuji, far away: hazy blue with a snow cap that runs down in streaks
  T.fuji = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6F8DB8'); gr.addColorStop(.6, '#86A2C8'); gr.addColorStop(1, '#C8D8EA'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#F6F8FC';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0);
    for (let x = w; x >= 0; x -= 8) g.lineTo(x, h * (.26 + .05 * Math.sin(x * .09) + .06 * rand() + (Math.floor(x / 24) % 3 === 0 ? .1 * rand() : 0)));
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(200,215,235,.6)'; for (let x = 0; x < w; x += 16) g.fillRect(x + rand() * 6, h * .1, 3, h * (.1 + rand() * .2));
  }, [1, 1]);
  // tunnel portal: concrete face, a dark arch, the tunnel's name plate
  T.portal = canvasTex(256, 192, (g, w, h) => {
    g.fillStyle = '#BFC0BA'; g.fillRect(0, 0, w, h); spk(g, w, h, 600, ['rgba(0,0,0,.08)', 'rgba(255,255,255,.12)']);
    for (let y = 0; y < h; y += 24) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, w, 2); }
    g.fillStyle = '#9C9D97'; g.beginPath(); g.moveTo(40, h); g.lineTo(40, 92); g.arc(w / 2, 92, 88, Math.PI, 0); g.lineTo(216, h); g.fill();
    g.fillStyle = '#0E0F11'; g.beginPath(); g.moveTo(52, h); g.lineTo(52, 96); g.arc(w / 2, 96, 76, Math.PI, 0); g.lineTo(204, h); g.fill();
    g.fillStyle = '#2B2D33'; g.fillRect(84, 6, 88, 22); tx(g, '岬トンネル', w / 2, 17, 15, '#FFFFFF', 900, 'center', 80);
  }, [1, 1]);
  // a vending machine's front: rows of drinks behind glass, prices, buttons
  T.vend = canvasTex(86, 100, (g, w, h) => {
    g.fillStyle = '#F4F7FA'; g.fillRect(0, 0, w, h);
    const cols = ['#2F6FB8', '#D6402F', '#3C9D5D', '#F2C230', '#8A5A3A', '#F08C2E', '#1D2B4A', '#E8E8E4'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const x = 4 + c * 13.5, y = 6 + r * 30; g.fillStyle = pick(cols); g.beginPath(); g.roundRect(x, y, 10, 20, 3); g.fill();
      g.fillStyle = '#1D2B4A'; g.fillRect(x, y + 22, 10, 4); g.fillStyle = '#3ECF6A'; g.fillRect(x + 3, y + 27, 4, 2);
    }
  }, [1, 1]);
  // ripe rice, gold
  T.ripe = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#C9A548'; g.fillRect(0, 0, w, h); spk(g, w, h, 1200, ['#D8B456', '#B8923C', '#E2C46A', '#A8853A']); }, [1, 1]);
  // a plain sign board (shrine plaque, bus stop, road sign)
  T.board = (lines, bg, fg, w = 128, h = 64) => canvasTex(w, h, (g, cw, ch) => {
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
    lines.forEach(([t, size, y], i) => tx(g, t, cw / 2, y ?? ch * (i + 1) / (lines.length + 1), size, fg, 900, 'center', cw - 10));
  });
  return (_ctryTex = T);
}
