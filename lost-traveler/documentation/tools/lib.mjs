// shared helpers for recording Lost Traveler scenes with Playwright (real keys/clicks; ?debug only to place the camera)
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
export const W = 1280, H = 720;
// audio tap: every Web Audio context and the voice <audio> element are mirrored into one MediaRecorder
const AUDIO_TAP = () => {
  const REC = { ctx: null, dest: null, chunks: [], t0: 0, rec: null };
  window.__REC = REC;
  const ensure = () => {
    if (REC.ctx) return REC;
    REC.ctx = new (window.__OrigAC || AudioContext)(); REC.dest = REC.ctx.createMediaStreamDestination();
    return REC;
  };
  const OrigAC = window.AudioContext; window.__OrigAC = OrigAC;
  const taps = new WeakMap();
  const tapFor = ctx => {
    if (ctx === REC.ctx) return REC.dest;
    if (!taps.has(ctx)) { const d = ctx.createMediaStreamDestination(); taps.set(ctx, d); ensure(); REC.ctx.createMediaStreamSource(d.stream).connect(REC.dest); }
    return taps.get(ctx);
  };
  const origConnect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (t, ...a) {
    const r = origConnect.call(this, t, ...a);
    try { if (t && t === this.context.destination && this.context.createMediaStreamDestination) origConnect.call(this, tapFor(this.context)); } catch (e) {}
    return r;
  };
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) {
    try { if (!this.__tapped) { ensure(); this.__tapped = true; const s = REC.ctx.createMediaElementSource(this); s.connect(REC.ctx.destination); s.connect(REC.dest); } } catch (e) {}
    return origPlay.apply(this, a);
  };
  REC.start = () => { ensure(); REC.ctx.resume(); REC.rec = new MediaRecorder(REC.dest.stream, { mimeType: 'audio/webm;codecs=opus' }); REC.rec.ondataavailable = e => REC.chunks.push(e.data); REC.rec.start(500); REC.t0 = Date.now(); return REC.t0; };
  // clapperboard: a white frame and a 1 kHz beep at the same moment, for lining the audio up with the video
  REC.events = [];
  document.addEventListener('playing', e => REC.events.push({ wall: Date.now(), what: 'voice-playing', src: String(e.target.src).split('/').pop().slice(0, 40) }), true);
  REC.clap = () => { REC.clapWall = Date.now(); const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#fff;visibility:visible'; document.body.appendChild(f);
    requestAnimationFrame(() => { const o = REC.ctx.createOscillator(), g = REC.ctx.createGain(); o.frequency.value = 1000; g.gain.value = .5; o.connect(g); g.connect(REC.dest); o.start(); o.stop(REC.ctx.currentTime + .15); setTimeout(() => f.remove(), 250); }); };
  REC.stop = () => new Promise(res => { REC.rec.onstop = async () => { const b = new Blob(REC.chunks, { type: 'audio/webm' }); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); res(btoa(s)); }; REC.rec.stop(); });
};
// smooth camera turns and steering, driven per frame in the page
const HELPERS = () => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div'); c.id = '__cursor';
    c.style.cssText = 'position:fixed;z-index:99999;left:0;top:0;width:18px;height:18px;margin:-3px 0 0 -3px;pointer-events:none;display:none;'
      + 'background:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 18 18%27><path d=%27M2 1 L2 15 L6 11 L9 17 L11 16 L8 10 L14 10 Z%27 fill=%27white%27 stroke=%27black%27 stroke-width=%271.3%27/></svg>") no-repeat';
    document.body.appendChild(c);
    addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    const vis = () => { c.style.display = document.pointerLockElement || window.__hideCursor ? 'none' : 'block'; };
    document.addEventListener('pointerlockchange', vis); setInterval(vis, 100);
  });
  window.__look = (yaw, pitch, dur = 1) => new Promise(res => {
    const p = window.player, y0 = p.yaw, p0 = p.pitch, dy = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0)), t0 = performance.now();
    const f = () => { const k = Math.min(1, (performance.now() - t0) / (dur * 1000)), e = k * k * (3 - 2 * k); p.yaw = y0 + dy * e; if (pitch != null) p.pitch = p0 + (pitch - p0) * e; k < 1 ? requestAnimationFrame(f) : res(); };
    f();
  });
  window.__glide = (x, z, dur = .4) => new Promise(res => { const p = window.player, x0 = p.pos.x, z0 = p.pos.z, t0 = performance.now();
    const f = () => { const k = Math.min(1, (performance.now() - t0) / (dur * 1000)), e = k * k * (3 - 2 * k); p.pos.x = x0 + (x - x0) * e; p.pos.z = z0 + (z - z0) * e; k < 1 ? requestAnimationFrame(f) : res(); }; f(); });
  window.__steer = null;
  const loop = () => { const s = window.__steer, p = window.player; if (s && p) { const want = Math.atan2(-(s.x - p.pos.x), -(s.z - p.pos.z)); const d = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)); p.yaw += d * .12; p.pitch += (s.pitch - p.pitch) * .08; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.__faceTo = (x, z, y = null, dur = 1) => { const p = window.player; const yaw = Math.atan2(-(x - p.pos.x), -(z - p.pos.z)); let pitch = null; if (y != null) { const eye = (p.eyeY || 1.62); pitch = Math.atan2(y - eye, Math.hypot(x - p.pos.x, z - p.pos.z)); } return window.__look(yaw, pitch, dur); };
};
// expose: extra code appended to the game.js this test browser receives (read-only handles for the recorder; the repo is not changed)
// fresh: a brand-new player (no name, no tour seen, no save), for recording the start of a new game
// init: an extra script run before the page (e.g. a save to continue from)
export async function open(url, outDir, { name = { kana: 'マリー', ro: 'Marie' }, expose = '', fresh = false, init = null } = {}) {
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  // 1280×720 layout at 1.5× pixel density = 1920×1080 frames, captured straight from Chrome (not Playwright's low-bitrate recorder)
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 });
  if (!fresh) await ctx.addInitScript(n => { try { localStorage.setItem('playerName', JSON.stringify(n)); localStorage.setItem('tourDone', '1'); } catch (e) {} }, name);
  await ctx.addInitScript(AUDIO_TAP); await ctx.addInitScript(HELPERS);
  if (init) await ctx.addInitScript(init);
  if (expose) await ctx.route(/\/game\.js(\?|$)/, async route => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()) + '\n;' + expose + '\n' }); });
  const p = await ctx.newPage();
  fs.mkdirSync(`${outDir}/frames`, { recursive: true });
  const cdp = await ctx.newCDPSession(p), frames = []; let n = 0;
  let stopped = false;
  cdp.on('Page.screencastFrame', f => {
    if (stopped) return;
    const file = `${path.resolve(outDir)}/frames/${String(n++).padStart(6, '0')}.jpg`; fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push([f.metadata.timestamp, file]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  const tVideo = Date.now();
  // stop capturing and build capture.mp4 (constant 30 fps, each frame held until the next, time 0 = tVideo)
  const finish = async () => {
    stopped = true; await cdp.send('Page.stopScreencast').catch(() => {});
    const L = []; const t0 = tVideo / 1000;
    if (frames[0][0] > t0) L.push(`file '${frames[0][1]}'\nduration ${(frames[0][0] - t0).toFixed(4)}`);
    frames.forEach(([t, f], i) => L.push(`file '${f}'\nduration ${((frames[i + 1] ? frames[i + 1][0] : t + 1 / 30) - t).toFixed(4)}`));
    L.push(`file '${frames[frames.length - 1][1]}'`);
    fs.writeFileSync(`${outDir}/frames.txt`, L.join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${outDir}/frames.txt`, '-vf', 'fps=30,scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', `${outDir}/capture.mp4`]);
    const span = frames[frames.length - 1][0] - frames[0][0];
    fs.rmSync(`${outDir}/frames`, { recursive: true, force: true }); fs.rmSync(`${outDir}/frames.txt`);
    return { frames: frames.length, fps: +(frames.length / span).toFixed(1), firstFrameAfter: +(frames[0][0] - t0).toFixed(2) };
  };
  const errors = []; p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto(url, { waitUntil: 'commit', timeout: 90000 });
  return { b, ctx, p, tVideo, errors, finish };
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
// walk with the real W key while the camera steers toward (x, z); stops within `near` metres
export async function walkTo(p, x, z, { near = .35, pitch = 0, timeout = 15000 } = {}) {
  await p.evaluate(([x, z, pitch]) => { window.__steer = { x, z, pitch }; }, [x, z, pitch]);
  await sleep(250); await p.keyboard.down('w');
  const t0 = Date.now(); let d = 99, best = 99, bestT = Date.now();
  while (Date.now() - t0 < timeout) {
    d = await p.evaluate(([x, z]) => Math.hypot(player.pos.x - x, player.pos.z - z), [x, z]); if (d < near) break;
    if (d < best - .05) { best = d; bestT = Date.now(); } else if (Date.now() - bestT > 1500) break;   // stuck against something
    await sleep(40);
  }
  await p.keyboard.up('w'); await p.evaluate(() => { window.__steer = null; });
  return d;
}
export const pos = p => p.evaluate(() => ({ x: +player.pos.x.toFixed(2), z: +player.pos.z.toFixed(2), yaw: +player.yaw.toFixed(2), pitch: +player.pitch.toFixed(2) }));

// time of day through the real settings panel: ⚙ → その他 → 時間
export async function setTimeUI(p, t, cursor) {
  if (cursor) await cursor(true);
  await p.click('.gear'); await sleep(900);
  await p.locator('[data-tab="other"]').first().click(); await sleep(900);
  await p.click(`#tod [data-t="${t}"]`); await sleep(1500);
  await p.keyboard.press('Escape'); if (cursor) await cursor(false);
}
// a conversation (365): Enter for the next line once it has typed out and the voice is done; replies picked by pick(state)
// (a number = that reply; default: the first one that is not a "miss"). Needs __G.talking and __G.voiceSpeaking exposed.
export async function runTalk(p, pick = () => null, { onLine = () => {}, readMs = 900, choiceMs = 1400, timeout = 180000 } = {}) {
  const t0 = Date.now(); let lastKey = '';
  for (let i = 0; i < 40 && !(await p.evaluate(() => !!__G.talking)); i++) await sleep(100);   // the talk opens a moment after E
  while (Date.now() - t0 < timeout) {
    const s = await p.evaluate(() => {
      const T = __G.talking; if (!T) return null;
      const L = T.line || {};
      const txt = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
      return { i: T.i, done: !!T.done, hold: !!T.hold, after: T.after !== undefined, jp: L.jp || '', id: L.id || '', by: L.by || 'npc', speaking: __G.voiceSpeaking(),
        choices: L.choices && !(T.after !== undefined) ? [...document.querySelectorAll('#talk .ch .rp')].map(txt) : null, miss: L.choices ? L.choices.map(c => !!c.miss) : null };
    });
    if (!s) return true;
    const key = s.i + '|' + s.jp;
    if (key !== lastKey) { lastKey = key; onLine(s); }
    if (s.hold || !s.done) { await sleep(150); continue; }
    if (s.choices && s.choices.length) {
      await sleep(choiceMs);
      let k = pick(s); if (k == null || k < 0) k = s.miss.findIndex(m => !m); if (k < 0) k = 0;
      await p.keyboard.press(String(k + 1)); await sleep(500);
      continue;
    }
    if (s.speaking) { await sleep(150); continue; }
    await sleep(readMs); 
    const again = await p.evaluate(() => __G.talking ? __G.talking.i + '|' + ((__G.talking.line || {}).jp || '') : null);
    if (again === key && !(await p.evaluate(() => __G.talking && (__G.talking.hold || __G.voiceSpeaking())))) await p.keyboard.press('Enter');
    await sleep(250);
  }
  return false;
}
