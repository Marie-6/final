// ---------------------------------------------------------------- さくら荘 textures (2591-build-sakurasou.js)
// Made inside buildSakurasou (which runs isolated), never at load time, so the street's random numbers stay the same.
function sakurasouTextures(len) {
  // the pink board panels along the second-floor corridor, like the reference アパート
  const rail = canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = '#E8A7AE'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(120,50,60,.22)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 2, 0, 3, h); }
    g.fillStyle = 'rgba(90,40,40,.25)'; g.fillRect(0, h - 5, w, 5);
  }, [len / 4, 1]);
  // concrete for the yard
  const yard = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#CFCAC0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(80,70,60,.25)'; g.lineWidth = 2;
    for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, [1.5, len / 2]);
  // a small name plate for the manager's door: 管理人 佐藤
  const plate = canvasTex(256, 96, (g, w, h) => {
    g.fillStyle = '#FFF8EE'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8A6A45'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    canvasText(g, '101  管理人 佐藤', w / 2, h / 2 + 2, 34, '#3A2A22', 900, 'center', w - 24);
  });
  return { rail, yard, plate };
}
// a room number plate (102 … 204); 101 is the manager's plate above
function sakurasouNumber(no) {
  return canvasTex(200, 96, (g, w, h) => {
    g.fillStyle = '#FFF8EE'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8A6A45'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    canvasText(g, String(no), w / 2, h / 2 + 2, 50, '#3A2A22', 900, 'center', w - 24);
  });
}
