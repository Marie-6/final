// ---------------------------------------------------------------- 足音 footsteps
// Recorded concrete steps (sounds/footsteps-concrete.mp3); until that loads, a synthesized step: filtered noise plus a low thump.
// Outdoors sounds gritty and low (asphalt); indoors is a sharper click (wood, tile, station floor).
// Steps follow the distance you actually move, so walking into a wall stays silent.
const STEP_INDOOR = new Set(['rouka', 'classroom', 'genkan', 'cafe', 'wc', 'nai', 'kaidan', 'densha', 'home']);
const steps = { acc: 0, x: 0, z: 0, last: 0, noise: null };
function footstepTick(running) {
  const now = performance.now(), stride = running ? 2.3 : 1.5;
  if (now - steps.last > 300) { steps.x = player.pos.x; steps.z = player.pos.z; steps.acc = stride * .7; }   // starting off: first step comes quickly
  steps.last = now;
  const d = Math.min(.5, Math.hypot(player.pos.x - steps.x, player.pos.z - steps.z));
  steps.x = player.pos.x; steps.z = player.pos.z;
  steps.acc += d;
  if (steps.acc >= stride) { steps.acc -= stride; playFootstep(running, STEP_INDOOR.has(areaAt(player.pos.x, player.pos.z))); }
}
// sounds/footsteps-concrete.mp3: 10 recorded steps cut from a freesound.org recording; these are when each step starts (s)
const STEP_CLIP = 'sounds/footsteps-concrete.mp3';
const STEP_AT = [.015, .37, .79, 1.225, 1.645, 2.08, 2.49, 2.935, 3.345, 3.79];
// load it right away (an offline context can decode before you've clicked), so even the first step is the recording
try {
  fetch(STEP_CLIP).then(r => r.arrayBuffer()).then(b => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).then(buf => { steps.clip = buf; }).catch(() => {});
} catch (e) {}
function playFootstep(running, indoor) {
  try {
    const ac = chimeCtx = chimeCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    if (steps.clip) return playStepClip(ac, running, indoor);
    if (!steps.noise) {
      const n = ac.sampleRate * .5, b = ac.createBuffer(1, n, ac.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
      steps.noise = b;
    }
    const t = ac.currentTime + .005, vary = .85 + Math.random() * .3;
    const vol = (running ? .16 : .09) * vary, len = running ? .07 : .1;
    // the scuff: filtered noise
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = steps.noise; src.playbackRate.value = vary;
    bp.type = 'bandpass'; bp.frequency.value = (indoor ? 2200 : 900) * vary; bp.Q.value = indoor ? 1.4 : .7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(t, Math.random() * .4); src.stop(t + len + .02);
    // the heel: a short low thump
    const o = ac.createOscillator(), og = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime((indoor ? 140 : 95) * vary, t); o.frequency.exponentialRampToValueAtTime(50, t + .06);
    og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(vol * (indoor ? .9 : 1.4), t + .003); og.gain.exponentialRampToValueAtTime(.0001, t + .07);
    o.connect(og).connect(ac.destination); o.start(t); o.stop(t + .08);
  } catch (e) {}
}
// one recorded step: a random one of the 10 (never the same twice in a row), slightly varied in pitch.
// Indoors (school slippers, café, station) it is softer and muffled.
function playStepClip(ac, running, indoor) {
  let i; do i = Math.floor(Math.random() * STEP_AT.length); while (i === steps.prev && STEP_AT.length > 1);
  steps.prev = i;
  const t = ac.currentTime + .005, len = running ? .26 : .33;
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = steps.clip;
  src.playbackRate.value = (running ? 1.12 : 1) * (.94 + Math.random() * .12);
  lp.type = 'lowpass'; lp.frequency.value = indoor ? 2600 : 12000;
  const vol = (running ? .9 : .6) * (indoor ? .75 : 1) * (.85 + Math.random() * .3);
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + len - .06); g.gain.linearRampToValueAtTime(0, t + len);
  src.connect(lp).connect(g).connect(ac.destination);
  src.start(t, Math.max(0, STEP_AT[i] - .01)); src.stop(t + len + .01);
}
