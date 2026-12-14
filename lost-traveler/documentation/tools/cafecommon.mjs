// shared bits for the two café takes
import fs from 'fs';
import { open, sleep, walkTo, pos, runTalk, setTimeUI } from './lib.mjs';
export { sleep, runTalk, setTimeUI };
export const EXPOSE = `window.__G = { get talking() { return talking; }, get holding() { return holding; }, get yen() { return yen; }, get seated() { return seated; }, voiceSpeaking,
  cafeDoor, GUEST3D, CAFE_PAIR, BARISTA3D, tapAt, tappables, get goalStep() { return goalStep; } };`;
export async function start(url, OUT) {
  fs.mkdirSync(OUT, { recursive: true });
  const o = await open(url, OUT, { expose: EXPOSE });
  const { p, tVideo } = o;
  const S = { chapters: [], checks: [], log: [], shotN: 0 };
  S.now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
  S.chapter = (en, jp) => { S.chapters.push({ t: S.now(), en, jp }); console.log(S.now(), '§', en); };
  S.check = (name, ok, detail = '') => { S.checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 220), t: S.now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 140)); };
  S.stills = []; S.still = async n => { S.stills.push({ n: `${String(++S.shotN).padStart(2, '0')}-${n}`, t: S.now() }); };   // cut from the edited video afterwards (a mid-take screenshot can stall the capture)
  const txt = `const T = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };`;
  S.shown = id => p.evaluate(`(() => { ${txt} const s = document.getElementById('${id}'); if (!s) return ''; const r = s.getBoundingClientRect(), cs = getComputedStyle(s); return r.width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > .1 ? T(s) : ''; })()`);
  S.prompt = () => S.shown('seat');
  S.face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
  S.cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on);
  S.tp = (x, z, yaw = null) => p.evaluate(([x, z, yaw]) => { player.pos.x = x; player.pos.z = z; if (yaw != null) { player.yaw = yaw; player.pitch = -.05; } }, [x, z, yaw]);
  S.route = async (pts, near = .25) => { for (let i = 0; i < pts.length; i++) { const d = await walkTo(p, pts[i][0], pts[i][1], { near: i === pts.length - 1 ? near : .4 }); S.log.push({ walk: pts[i], left: +d.toFixed(2), at: await pos(p) }); } };
  S.useE = async (re, aims, label) => {
    let pr = await S.prompt();
    for (const a of aims) { if (re.test(pr)) break; await S.face(a[0], a[1], a[2] ?? null, .5); await sleep(350); pr = await S.prompt(); }
    const ok = re.test(pr); S.check(`${label}: prompt ${re}`, ok, pr);
    if (ok) { await sleep(400); await p.keyboard.press('e'); }
    return ok;
  };
  S.ready = async () => {
    await p.waitForFunction(() => window.__G && __G.cafeDoor.reg && window.player && !document.getElementById('loading'), null, { timeout: 180000 });
    await p.mouse.move(900, 600); await S.cursor(false);
    await p.evaluate(() => __REC.start()); await sleep(1200); await p.evaluate(() => __REC.clap()); await sleep(1000);
  };
  // wait (before the first chapter, so it's cut) until the game renders steadily: a stall here froze a take's opening once
  S.settle = async (min = 48, max = 40000) => {
    const t0 = Date.now(); let fps = 0;
    while (Date.now() - t0 < max) {
      fps = await p.evaluate(() => new Promise(r => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }));
      if (fps >= min) break;
    }
    S.log.push({ settle: { fps, waited: +((Date.now() - t0) / 1000).toFixed(1) } }); return fps;
  };
  S.end = async (scene, url) => {
    S.chapter('End', ''); await S.still('end');
    S.log.push({ clapWall: await p.evaluate(() => __REC.clapWall) });
    const audio = await p.evaluate(() => __REC.stop());
    fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
    const capInfo = await o.finish(); S.log.push({ capture: capInfo }); console.log('capture', capInfo);
    await o.ctx.close(); await o.b.close();
    fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene, url, recorded: new Date().toISOString(), tStart: S.tStart, stills: S.stills, chapters: S.chapters, checks: S.checks, log: S.log, consoleErrors: o.errors }, null, 2));
    console.log('done', S.checks.filter(c => !c.pass).length, 'failed');
  };
  return { ...o, S };
}
