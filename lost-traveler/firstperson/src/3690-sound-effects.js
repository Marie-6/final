// ---------------------------------------------------------------- 効果音 sound effects
// Everything you do makes a sound: sitting down and standing up, sliding classroom doors, the restroom door, the café's
// automatic door and its little bell, the vending machine (coins, button, ガコン), pouring water, opening a can and
// drinking, the toilet and the tap, the ticket gates (ピッ), and the train: the announcement chime, the wheels
// (ガタンゴトン), the motor, the brakes, the door chime and the departure melody.
// All made with Web Audio (the shared chimeCtx from 362-class-begins.js), so there are no files to load.
// One-off sounds are called where things happen (350, 360, 160); sfxTick(dt) (370-loop.js) watches doors and the train.
const sfx = { out: null, noise: null, doors: new Map(), rest: null, cafe: { o: 0, dir: 0 }, sta: { o: 0, dir: 0 }, gateX: null, tr: null, mul: 1 };
// ---- levels: every sound measured (EBU R128 loudness, the loudest 0.4 s) and set to the same loudness, about 3 dB
// under a walking footstep (3695-footsteps.js, which stays as it is). Each sound calls sfxLevel(name) first;
// sfxTone, sfxHiss and sfxClip multiply their volume by it. The train's running sounds (sfxTrainTick) are set the same
// way: rumble and squeal at that level, the motor and the escalator hum a little under it.
const SFX_LEVEL = {
  sit: .276, stand: .841, slideDoor: .18, hingeOpen: .676, hingeClose: .158, autoDoor: .716, shopBell: .072, deskBell: .091,
  vendOpen: .484, buy: .077, canOpen: .15, drink: .141, pourExtras: .153, pour: .067, flush: .124, tap: .166, gate: .285,
  announce: .11, knock: .3, melody: .158, trainDoors: .086, wheel: .288, airHiss: .052,
};
function sfxLevel(k) { sfx.mul = SFX_LEVEL[k] ?? 1; }
function sfxAC() {
  chimeCtx = chimeCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (chimeCtx.state === 'suspended') chimeCtx.resume();
  if (!sfx.out) { sfx.out = chimeCtx.createGain(); sfx.out.gain.value = .8; sfx.out.connect(chimeCtx.destination); }
  return chimeCtx;
}
function sfxNoiseBuf(ac) {
  if (!sfx.noise) {
    const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    sfx.noise = b;
  }
  return sfx.noise;
}
// ---- building blocks. `at` is seconds from now; o.out sends it somewhere other than the main output (e.g. the train)
// a tone at f (gliding to o.f2), in over o.a, gone by at + dur; o.bp puts it through a band-pass filter
function sfxTone(f, at, dur, vol, o = {}) {
  try {
    const ac = sfxAC(), t = ac.currentTime + .005 + at, osc = ac.createOscillator(), g = ac.createGain(), a = o.a || .005;
    vol *= sfx.mul;
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + (o.glide || dur));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let node = osc;
    if (o.bp) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = o.bp; f.Q.value = 2; node = node.connect(f); }
    node.connect(g).connect(o.out || sfx.out); osc.start(t); osc.stop(t + dur + .02);
  } catch (e) {}
}
// a burst of filtered noise (scuffs, hisses, water, whooshes); o.hold keeps it at full volume until then
function sfxHiss(at, dur, vol, o = {}) {
  try {
    const ac = sfxAC(), t = ac.currentTime + .005 + at, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), a = o.a ?? .005;
    vol *= sfx.mul;
    src.buffer = sfxNoiseBuf(ac); src.loop = true;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); f.Q.value = o.q ?? 1;
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    if (o.hold > a) g.gain.setValueAtTime(vol, t + o.hold);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(f).connect(g).connect(o.out || sfx.out); src.start(t, Math.random() * 1.5); src.stop(t + dur + .05);
  } catch (e) {}
}
// something metal or glass being struck: a few out-of-tune partials that ring down
function sfxBell(f, at, vol, dur = 1.2, out) {
  for (const [m, v] of [[1, 1], [2.76, .5], [5.4, .25], [8.93, .12]]) if (f * m < 18000) sfxTone(f * m, at, dur / Math.sqrt(m), vol * v, { a: .002, out });
}
const sfxRnd = (a, b) => a + Math.random() * (b - a);
// ---- recordings in sounds/ (trimmed and level-matched). Decoded once at load (an offline context can decode before
// you've clicked); until one has loaded, the synthesized version plays instead.
const SFX_CLIPS = { drink: 'drinking', pour: 'pouring-water', bell: 'desk-bell', annJa: 'announce-minato-ja', annEn: 'announce-minato-en', ride: 'train-ride' };   // ride: the title ride's recorded bed (3696)   // ann*: the train announcement (3696), Fish Audio voice "JR"
sfx.clips = {};
for (const [k, f] of Object.entries(SFX_CLIPS)) {
  try { fetch(`sounds/${f}.mp3`).then(r => r.arrayBuffer()).then(b => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).then(buf => { sfx.clips[k] = buf; }).catch(() => {}); } catch (e) {}
}
// play a recording `at` seconds from now; false if it hasn't loaded (so the caller can synthesize instead)
function sfxClip(k, at = 0, vol = 1, rate = 1) {
  const buf = sfx.clips[k]; if (!buf) return false;
  try {
    const ac = sfxAC(), src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buf; src.playbackRate.value = rate; g.gain.value = vol * sfx.mul;
    src.connect(g).connect(sfx.out); src.start(ac.currentTime + .005 + at);
  } catch (e) {}
  return true;
}

// ---- sitting down / standing up, all synthesized:
//   clothes: many tiny crackles of fabric (not one smooth hiss), building up as you lower yourself
//   your weight: a short, dull thud as you land, then a small settle
//   the seat: a wooden chair knocks and creaks and scrapes back on the floor when you get up, a café stool's metal
//   leg rings, the platform's plastic seats tap hollow, outdoor benches thud, train seats are soft
function sfxCloth(at, dur, vol, swell) {   // fabric: a soft bed plus grains, louder toward the end if swell
  sfxHiss(at, dur, vol * .35, { f: 1800, q: .5, a: dur * .5 });
  const n = Math.round(dur * 45);
  for (let i = 0; i < n; i++) {
    const k = i / n, g = vol * (swell ? .3 + .7 * k : 1 - .7 * k) * sfxRnd(.4, 1);
    sfxHiss(at + k * dur + sfxRnd(0, .015), sfxRnd(.015, .04), g, { f: sfxRnd(2200, 6000), q: sfxRnd(1.5, 4), a: .002 });
  }
}
function sfxWeight(at, vol) {   // a body landing: dull, low, short
  sfxHiss(at, .12, vol, { type: 'lowpass', f: 220, q: .7, a: .006 });
  sfxTone(68, at, .14, vol * .9, { f2: 42, a: .006 });
}
function sfxSeatKind(s) {
  if (!s) return 'chair';
  if (s.y > 5) return areaAt(s.x, s.z) === 'densha' ? 'cushion' : 'plastic';
  if (s.eye > 1.3) return 'stool';
  const a = areaAt(s.x, s.z);
  return a === 'classroom' || a === 'cafe' ? 'chair' : 'bench';
}
function sfxSit(s) {
  sfxLevel('sit');
  const k = sfxSeatKind(s), at = .43;   // you land as the sit-down move (.45 s) ends
  sfxCloth(0, .42, .05, true);
  sfxWeight(at, k === 'cushion' ? .35 : .25);
  sfxCloth(at + .04, .18, .025, false);   // settling in
  if (k === 'chair') {
    sfxTone(210, at, .07, .18, { f2: 150 }); sfxHiss(at, .03, .1, { f: 1500, q: 2 });     // the seat knocks
    sfxTone(180, at + .12, .18, .012, { type: 'sawtooth', f2: 205, bp: 1100, a: .05 });   // and creaks once
  } else if (k === 'stool') {
    sfxTone(170, at, .06, .14, { f2: 120 }); sfxBell(760, at, .012, .6);
  } else if (k === 'plastic') {
    sfxTone(300, at, .06, .14, { f2: 230 }); sfxHiss(at, .03, .08, { f: 2400, q: 2.5 });
  } else if (k === 'cushion') {
    sfxHiss(at, .3, .1, { type: 'lowpass', f: 600, a: .03 });   // the cushion breathes out
  } else {
    sfxTone(130, at, .1, .2, { f2: 90 }); sfxHiss(at, .03, .07, { f: 1100, q: 1.5 });
  }
}
function sfxStand(s) {
  sfxLevel('stand');
  const k = sfxSeatKind(s);
  sfxCloth(0, .38, .045, false);
  if (k === 'chair') {   // the chair is pushed back: its feet stick and slip on the floor (ギッ), then it stops
    for (let i = 0; i < 7; i++) sfxTone(sfxRnd(380, 520), .05 + i * .028, .03, .03 * (1 - i / 9), { type: 'sawtooth', bp: 1200, a: .003 });
    sfxHiss(.05, .22, .03, { f: 900, q: 3, a: .02 });
    sfxTone(150, .26, .06, .1, { f2: 110 });
  } else if (k === 'stool') sfxTone(1250, .04, .12, .008, { type: 'triangle', f2: 1050 });
  else if (k === 'cushion') sfxHiss(.05, .3, .05, { type: 'lowpass', f: 700, a: .08 });   // it puffs back up
  else sfxTone(170, .1, .05, .07, { f2: 120 });   // the seat lets go
}
// ---- doors
// classroom sliding door: it rattles along its track (ガラガラ) and knocks into the frame (ピシャ when it closes)
function sfxSlideDoor(open) {
  sfxLevel('slideDoor');
  sfxHiss(0, .45, .07, { type: 'lowpass', f: 600, a: .05, hold: .3 });
  for (let i = 0; i < 10; i++) sfxHiss(i * .04 + sfxRnd(0, .01), .05, .06 * (1 - i / 14), { f: sfxRnd(900, 1400), q: 2 });
  sfxTone(open ? 170 : 210, .44, .16, open ? .25 : .35, { f2: 110 });
  sfxHiss(.44, .06, open ? .15 : .25, { f: 1800, q: 1.5 });
}
// a hinged door: the latch clicks, the hinge creaks, and closing ends in a soft thud
function sfxHinge(open) {
  sfxLevel(open ? 'hingeOpen' : 'hingeClose');
  sfxHiss(0, .03, .25, { f: 3500, q: 3 });
  sfxTone(1200, 0, .03, .06, { type: 'square' });
  sfxTone(170, .05, .5, .025, { type: 'sawtooth', f2: 230, bp: 900, a: .1 });
  if (!open) { sfxTone(90, .38, .22, .35, { f2: 50 }); sfxHiss(.38, .04, .2, { f: 3000, q: 3 }); }
}
// automatic door (café, station): a quiet motor and a whoosh; closing ends with a small bump
function sfxAutoDoor(open) {
  sfxLevel('autoDoor');
  sfxHiss(0, 1.0, .05, { f: 350, f2: open ? 800 : 400, q: .8, a: .25, hold: .6 });
  sfxTone(140, 0, 1.0, .02, { type: 'triangle', a: .2 });
  if (!open) sfxTone(80, .9, .16, .15, { f2: 50 });
}
// the café's door bell: カランコロン
function sfxShopBell() {
  sfxLevel('shopBell');
  [[0, 2300, .11], [.09, 2650, .09], [.21, 1950, .08], [.36, 2450, .06], [.55, 2150, .04]].forEach(([t, f, v]) => sfxBell(f * sfxRnd(.98, 1.02), t, v, 1.1));
}
// the bell on the school's reception ledge (チーン♪): a talk line with sfx: 'bell' rings it (366-talk-tanaka.js)
function sfxDeskBell() { sfxLevel('deskBell'); if (!sfxClip('bell', 0, .8)) sfxBell(1900, 0, .12, 1.5); }
// knocking on a wooden door (コンコン): two knuckle raps, each a dull thud of the panel, a short knock tone and a tiny click
function sfxKnock() {
  sfxLevel('knock');
  [[0, 1], [.2, .85]].forEach(([t, v]) => {
    const f = sfxRnd(175, 200);
    sfxHiss(t, .1, .35 * v, { type: 'lowpass', f: 900, q: .8, a: .002 });   // the panel
    sfxTone(f, t, .13, .3 * v, { f2: f * .75, a: .002 });                  // its body ringing
    sfxTone(f * 2.3, t, .05, .08 * v, { a: .001 });
    sfxHiss(t, .025, .12 * v, { f: 2600, q: 2, a: .001 });                  // the knuckle
  });
}
const SFX_LINE = { bell: sfxDeskBell, knock: sfxKnock };
// ---- vending machine
function sfxVendOpen() { sfxLevel('vendOpen'); sfxTone(1800, 0, .08, .1); }
// coins drop in, a button ピッ, the machine whirs, the drink falls: ガコン!, then you reach down and pick it up
function sfxBuy() {
  sfxLevel('buy');
  for (let i = 0; i < 3; i++) sfxBell(sfxRnd(3600, 4400), i * .1, .035, .25);
  sfxHiss(.05, .3, .03, { f: 5000, q: 2 });
  sfxTone(2000, .34, .1, .12); sfxTone(4000, .34, .08, .02);
  sfxTone(110, .42, .4, .05, { type: 'sawtooth', bp: 400, a: .05 });
  sfxHiss(.42, .4, .04, { f: 500, q: 1, a: .1 });
  sfxTone(75, .8, .35, .6, { f2: 40 }); sfxHiss(.8, .18, .35, { type: 'lowpass', f: 700 }); sfxBell(420, .8, .05, .3);
  sfxTone(95, .93, .15, .25, { f2: 50 }); sfxHiss(.93, .08, .12, { type: 'lowpass', f: 900 });
  sfxHiss(1.3, .3, .04, { f: 2000, q: .7, a: .08 });
}
// ---- drinking: a can or bottle opens (カシュッ) first; then three gulps
function sfxDrink(can) {
  sfxLevel('canOpen');
  if (can) { sfxHiss(0, .06, .3, { f: 2500, q: 1 }); sfxHiss(.02, .4, .16, { type: 'highpass', f: 4000, q: .5, a: .01 }); }
  sfxLevel('drink');
  if (sfxClip('drink', .45, .8)) return;   // two gulps, at about .6 s and 1.55 s (the cup is up by .5 s)
  for (let i = 0; i < 3; i++) {
    const t = .55 + i * .32;
    sfxTone(sfxRnd(300, 340), t, .09, .22, { f2: 150 });
    sfxHiss(t, .07, .08, { type: 'lowpass', f: 600 });
  }
}
// ---- the café's water station: the glass clinks, the water runs higher as the glass fills, the pitcher goes back
function sfxPour() {
  sfxLevel('pourExtras');
  sfxBell(3200, .05, .03, .3);
  sfxBell(2600, .36, .045, .35); sfxTone(200, .36, .05, .1);
  sfxLevel('pour');
  if (!sfxClip('pour', .96, .7)) {   // the water runs from .96 s to 2.1 s of the animation
    sfxLevel('pourExtras');
    sfxHiss(.96, 1.2, .12, { f: 500, f2: 1500, q: 2, a: .08, hold: 1.05 });
    sfxHiss(.96, 1.2, .04, { type: 'highpass', f: 3000, a: .05, hold: 1.0 });
    for (let i = 0; i < 8; i++) { const f = sfxRnd(600, 1400); sfxTone(f, .98 + i * .14, .05, .035, { f2: f * 1.6 }); }
  }
  sfxLevel('pourExtras'); sfxTone(160, 2.62, .12, .15, { f2: 90 }); sfxBell(1800, 2.62, .02, .2);
}
// ---- restroom: the toilet flushes (lever click, rush, gurgle, the tank refilling); the tap runs
function sfxFlush() {
  sfxLevel('flush');
  sfxHiss(.05, .03, .3, { f: 2500, q: 2 }); sfxTone(700, .05, .03, .06);
  sfxHiss(.2, 1.6, .3, { type: 'lowpass', f: 1200, f2: 400, q: .7, a: .15, hold: .7 });
  sfxHiss(.25, 1.3, .12, { f: 700, f2: 300, q: 3, a: .2 });
  for (let i = 0; i < 6; i++) sfxTone(sfxRnd(150, 270), 1.1 + i * .15, .08, .08, { f2: 300 });
  sfxHiss(1.4, 1.8, .05, { f: 2500, q: 1, a: .3 });
}
function sfxTap() {
  sfxLevel('tap');
  sfxTone(1400, 0, .08, .03, { type: 'triangle', f2: 1700 });
  sfxHiss(.12, 2.0, .11, { f: 1800, q: .7, a: .08, hold: 1.85 });
  sfxHiss(.12, 2.0, .07, { type: 'lowpass', f: 500, a: .1, hold: 1.85 });
  sfxTone(1500, 2.15, .08, .03, { type: 'triangle', f2: 1200 });
}
// ---- station
function sfxGate() { sfxLevel('gate'); sfxTone(2400, 0, .13, .13, { a: .003 }); sfxTone(4800, 0, .08, .02, { a: .003 }); }
// ピンポンパンポーン before an announcement (out: the platform speakers)
function sfxAnnounce(out) { sfxLevel('announce'); [698.5, 880, 1046.5, 1396.9].forEach((f, i) => { sfxTone(f, i * .3, 1.1, .12, { a: .01, out }); sfxTone(f * 4, i * .3, .4, .01, { out }); }); }
// the train's door chime, three times, and the doors themselves: an air hiss (プシュー), sliding, a thunk
function sfxTrainDoors(open, out) {
  sfxLevel('trainDoors');
  for (let i = 0; i < 3; i++) { sfxTone(open ? 784 : 988, i * .55, .4, .1, { out }); sfxTone(open ? 988 : 784, i * .55 + .2, .5, .1, { out }); }
  sfxHiss(0, .9, .16, { f: 3200, q: .5, a: .02, hold: .25, out });
  sfxHiss(.1, 1.2, .08, { type: 'lowpass', f: 500, a: .2, hold: .9, out });
  sfxTone(90, 1.35, .2, .3, { f2: 50, out });
}
// 発車メロディ: a short tune from the platform speakers before the doors close
function sfxDepartureMelody(out) {
  sfxLevel('melody');
  const N = [659.3, 784, 1046.5, 987.8, 784, 659.3, 587.3, 659.3, 698.5, 880, 1046.5, 1174.7, 1046.5, 987.8, 784, 1046.5];
  N.forEach((f, i) => { const last = i === N.length - 1; sfxTone(f, i * .19, last ? 1.4 : .35, .1, { a: .01, out }); sfxTone(f * 2, i * .19, .2, .015, { out }); });
}
// one wheel going over a rail joint
function sfxWheel(vol, out) { sfxLevel('wheel'); sfxTone(sfxRnd(55, 70), 0, .12, vol, { f2: 40, out }); sfxHiss(0, .06, vol * .7, { type: 'lowpass', f: 900, out }); }
// the train's running sounds, made once and kept going: rumble, motor whine, brake squeal; and the platform speakers
function sfxTrainNodes(ac) {
  const tr = { ph: 0, doorDir: 0, doors: 0, state: TRAIN.state, said: TRAIN.said, t: TRAIN.t };
  tr.lp = ac.createBiquadFilter(); tr.lp.type = 'lowpass'; tr.lp.frequency.value = 16000;
  tr.bus = ac.createGain(); tr.bus.gain.value = 0; tr.bus.connect(tr.lp).connect(sfx.out);
  const rs = ac.createBufferSource(); rs.buffer = sfxNoiseBuf(ac); rs.loop = true;
  tr.rlp = ac.createBiquadFilter(); tr.rlp.type = 'lowpass'; tr.rlp.frequency.value = 120;
  tr.rumble = ac.createGain(); tr.rumble.gain.value = 0; rs.connect(tr.rlp).connect(tr.rumble).connect(tr.bus); rs.start();
  tr.motor = ac.createOscillator(); tr.motor.type = 'sawtooth'; tr.mbp = ac.createBiquadFilter(); tr.mbp.type = 'bandpass'; tr.mbp.Q.value = 5;
  tr.motorG = ac.createGain(); tr.motorG.gain.value = 0; tr.motor.connect(tr.mbp).connect(tr.motorG).connect(tr.bus); tr.motor.start();
  tr.sq = ac.createOscillator(); tr.sq.frequency.value = 2900;
  const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 5.5; vg.gain.value = 30; vib.connect(vg).connect(tr.sq.frequency); vib.start();
  tr.sqG = ac.createGain(); tr.sqG.gain.value = 0; tr.sq.connect(tr.sqG).connect(tr.bus); tr.sq.start();
  tr.pa = ac.createGain(); tr.pa.gain.value = 0; tr.pa.connect(sfx.out);
  // the escalator's hum
  tr.esc = ac.createGain(); tr.esc.gain.value = 0; tr.esc.connect(sfx.out);
  for (const [f, v] of [[98, 1], [196, .4]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(tr.esc); o.start(); }
  return sfx.tr = tr;
}
const SFX_JOINTS = [0, 2.2, 15.6, 17.8];   // where a car's axles are (m, along its 20 m): ガタン…ゴトン
function sfxTrainTick(dt, ac) {
  const T = TRAIN, tr = sfx.tr || sfxTrainNodes(ac), now = ac.currentTime, c = camera.position, on = onBoard();
  // how loud: the nearest point of the train (x from T.x - 90 to T.x + 10, on the viaduct beside the platform)
  const nx = THREE.MathUtils.clamp(c.x, T.x - 90, T.x + 10), d = Math.hypot(c.x - nx, c.z + 72, c.y - 10.8);
  const rec = typeof TITLE !== 'undefined' && TITLE.on && sfx.clips.ride ? .15 : 1;   // the title ride plays its recording (3696): keep these under it
  tr.bus.gain.setTargetAtTime((on ? .5 : 1 / (1 + (d / 14) ** 2)) * rec, now, .08);
  tr.lp.frequency.setTargetAtTime(on ? 900 : 16000, now, .1);
  const inSta = c.x > STA.x0 && c.x < STA.x1 && c.z > STA.zS && c.z < STA.zN;
  tr.pa.gain.setTargetAtTime(player.fy > 5 ? (on ? .5 : 1) : inSta ? .3 : .05, now, .2);
  tr.esc.gain.setTargetAtTime(player.fy > .1 && c.x > STA.mid && c.x < STA.x1 && c.z > STA.zBot - .5 && c.z < STA.zTop + .5 ? .0104 : 0, now, .2);
  // running: rumble with speed, the motor whines while it speeds up or slows down, brakes squeal just before it stops
  const v = T.v;
  tr.rumble.gain.setTargetAtTime(Math.min(1, v / 18) * .072, now, .1); tr.rlp.frequency.setTargetAtTime(70 + v * 12, now, .1);
  tr.motor.frequency.setTargetAtTime(110 + v * 55, now, .05); tr.mbp.frequency.setTargetAtTime(220 + v * 110, now, .05);
  tr.motorG.gain.setTargetAtTime((T.state === 'leave' || (T.state === 'arrive' && v < 17.5)) && v > .1 ? .023 : 0, now, .2);
  tr.sqG.gain.setTargetAtTime(T.state === 'arrive' && v > .3 && v < 4 ? .008 : 0, now, .15);
  // the wheels over the rail joints
  if (v > .1) {
    const p0 = tr.ph; tr.ph = (tr.ph + v * dt) % 20;
    for (const j of SFX_JOINTS) if (tr.ph >= p0 ? j > p0 && j <= tr.ph : j > p0 || j <= tr.ph) sfxWheel(.3 * Math.min(1, v / 8), tr.bus);
  }
  // events: announcements, stopping, doors, the departure melody
  if (T.said !== tr.said) { tr.said = T.said; if (T.said === 'soon') sfxAnnounce(tr.pa); }
  if (T.state !== tr.state) { if (T.state === 'dwell') sfxLevel('airHiss'), sfxHiss(0, 1.3, .14, { type: 'highpass', f: 2500, a: .01, hold: .3, out: tr.bus }); tr.state = T.state; }
  const dd = T.doors - tr.doors, dir = dd > 1e-4 ? 1 : dd < -1e-4 ? -1 : 0; tr.doors = T.doors;
  if (dir && dir !== tr.doorDir) sfxTrainDoors(dir > 0, tr.bus);
  if (dir) tr.doorDir = dir;
  if (T.state === 'dwell' && tr.t < 18.3 && T.t >= 18.3) sfxDepartureMelody(tr.pa);
  tr.t = T.t;
}
// automatic doors: a sound whenever one starts to open or close (and the café's bell as it opens)
function sfxAutoWatch(D, s, bell) {
  const dv = D.open - s.o; s.o = D.open;
  const dir = dv > 1e-4 ? 1 : dv < -1e-4 ? -1 : 0;
  if (dir && dir !== s.dir) { sfxAutoDoor(dir > 0); if (bell && dir > 0) sfxShopBell(); }
  if (dir) s.dir = dir;
}
function sfxTick(dt) {
  try {
    for (const d of slideDoors) { const p = sfx.doors.get(d); if (p !== undefined && p !== d.target) sfxSlideDoor(d.target); sfx.doors.set(d, d.target); }
    if (restroom.door) { if (sfx.rest !== null && sfx.rest !== restroom.target) sfxHinge(restroom.target); sfx.rest = restroom.target; }
    if (cafeDoor.panels.length) sfxAutoWatch(cafeDoor, sfx.cafe, true);
    if (staDoor.panels.length) sfxAutoWatch(staDoor, sfx.sta, false);
    // walking through the ticket gates: ピッ
    const x = player.pos.x, z = player.pos.z;
    if (sfx.gateX !== null && player.fy < 1 && z > -85 && z < -78.2 && (sfx.gateX - STA.gx) * (x - STA.gx) < 0) sfxGate();
    sfx.gateX = x;
    if (chimeCtx && train) sfxTrainTick(dt, sfxAC());   // the train only once sound has started (after your first click or step)
  } catch (e) {}
}
