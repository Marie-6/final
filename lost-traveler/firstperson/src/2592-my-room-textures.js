// ---------------------------------------------------------------- room 201 textures (2593 shell, 2594 LDK, 2595 bedroom & bathroom)
// Made inside buildMyRoom (which runs isolated), never at load time, so rand() here doesn't move the street.
// Same hand-painted look as the café and school: wood grain, staggered planks, soft fabric, painted panels.
function myRoomTextures() {
  const T = {};
  const wrap = t => (t.wrapS = t.wrapT = THREE.RepeatWrapping, t);
  // wood grain in any color: planks across or along, wavy grain lines, the odd knot
  const grain = (base, w = 256, h = 256, planks = 4, horiz = true) => wrap(canvasTex(w, h, (g, W, Hh) => {
    const size = (horiz ? Hh : W) / planks;
    for (let i = 0; i < planks; i++) {
      g.fillStyle = shade(base, .9 + rand() * .18); horiz ? g.fillRect(0, i * size, W, size) : g.fillRect(i * size, 0, size, Hh);
      for (let k = 0; k < 12; k++) {
        g.strokeStyle = `rgba(${rand() < .55 ? '60,30,10' : '255,240,220'},${.05 + rand() * .06})`; g.lineWidth = .8 + rand();
        g.beginPath(); const o = i * size + rand() * size;
        if (horiz) { g.moveTo(0, o); for (let x = 0; x <= W; x += 12) g.lineTo(x, o + Math.sin(x * .025 + k) * 2.2); }
        else { g.moveTo(o, 0); for (let y = 0; y <= Hh; y += 12) g.lineTo(o + Math.sin(y * .025 + k) * 2.2, y); }
        g.stroke();
      }
      if (rand() < .25) { g.fillStyle = 'rgba(70,35,15,.22)'; g.beginPath(); horiz ? g.ellipse(rand() * W, i * size + size / 2, 6, 2.5, 0, 0, 7) : g.ellipse(i * size + size / 2, rand() * Hh, 2.5, 6, 0, 0, 7); g.fill(); }
      if (planks > 1) { g.fillStyle = 'rgba(40,20,8,.25)'; horiz ? g.fillRect(0, i * size, W, 1) : g.fillRect(i * size, 0, 1, Hh); }
    }
  }));
  T.oak = grain('#D2A673', 256, 256, 1, false);       // light oak furniture
  T.oakH = grain('#D2A673', 256, 256, 1, true);
  T.walnut = grain('#7A5034', 256, 256, 1, false);
  T.frame = grain('#A87A4E', 128, 128, 1, true);     // door frames, skirting, trim
  // the floor: warm oak boards, staggered, with grain and soft seams
  T.floor = wrap(canvasTex(512, 512, (g, W, Hh) => {
    const ph = 46;
    for (let r = 0; r * ph < Hh; r++) for (let x = -((r * 151) % 340); x < W; x += 340) {
      g.fillStyle = shade('#C89462', .88 + rand() * .2); g.fillRect(x, r * ph, 338, ph - 1.5);
      for (let k = 0; k < 7; k++) {
        g.strokeStyle = `rgba(90,45,15,${.05 + rand() * .06})`; g.lineWidth = 1; g.beginPath();
        const o = r * ph + 4 + rand() * (ph - 8); g.moveTo(x, o); for (let xx = x; xx <= x + 338; xx += 14) g.lineTo(xx, o + Math.sin(xx * .02 + k) * 1.8); g.stroke();
      }
      g.fillStyle = 'rgba(255,240,220,.08)'; g.fillRect(x, r * ph, 338, 3);
      g.fillStyle = 'rgba(60,30,10,.45)'; g.fillRect(x + 336, r * ph, 2, ph);
    }
  }));
  // wallpaper: warm cream with a fine woven texture
  T.paper = wrap(canvasTex(256, 256, (g, W, Hh) => {
    g.fillStyle = '#F4EADB'; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 2200; i++) { g.fillStyle = rand() < .5 ? 'rgba(150,120,90,.05)' : 'rgba(255,255,255,.12)'; g.fillRect(rand() * W, rand() * Hh, 1 + rand() * 2, 1); }
    g.fillStyle = 'rgba(160,130,100,.035)'; for (let x = 0; x < W; x += 3) g.fillRect(x, 0, 1, Hh);
  }));
  // tiles with grout: stone for the 玄関, small white glossy for the bathroom, blue-gray for its floor, subway for the backsplash
  const tiles = (cols, rows, base, grout, vary, w = 256, h = 256) => wrap(canvasTex(w, h, (g, W, Hh) => {
    g.fillStyle = grout; g.fillRect(0, 0, W, Hh);
    const tw = W / cols, th = Hh / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const off = base.brick && r % 2 ? tw / 2 : 0;
      for (const ox of off ? [-tw + off, off] : [0]) {
        const x = c * tw + ox + 1.5, y = r * th + 1.5;
        g.fillStyle = shade(base.c, 1 - vary / 2 + rand() * vary); g.fillRect(x, y, tw - 3, th - 3);
        const gr = g.createLinearGradient(x, y, x, y + th); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.4, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, tw - 3, th - 3);
        if (base.speckle) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rand() < .5 ? '0,0,0' : '255,255,255'},.12)`; g.fillRect(x + rand() * (tw - 4), y + rand() * (th - 4), 1.5, 1.5); }
      }
    }
  }));
  T.stone = tiles(2, 2, { c: '#8D8984', speckle: true }, '#5E5A55', .12);
  T.bathTile = tiles(8, 8, { c: '#F6F8F9' }, '#DCE3E7', .03);
  T.bathFloor = tiles(8, 8, { c: '#B9C6CE', speckle: true }, '#8A979F', .1);
  T.subway = tiles(4, 8, { c: '#F3EBDD', brick: true }, '#CDBFA9', .05);
  // fabric: a soft weave
  const fabric = (c, w = 128) => wrap(canvasTex(w, w, (g, W, Hh) => {
    g.fillStyle = c; g.fillRect(0, 0, W, Hh);
    for (let y = 0; y < Hh; y += 2) { g.fillStyle = `rgba(0,0,0,${.03 + rand() * .03})`; g.fillRect(0, y, W, 1); }
    for (let x = 0; x < W; x += 2) { g.fillStyle = `rgba(255,255,255,${.02 + rand() * .03})`; g.fillRect(x, 0, 1, Hh); }
  }));
  T.sofa = fabric('#6E8CB3'); T.cushion = fabric('#8FA3BF'); T.seat = fabric('#9AA6B8'); T.chairFab = fabric('#33435E'); T.towel = fabric('#F2C8C8'); T.towel2 = fabric('#BFD9E8');
  T.pillowY = fabric('#F0C66A'); T.pillowP = fabric('#E8A7AE');
  // the duvet: quilted squares, soft shadows
  T.duvet = wrap(canvasTex(256, 256, (g, W, Hh) => {
    g.fillStyle = '#4F86B4'; g.fillRect(0, 0, W, Hh);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const gr = g.createRadialGradient(x * 64 + 32, y * 64 + 28, 4, x * 64 + 32, y * 64 + 32, 46);
      gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(0,20,50,.18)'); g.fillStyle = gr; g.fillRect(x * 64, y * 64, 64, 64);
    }
    g.strokeStyle = 'rgba(230,240,250,.35)'; g.setLineDash([3, 3]); g.lineWidth = 1;
    for (let p = 0; p <= W; p += 64) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, Hh); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); }
  }));
  T.sheet = fabric('#F7F6F2');
  // painted cabinet door: a frame and a raised panel
  const panelDoor = (base, w = 128, h = 192, inset = 14) => canvasTex(w, h, (g, W, Hh) => {
    g.drawImage(grain(base, W, Hh, 1, false).image, 0, 0);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(inset, inset, W - inset * 2, Hh - inset * 2);
    g.fillStyle = shade(base, 1.06); g.fillRect(inset + 3, inset + 3, W - inset * 2 - 6, Hh - inset * 2 - 6);
    g.fillStyle = 'rgba(255,245,230,.25)'; g.fillRect(inset + 3, inset + 3, W - inset * 2 - 6, 2);
    g.strokeStyle = 'rgba(60,35,15,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, Hh - 2);
  });
  T.cabDoor = panelDoor('#E0B888'); T.cabWide = panelDoor('#E0B888', 192, 96, 10); T.closet = panelDoor('#D9AE7E', 128, 320, 12);
  T.whiteDoor = panelDoor('#F1ECE2', 128, 256, 16);
  // book spines: colors, bands, a title line
  T.books = wrap(canvasTex(512, 96, (g, W, Hh) => {
    const cols = ['#B23A3A', '#2F5D8A', '#E3B23C', '#3E7D5A', '#6B4A8A', '#E9E2D0', '#22313F', '#C8643B', '#7FA8C9', '#8A5A3A'];
    for (let x = 0; x < W;) {
      const bw = 9 + Math.floor(rand() * 14), bh = Hh - 4 - Math.floor(rand() * 22), c = pick(cols);
      g.fillStyle = c; g.fillRect(x, Hh - bh, bw - 1, bh);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, Hh - bh, 2, bh);
      g.fillStyle = 'rgba(255,230,160,.6)'; g.fillRect(x + 2, Hh - bh + 6, bw - 5, 2); g.fillRect(x + 2, Hh - 10, bw - 5, 2);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + bw / 2 - 1, Hh - bh + 14, 2, bh * .4);
      x += bw;
    }
  }));
  // rugs: a checked one for the living corner, a lavender one under the bed
  T.rug = canvasTex(256, 192, (g, W, Hh) => {
    g.fillStyle = '#E9D3A6'; g.fillRect(0, 0, W, Hh);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#F7EBD3' : '#EDB45E'; g.fillRect(12 + x * 29, 12 + y * 28, 29, 28); }
    g.strokeStyle = '#C98E3E'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, Hh - 12);
    for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(0,0,0,.04)'; g.fillRect(rand() * W, rand() * Hh, 1, 2); }
  });
  T.bedRug = canvasTex(256, 192, (g, W, Hh) => {
    g.fillStyle = '#8F82A8'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#B5AACB'; g.fillRect(14, 14, W - 28, Hh - 28);
    for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(rand() * W, rand() * Hh, 1, 2); }
  });
  // curtains (the pleats are in the geometry; this adds weave and a soft hem)
  const cloth = c => canvasTex(64, 256, (g, W, Hh) => {
    g.fillStyle = c; g.fillRect(0, 0, W, Hh);
    for (let y = 0; y < Hh; y += 2) { g.fillStyle = `rgba(0,0,0,${.02 + rand() * .03})`; g.fillRect(0, y, W, 1); }
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, Hh - 10, W, 3);
  });
  T.blueCurtain = cloth('#5A93C8'); T.yellowCurtain = cloth('#EFCB7E'); T.lace = cloth('#FBFAF6');
  // the view out of the back windows: sky, clouds, roofs and trees
  T.view = canvasTex(512, 320, (g, W, Hh) => {
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#7FB6E6'); gr.addColorStop(.7, '#D3EAF7'); gr.addColorStop(1, '#EAF4F8');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 6; i++) { const cx = rand() * W, cy = 30 + rand() * 90; g.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(cx + k * 16 - 32, cy + Math.sin(k) * 6, 14 + rand() * 12, 0, 7); g.fill(); } }
    for (let x = -20; x < W; x += 60 + rand() * 60) {
      const h = 90 + rand() * 120, ww = 50 + rand() * 70; g.fillStyle = pick(['#C9C3B8', '#B7C2CC', '#D8CFC2', '#A9B3BD']); g.fillRect(x, Hh - h, ww, h);
      g.fillStyle = 'rgba(80,100,120,.35)'; for (let y = Hh - h + 12; y < Hh - 20; y += 22) for (let wx = x + 8; wx < x + ww - 10; wx += 16) g.fillRect(wx, y, 9, 12);
      g.fillStyle = shade('#8A6A5A', .9 + rand() * .2); g.beginPath(); g.moveTo(x - 6, Hh - h); g.lineTo(x + ww / 2, Hh - h - 22); g.lineTo(x + ww + 6, Hh - h); g.fill();
    }
    g.fillStyle = '#5F8F52'; for (let x = 0; x < W; x += 30) { g.beginPath(); g.arc(x + rand() * 20, Hh - 8, 18 + rand() * 18, 0, 7); g.fill(); }
  });
  // small things: a calendar, a clock face, the TV's weather, the air conditioner's front, framed pictures, fridge notes
  T.calendar = canvasTex(128, 176, (g, W, Hh) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#9CC6E0'; g.fillRect(6, 6, W - 12, 60); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(40, 40, 14, 0, 7); g.fill(); g.fillStyle = '#7DB83A'; g.fillRect(6, 52, W - 12, 14);
    canvasText(g, '12', W / 2, 82, 20, '#C8372F');
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) canvasText(g, String(r * 7 + c + 1).slice(0, 2), 12 + c * 17, 104 + r * 15, 9, c === 0 ? '#C8372F' : '#3A3A3A', 700);
  });
  T.clock = canvasTex(128, 128, (g) => {
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    g.strokeStyle = '#2B2B2B'; g.lineWidth = 7; g.stroke();
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, L = i % 5 ? 3 : 8; g.strokeStyle = '#3A3A3A'; g.lineWidth = i % 5 ? 1 : 3; g.beginPath(); g.moveTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); g.lineTo(64 + Math.cos(a) * (52 - L), 64 + Math.sin(a) * (52 - L)); g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = '#2B2B2B'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(42, 50); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(64, 64); g.lineTo(90, 44); g.stroke(); g.strokeStyle = '#C8372F'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 104); g.stroke();
  });
  T.tvOn = canvasTex(256, 144, (g, W, Hh) => {
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#2C6FB8'); gr.addColorStop(1, '#5FB0E8');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#7DB83A'; g.beginPath(); g.moveTo(150, 20); g.quadraticCurveTo(190, 60, 160, 112); g.quadraticCurveTo(120, 122, 110, 96); g.quadraticCurveTo(140, 70, 150, 20); g.fill();
    g.fillStyle = '#FFC93C'; g.beginPath(); g.arc(150, 58, 12, 0, 7); g.fill();
    g.fillStyle = '#FFFFFF'; g.fillRect(14, 14, 70, 22); canvasText(g, 'てんき', 49, 26, 14, '#2C6FB8');
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, Hh - 30, W, 30);
    canvasText(g, 'あしたの 天気  はれ  12℃', W / 2, Hh - 15, 16, '#FFFFFF');
  });
  T.ac = canvasTex(256, 80, (g, W, Hh) => {
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#FBFBF9'); gr.addColorStop(1, '#E3E3DE'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(8, Hh - 18, W - 16, 10);
    for (let x = 12; x < W - 12; x += 6) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, Hh - 17, 2, 8); }
    g.fillStyle = '#7A8590'; g.fillRect(W - 40, 14, 22, 4); g.fillStyle = '#4FD86A'; g.fillRect(W - 50, 15, 3, 3);
  });
  T.art = [['#9CC6E0', '#7DB83A', '#F0C66A'], ['#F4C9C9', '#E8A7AE', '#7A5034'], ['#BFD9E8', '#2F5D8A', '#FFFFFF']].map(([sky, land, sun]) => canvasTex(96, 120, (g, W, Hh) => {
    g.fillStyle = sky; g.fillRect(0, 0, W, Hh); g.fillStyle = sun; g.beginPath(); g.arc(W * .7, Hh * .3, 12, 0, 7); g.fill();
    g.fillStyle = land; g.beginPath(); g.moveTo(0, Hh * .7); g.quadraticCurveTo(W * .4, Hh * .45, W, Hh * .65); g.lineTo(W, Hh); g.lineTo(0, Hh); g.fill();
  }));
  T.fridgeFront = canvasTex(128, 256, (g, W, Hh) => {
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#E9ECEF'); gr.addColorStop(.5, '#F6F8FA'); gr.addColorStop(1, '#DDE1E5'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#FFFFFF'; g.fillRect(14, 30, 40, 52); g.fillStyle = '#3A3A3A'; for (let i = 0; i < 5; i++) g.fillRect(18, 38 + i * 8, 30 - (i % 2) * 8, 2);
    g.fillStyle = '#F4D35E'; g.fillRect(62, 46, 36, 30); g.fillStyle = '#D8433F'; g.beginPath(); g.arc(34, 30, 5, 0, 7); g.fill(); g.fillStyle = '#2F6FB8'; g.beginPath(); g.arc(80, 46, 5, 0, 7); g.fill();
    g.fillStyle = '#9CC6E0'; g.fillRect(24, 100, 30, 40);
  });
  T.mirror = canvasTex(64, 64, (g, W, Hh) => { const gr = g.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#EAF3F8'); gr.addColorStop(.5, '#BFD2DD'); gr.addColorStop(1, '#E3EEF4'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); });
  // the 洗面所 and トイレ floor: cushion-floor vinyl, pale marble-ish squares
  T.vinyl = wrap(canvasTex(256, 256, (g, W, Hh) => {
    g.fillStyle = '#EDE6D8'; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(150,130,105,${.05 + rand() * .06})`; g.lineWidth = .6 + rand(); g.beginPath(); let x = rand() * W, y = rand() * Hh; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rand() - .4) * 40; y += (rand() - .5) * 30; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(120,100,80,.14)'; for (let p = 0; p < W; p += 64) { g.fillRect(p, 0, 1, Hh); g.fillRect(0, p, W, 1); }
  }));
  // the 浴室 walls: a unit-bath panel, warm white with a faint stone print and panel seams
  T.ubPanel = wrap(canvasTex(256, 256, (g, W, Hh) => {
    g.fillStyle = '#F1ECE3'; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${rand() < .5 ? '170,150,125' : '255,255,255'},${.05 + rand() * .07})`; g.fillRect(rand() * W, rand() * Hh, 1 + rand() * 2.5, 1 + rand() * 1.5); }
    g.fillStyle = 'rgba(120,105,85,.3)'; g.fillRect(0, 0, 2, Hh); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(2, 0, 1, Hh);
  }));
  // soft corner shadow: dark at the bottom edge, gone by the top (laid along where walls meet floors and ceilings)
  T.ao = canvasTex(8, 64, (g, W, Hh) => { const gr = g.createLinearGradient(0, Hh, 0, 0); gr.addColorStop(0, 'rgba(40,25,10,.38)'); gr.addColorStop(.35, 'rgba(40,25,10,.12)'); gr.addColorStop(1, 'rgba(40,25,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); });
  // sunlight through a window lying on the floor: two bright panes, the frame and sashes as shadow, soft edges
  T.sunPatch = canvasTex(256, 256, (g, W, Hh) => {
    g.filter = 'blur(6px)'; g.fillStyle = '#FFFFFF';
    for (const [x0, x1] of [[20, 124], [132, 236]]) for (const [y0, y1] of [[24, 124], [132, 232]]) g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.filter = 'none';
  });
  // a light shaft: a soft vertical fade, brightest in the middle
  T.shaft = canvasTex(64, 128, (g, W, Hh) => {
    const gx = g.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gx; g.fillRect(0, 0, W, Hh);
    g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, Hh); gy.addColorStop(0, 'rgba(0,0,0,.9)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, W, Hh);
  });
  // a cork board with pinned notes, a photo and a timetable
  T.cork = canvasTex(256, 176, (g, W, Hh) => {
    g.fillStyle = '#C49A6C'; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rand() < .5 ? '90,55,25' : '240,210,170'},.25)`; g.fillRect(rand() * W, rand() * Hh, 1.5, 1.5); }
    g.strokeStyle = '#7A5034'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, Hh - 10);
    const note = (x, y, w, h, c, r) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(3, 3, w, h); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(60,60,60,.55)'; for (let k = 10; k < h - 6; k += 9) g.fillRect(6, k, w - 12 - (k % 3) * 6, 2); g.fillStyle = '#D8433F'; g.beginPath(); g.arc(w / 2, 5, 4, 0, 7); g.fill(); g.restore(); };
    note(22, 24, 58, 52, '#FFF3A6', -.08); note(96, 20, 70, 86, '#FFFFFF', .05); note(180, 30, 50, 50, '#BFE3C3', .1); note(30, 92, 64, 60, '#F9C9D4', .06); note(150, 98, 76, 54, '#CFE5F7', -.05);
    g.fillStyle = '#7FB6E6'; g.fillRect(104, 36, 54, 34); g.fillStyle = '#5F8F52'; g.fillRect(104, 56, 54, 14);
  });
  // a little poster: みなと町 summer festival
  T.poster = canvasTex(128, 180, (g, W, Hh) => {
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#1D2B4A'); gr.addColorStop(1, '#3B5A8A'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    for (const [x, y, r, c] of [[40, 50, 26, '#FFC93C'], [86, 40, 20, '#F4A9BE'], [70, 80, 16, '#7DB83A']]) { g.strokeStyle = c; g.lineWidth = 2; for (let a = 0; a < 16; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a * .39) * r, y + Math.sin(a * .39) * r); g.stroke(); } }
    canvasText(g, 'みなと', W / 2, 122, 24, '#FFFFFF'); canvasText(g, 'なつまつり', W / 2, 148, 16, '#FFC93C');
  });
  return T;
}
