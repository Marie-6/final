// ---------------------------------------------------------------- the ひらがな chart reads itself aloud
// The chart on the classroom wall (150-build-the-school.js, texture in 140-school-textures.js). Press E by it and
// the narrator's voice (Jason, or Hina if picked in 設定) reads it row by row, あ、い、う、え、お … ん, right to left like the chart, while a yellow
// highlight moves down the column being read, one kana at a time. Press E again to stop.
// No voice available (offline, line not saved): the highlight still walks the chart at a slow reading pace.
VERBS.kikuChart = { r: [['聞', 'き'], ['く', '']], ro: 'kiku', en: 'Listen to the chart', zh: '听五十音' };
VERBS.tomeru = VERBS.tomeru || { r: [['止', 'と'], ['める', '']], ro: 'tomeru', en: 'Stop', zh: '停止' };
const KANA_ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や　ゆ　よ', 'らりるれろ', 'わ　　　を', 'ん　　　　'];
const kanaRowSay = col => [...col].filter(c => c !== '　').join('、') + '。';   // "あ、い、う、え、お。": one clear sound each
const KANA_CHART = { on: false, run: 0, hl: null };
{
  // the chart's face: centre (x, y, z), 1.6 × 1.05 m, facing +x; the texture is 640 × 420 (columns from the right)
  const cx = SCH.part + .1 + .006, cy = SCH.FL + 1.65, cz = 21.75, W = 640, H = 420, cw = (W - 20) / 11, rh = (H - 76) / 5;
  const toZ = u => cz + .8 - u / W * 1.6, toY = v => cy + .525 - v / H * 1.05;
  const hl = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#FFD84A', transparent: true, opacity: .45, depthWrite: false }), cx, cy, cz, scene, false);
  hl.rotation.y = Math.PI / 2; hl.visible = false; hl.userData.noCollide = true; dynamic.add(hl);
  KANA_CHART.hl = hl;
  // light up one cell (column c from the right, row r from the top)
  const cell = (c, r) => {
    const x = W - 10 - (c + 1) * cw, y = 66 + r * rh;
    hl.scale.set(cw / W * 1.6, rh / H * 1.05, 1);
    hl.position.set(cx, toY(y + rh / 2), toZ(x + cw / 2)); hl.visible = true;
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function readChart() {
    const run = ++KANA_CHART.run; KANA_CHART.on = true;
    for (let c = 0; c < KANA_ROWS.length && run === KANA_CHART.run; c++) {
      const rows = [...KANA_ROWS[c]].map((ch, r) => [ch, r]).filter(([ch]) => ch !== '　');
      let dur = null, t0 = 0;
      await new Promise(res => { speak(kanaRowSay(KANA_ROWS[c]), 'narr', undefined, ms => { dur = ms; t0 = performance.now(); res(); }); setTimeout(res, 2500); });
      if (!t0) t0 = performance.now();
      const len = dur || rows.length * 650;
      // sweep the highlight over the row's kana in step with the voice
      while (run === KANA_CHART.run) {
        const k = Math.min(rows.length - 1, Math.floor((performance.now() - t0) / len * rows.length));
        cell(c, rows[k][1]);
        if (performance.now() - t0 > len && !voiceSpeaking()) break;
        await wait(40);
      }
      await wait(350);   // a breath between rows
    }
    if (run === KANA_CHART.run) { KANA_CHART.on = false; hl.visible = false; }
  }
  const stop = () => { KANA_CHART.run++; KANA_CHART.on = false; hl.visible = false; stopVoice(); };
  addAction(cx + .6, cz, 1.6, () => KANA_CHART.on ? 'tomeru' : 'kikuChart', () => KANA_CHART.on ? stop() : readChart(), () => !talking && !seated, SCH.FL);
  // walk away and it stops
  people3dStage.push(() => { if (KANA_CHART.on && Math.hypot(player.pos.x - cx, player.pos.z - cz) > 4.5) stop(); });
}
