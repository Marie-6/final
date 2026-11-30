// ---------------------------------------------------------------- the ground-level railway line through the 踏切 (z = -132): textures
// Used by 256-build-railway-line.js. cityGroundMat() is also the ground under the whole city (180-road.js).
let _railMats = null;
function railLineMats() {
  if (_railMats) return _railMats;
  // ballast: grey-brown crushed stone, a little rust near the middle where the rails are
  const ballast = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#8C877E'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = 95 + rand() * 90 | 0, r = 1 + rand() * 2.6;
      g.fillStyle = `rgb(${v + 8},${v + 4},${v - 4})`; g.beginPath(); g.arc(rand() * w, rand() * h, r, 0, 7); g.fill();
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(30,25,20,.35)'; g.fillRect(rand() * w, rand() * h, 1.5, 1.5); }
    const rust = g.createLinearGradient(0, 0, 0, h);
    rust.addColorStop(0, 'rgba(90,60,40,0)'); rust.addColorStop(.5, 'rgba(110,70,40,.22)'); rust.addColorStop(1, 'rgba(90,60,40,0)');
    g.fillStyle = rust; g.fillRect(0, 0, w, h);
  }, [1, 1]);
  // green chain-link fence: a diamond mesh on a transparent canvas (1 m per tile)
  const fence = canvasTex(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#3F7A55'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.moveTo(w / 2, 0); g.lineTo(w, h / 2); g.lineTo(w / 2, h); g.lineTo(0, h / 2); g.closePath(); g.stroke();
  }, [1, 1]);
  // weeds along the fence: blades of grass and a few yellow flowers, transparent above them
  const weeds = canvasTex(256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = rand() * w, ht = h * (.25 + rand() * .7), lean = (rand() - .5) * 14;
      g.strokeStyle = pick(['#5E7F3A', '#6E8F45', '#7F9A4E', '#4E6B33', '#8E9A5A']); g.lineWidth = 1 + rand() * 1.4;
      g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + lean * .3, h - ht * .6, x + lean, h - ht); g.stroke();
    }
    for (let i = 0; i < 14; i++) { g.fillStyle = pick(['#E9D34A', '#F2F0E6']); g.beginPath(); g.arc(rand() * w, h * (.2 + rand() * .4), 2.2, 0, 7); g.fill(); }
  }, [1, 1]);
  _railMats = {
    ballast: () => { const t = ballast.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; },
    sleeper: std('#A9A59B', { roughness: .92 }),
    rail: metal('#8E949C'),
    steel: metal('#9EA3A8'),
    wire: std('#2E3136', { roughness: .6 }),
    fence: len => { const t = fence.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len, 1.8);
      return std('#ffffff', { map: t, transparent: true, alphaTest: .35, side: THREE.DoubleSide }); },
    post: metal('#3F7A55'),
    weeds: len => { const t = weeds.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 4, 1);
      return std('#ffffff', { map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: 1 }); },
    curb: std('#B9B6AE', { roughness: .95 }),
  };
  return _railMats;
}
// the ground under the city: concrete and asphalt lots in slightly different greys, joints, stains and a few weedy patches (30 m per tile)
let _cityGround = null;
function cityGroundMat() {
  if (_cityGround) return _cityGround;
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#8E918C'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {   // lots and patches
      const x = rand() * w, y = rand() * h, pw = 40 + rand() * 160, ph = 40 + rand() * 160, v = rand();
      g.fillStyle = v < .5 ? `rgba(70,72,78,${.12 + rand() * .2})` : v < .85 ? `rgba(200,198,190,${.1 + rand() * .15})` : `rgba(95,120,70,${.18 + rand() * .2})`;
      g.fillRect(x, y, pw, ph); g.fillRect(x - w, y, pw, ph); g.fillRect(x, y - h, pw, ph);
    }
    g.strokeStyle = 'rgba(50,50,50,.1)'; g.lineWidth = 1.2;   // concrete joints
    for (let k = 0; k <= w; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
    for (let i = 0; i < 40; i++) { const r = 6 + rand() * 26; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(40,40,40,.18)'); gr.addColorStop(1, 'rgba(40,40,40,0)');
      g.save(); g.translate(rand() * w, rand() * h); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
    speckle(g, w, h, .06, 9000);
  }, [40, 40]);
  return _cityGround = std('#ffffff', { map: t, roughness: .95 });
}
