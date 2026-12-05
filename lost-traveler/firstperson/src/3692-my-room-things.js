// ---------------------------------------------------------------- things you can do in room 201 (2593-build-my-room.js)
// Light switches (one per room), the TV, the kitchen tap and kettle, the washbasin, the toilet, the bath,
// and the bed. The day's last mission (goal step 'diary'): sit on the bedroom desk chair → the にっき opens (3407); its おやすみなさい ends the day.
// Sitting (dining chairs, sofa, desk chair) uses the seats added in 2593.
VERBS.denkiOn = { r: [['電気', 'でんき'], ['を', ''], ['つける', '']], ro: 'denki o tsukeru', en: 'Turn on the light', zh: '开灯' };
VERBS.denkiOff = { r: [['電気', 'でんき'], ['を', ''], ['消', 'け'], ['す', '']], ro: 'denki o kesu', en: 'Turn off the light', zh: '关灯' };
VERBS.tvOn = { r: [['テレビ', ''], ['を', ''], ['つける', '']], ro: 'terebi o tsukeru', en: 'Turn on the TV', zh: '开电视' };
VERBS.tvOff = { r: [['テレビ', ''], ['を', ''], ['消', 'け'], ['す', '']], ro: 'terebi o kesu', en: 'Turn off the TV', zh: '关电视' };
VERBS.wakasu = { r: [['お', ''], ['湯', 'ゆ'], ['を', ''], ['沸', 'わ'], ['かす', '']], ro: 'oyu o wakasu', en: 'Boil some water', zh: '烧开水' };
VERBS.furo = { r: [['お', ''], ['風呂', 'ふろ'], ['に', ''], ['入', 'はい'], ['る', '']], ro: 'ofuro ni hairu', en: 'Take a bath', zh: '泡澡' };
VERBS.neru = { r: [['寝', 'ね'], ['る', '']], ro: 'neru', en: 'Go to sleep', zh: '睡觉' };
const R201 = ROOM201, R201_FL = 2.85 + .15;   // the room's floor (SKS.FY + the step), known before it's built
const r201Say = (jp, en, zh) => toast(`<b>${jp}</b> · ${lang === 'en' ? en : zh}`, 2600);
const r201Act = (x, z, word, act, when) => addAction(x, z, 1.0, word, act, () => !talking && !!R201.FY && (!when || when()), R201_FL);

// lights: a switch by each room's way in
const r201LightSpots = { ldk: [-10.6, -32.75], bath: [-11.4, -30.85], bed: [-15.0, -30.6] };
for (const [room, [x, z]] of Object.entries(r201LightSpots)) r201Act(x, z, () => R201.rooms[room].on ? 'denkiOff' : 'denkiOn', () => { R201.rooms[room].on = !R201.rooms[room].on; sfxClip(); });
// the TV
let r201TV = false;
r201Act(-16.5, -34.85, () => r201TV ? 'tvOff' : 'tvOn', () => { r201TV = !r201TV; sfxClip(); if (r201TV) r201Say('あしたの 天気は はれです。', "Tomorrow's weather: sunny.", '明天的天气：晴。'); });
// the fridge is just furniture now (not something to use)
// the kitchen tap and the kettle
r201Act(-12.0, -34.95, () => 'arau', () => r201Wash(R201.things.tap));   // 36925: the reactions
r201Act(-13.4, -34.95, () => 'wakasu', () => r201Kettle(), () => !holding);
// the bathroom
r201Act(-12.45, -30.78, () => 'arau', () => r201Wash(R201.things.basinTap));
r201Act(-12.85, -28.45, () => 'nagasu', () => r201Flush());
r201Act(-11.5, -28.3, () => 'furo', () => r201Bath());
// the bed: at bedtime it opens the diary
r201Act(-16.6, -28.35, () => 'neru', () => {
  if (goalStep === goalAt('diary')) { r201Say('ねる まえに、つくえで にっきを かきましょう。', 'Before bed, write your diary at the desk.', '睡觉前，先在书桌前写日记吧。'); return; }
  r201Lie();   // 36925: lie down a moment, not sleepy yet
});

// every frame: lights follow their switch and the time of day; the TV screen; window sunlight; the view out back
(function r201Tick() {
  requestAnimationFrame(r201Tick);
  if (!R201.FY) return;
  const night = TIMES[current] && TIMES[current].night;
  for (const [, rm] of Object.entries(R201.rooms)) {
    for (const l of rm.lights) l.intensity = rm.on ? (night ? 4 : 2.6) * l.userData.k : 0;
    for (const m of rm.glow) { if (m.userData.base === undefined) m.userData.base = m.emissiveIntensity; m.emissiveIntensity = rm.on ? m.userData.base : 0; }
  }
  for (const m of R201.sunFx || []) m.visible = !night;   // 2596: window sunlight, only by day
  const O = R201.outside;   // 2597: the view out back, only from inside the flat (from the street it would stick up over the town)
  if (O) {
    const p = player.pos; O.g.visible = player.fy > 2 && p.x < R201.front + .2 && p.x > R201.back - 2 && p.z < R201.zN + .5 && p.z > R201.zS - .5;
    if (O.night !== !!night) { O.night = !!night; for (const l of O.layers) { l.m.map = night ? l.tex.night : l.tex.day; l.m.needsUpdate = true; } }
  }
  const tv = R201.things.tv;
  if (tv) { tv.material.emissiveIntensity = r201TV ? 1 : 0; }
})();

// the day's last mission: sitting down at the bedroom desk at bedtime opens the diary
onSitHooks.push(s => { const d = R201.deskSeat; if (d && goalStep === goalAt('diary') && Math.abs(s.x - d.x) < .05 && Math.abs(s.z - d.z) < .05) diaryOpen(); });
