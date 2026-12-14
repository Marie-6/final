// Settings (⚙ 設定 → ことば): how the learning help changes what you read. The same sign (窓口, over the ticket office window)
// and the same two lines from the 駅員さん are shown again after each change:
//   はじめて (all help) → 翻訳 off → ローマ字 and ふりがな off (Japanese only) → 中文 translation → translation timing
//   (すぐ vs 声のあと) → Tab だけ (hold Tab to peek) → back to はじめて.
// Every change is made in the real settings panel with the cursor (no setting is set from code).
// A tight cut (edit-cut.py): only the marked segments are kept: the default once in full, then for each change the click in
// the panel, the sign card and her line, so only the difference shows. Walking, turning and her walk to the window are cut.
import fs from 'fs';
import { open, sleep } from './lib.mjs';
const OUT = process.argv[2] || 'out-settings'; fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://localhost:8000/firstperson/?debug&title=0&t=hiru';
const EXPOSE = `window.__G = { get talking() { return talking; }, voiceSpeaking, UI_SET, get lang() { return lang; } };`;
const { b, ctx, p, tVideo, errors, finish } = await open(URL, OUT, { expose: EXPOSE });
const chapters = [], checks = [], log = [], segments = [];
const now = () => +((Date.now() - tVideo) / 1000).toFixed(2);
const chapter = (en, jp) => { chapters.push({ t: now(), en, jp }); console.log(now(), '§', en); };
const check = (name, ok, detail = '') => { checks.push({ name, pass: !!ok, detail: String(detail).slice(0, 200), t: now() }); console.log(ok ? 'PASS' : 'FAIL', name, String(detail).slice(0, 140)); };
// keep [a, now] in the video, with an optional label (and a still cut from it by edit-cut.py)
const keep = (a, en = '', jp = '', still = '') => { segments.push({ a: +(a - .05).toFixed(2), b: now(), en, jp, still }); };
const cursor = on => p.evaluate(v => { window.__hideCursor = !v; }, on);
const face = (x, z, y = null, dur = 1) => p.evaluate(a => __faceTo(...a), [x, z, y, dur]);
const SIGN = [8.6, -87.6, 2.6], CLERK = [9.3, -87.6, 1.55], SPOT = [7.0, -87.6];
async function waitFor(fn, ms = 15000, every = 150) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await sleep(every); } return false; }
async function clickEl(sel) {
  const l = p.locator(sel).first(); const r = await l.boundingBox(); if (!r) { console.log('no', sel); return false; }
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 22 }); await sleep(420); await l.click(); await sleep(350); return true;
}
// what is visible on the sign card / in the talk box right now
const VIS = `const vis = e => !!e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && e.textContent.trim() !== '';
  const furi = root => { const r = root && root.querySelector('rt'); return !!r && getComputedStyle(r).visibility !== 'hidden'; };`;
const cardState = () => p.evaluate(`(() => { ${VIS} const c = document.getElementById('card'); return { open: c.style.display === 'block', furi: furi(c), ro: vis(document.getElementById('cardRo')) ? document.getElementById('cardRo').textContent : '', tr: vis(document.getElementById('cardTr')) ? document.getElementById('cardTr').textContent : '' }; })()`);
const talkState = () => p.evaluate(`(() => { ${VIS} const t = document.getElementById('talk'); const s = t && t.querySelector('.sub'); const ro = s && s.querySelector('.ro'), tr = s && s.querySelector('.tr');
  return { furi: furi(t && t.querySelector('.jp')) || furi(t && t.querySelector('.ch')),   // her line or your replies (日本語学校…)
   ro: vis(ro) ? ro.textContent : '', tr: vis(tr) && +getComputedStyle(s).opacity > .5 ? tr.textContent : '' }; })()`);

const cardOpen = () => p.evaluate(() => document.getElementById('card').style.display === 'block');
const speaking = () => p.evaluate(() => __G.voiceSpeaking());
// read the 窓口 sign: tap it; kept from the card opening until the narrator has said まどぐち
async function readSign(tag, label = []) {
  await cursor(false); await face(...SIGN, .6); await sleep(250);
  let a = null;
  for (let i = 0; i < 3 && !(await cardOpen()); i++) { await p.mouse.click(640, 360); await sleep(120); if (await cardOpen()) a = now() - .15; else await sleep(330); }
  if (a == null) a = now();
  await p.mouse.move(1100, 600, { steps: 4 });
  const t0 = Date.now(); let spoke = false;
  while (Date.now() - t0 < 5000) { const sp = await speaking(); if (sp) spoke = true; if (spoke && !sp) break; await sleep(80); }
  await sleep(500); const c = await cardState(); c.voice = spoke; log.push({ sign: tag, ...c });
  keep(a, ...label);
  await p.click('#closeBtn'); await sleep(300);
  return c;
}
// talk to the 駅員さん. line1: keep her first line until its translation is up (for the timing); line 2 (どう なさいましたか？
// and your replies) is always kept; peekTab: then hold Tab
async function talk(tag, { line1 = false, line2 = true, peekTab = false, label1 = [], label2 = [], labelPeek = [] } = {}) {
  await cursor(false); await face(...CLERK, .6); await sleep(300);
  await p.keyboard.press('e');
  await waitFor(() => !!__G.talking, 6000, 60);
  const seen = [];
  let a = now(); const t0 = Date.now(); let trAt = null, voiceEnd = null, was = false;
  while (Date.now() - t0 < 12000) {
    const st = await talkState(), sp = await speaking();
    if (sp) was = true;
    if (was && !sp && voiceEnd == null) voiceEnd = Date.now() - t0;
    if (st.tr && trAt == null) trAt = Date.now() - t0;
    const done = await p.evaluate(() => __G.talking && __G.talking.done);
    if (done && voiceEnd != null && Date.now() - t0 > Math.max(voiceEnd, trAt || 0) + 900) break;
    await sleep(80);
  }
  seen.push({ line: 1, ...(await talkState()), trAt, voiceEnd });
  if (line1) keep(a, ...label1);
  await p.keyboard.press('Enter');
  a = now();
  await waitFor(() => __G.talking && __G.talking.i === 1 && __G.talking.done && !__G.voiceSpeaking(), 12000, 80);
  await sleep(1300); seen.push({ line: 2, ...(await talkState()) });
  if (line2) keep(a, ...label2);
  if (peekTab) {
    a = now(); await p.keyboard.down('Tab'); await sleep(700); seen.push({ line: 2, peek: true, ...(await talkState()) }); await sleep(1100);
    await p.keyboard.up('Tab'); await sleep(700); keep(a, ...labelPeek);
  }
  await p.keyboard.press('Escape'); await sleep(500);
  log.push({ talk: tag, seen });
  return seen;
}
// ⚙: open the panel (cut), then each click kept: the cursor reaching the control and the switch flipping
async function settings(label, steps) {
  await cursor(true); await clickEl('.gear'); await sleep(500);
  await clickEl('#set [data-tab="help"]'); await sleep(300);
  for (let i = 0; i < steps.length; i++) {
    const l = p.locator(steps[i]).first(), r = await l.boundingBox();
    const a = now(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 12 }); await sleep(250); await l.click(); await sleep(750);
    keep(a, ...(i === 0 ? label : []));
  }
  await p.keyboard.press('Escape'); await sleep(400);
}
const sw = k => `#set .sw[data-k="${k}"]`;

await p.waitForFunction(() => window.__G && window.player && !document.getElementById('loading'), null, { timeout: 180000 });
await p.evaluate(([x, z]) => { player.pos.x = x; player.pos.z = z; }, SPOT); await face(...SIGN, .1);
await p.mouse.move(1100, 600); await cursor(false); await sleep(3500);   // the 駅員さん walks over to her window when you're near
await p.evaluate(() => __REC.start()); await sleep(1500); await p.evaluate(() => __REC.clap()); await sleep(1200);
// warm-up (cut): the first voice of a take lost its start (the recorder hooks the voice player on its first play), so tap once
await readSign('warm-up'); segments.length = 0; log.push({ warmUp: true });
const tStart = now();

// ---- 1 · はじめて: everything once
let c = await readSign('default', ['Settings · default (はじめて): the sign with furigana, romaji, English', 'はじめて', 'sign-default']);
check('Default sign card: furigana, romaji and English, read aloud', c.open && c.furi && c.ro && c.tr && c.voice, JSON.stringify(c));
let t = await talk('default', { line1: true, label1: ['Her line: the English comes in after her voice', '声のあと', 'talk-after'], label2: ['Her question and your replies, all with help', '会話', 'talk-default'] });
check('Default talk: furigana, romaji and English', t[1].furi && t[1].ro && t[1].tr, JSON.stringify(t[1]));
check('Translation "after the voice": shown once she has finished speaking', t[0].trAt != null && t[0].voiceEnd != null && t[0].trAt >= t[0].voiceEnd - 300, JSON.stringify(t[0]));

// ---- 2 · 翻訳 off
await settings(['⚙ 翻訳 (translation): off', '翻訳 オフ'], [sw('trans')]);
check('翻訳 is off', await p.evaluate(() => !__G.UI_SET.trans));
c = await readSign('no-trans', ['Sign: no English, the romaji stays', '', 'sign-no-trans']);
check('Sign card without translation, romaji still there', c.open && !c.tr && c.ro, JSON.stringify(c));
t = await talk('no-trans', { label2: ['Talk: no English', '', 'talk-no-trans'] });
check('Talk without translation', !t[1].tr && t[1].ro, JSON.stringify(t[1]));

// ---- 3 · Japanese only
await settings(['⚙ ローマ字 off, ふりがな off', 'ローマ字・ふりがな オフ'], [sw('romaji'), sw('furi')]);
check('Romaji and furigana off', await p.evaluate(() => !__G.UI_SET.romaji && !__G.UI_SET.furi));
c = await readSign('japanese-only', ['Sign: Japanese only, no reading over 窓口', '', 'sign-japanese-only']);
check('Sign card: no furigana, no romaji, no translation', c.open && !c.furi && !c.ro && !c.tr, JSON.stringify(c));
t = await talk('japanese-only', { label2: ['Talk: Japanese only', '', 'talk-japanese-only'] });
check('Talk: no furigana, no romaji, no translation', !t[1].furi && !t[1].ro && !t[1].tr, JSON.stringify(t[1]));

// ---- 4 · 中文
await settings(['⚙ Preset はじめて, then 中文', '中文'], ['#set .ps button[data-p="hajimete"]', '#lang button[data-l="zh"]']);
check('All help on, Chinese translation', await p.evaluate(() => __G.UI_SET.trans && __G.UI_SET.furi && __G.UI_SET.romaji && __G.lang === 'zh'));
c = await readSign('zh', ['Sign: in Chinese (romaji only comes with English)', '', 'sign-zh']);
check('Sign card: Chinese translation, no romaji', c.open && /[一-鿿]/.test(c.tr) && !c.ro, JSON.stringify(c));
t = await talk('zh', { label2: ['Talk: in Chinese', '', 'talk-zh'] });
check('Talk: Chinese translation', /[一-鿿]/.test(t[1].tr) && !t[1].ro, JSON.stringify(t[1]));

// ---- 5 · すぐ
await settings(['⚙ EN, translation timing: すぐ (right away)', 'すぐ'], ['#lang button[data-l="en"]', '#set .seg[data-k="when"] button[data-v="now"]']);
t = await talk('now', { line1: true, line2: false, label1: ['Her line: the English is there while she speaks', 'すぐ', 'talk-now'] });
check('Translation "right away": shown before her voice ends', t[0].trAt != null && (t[0].voiceEnd == null || t[0].trAt < t[0].voiceEnd - 300), JSON.stringify(t[0]));

// ---- 6 · Tab だけ
await settings(['⚙ Translation timing: Tab だけ', 'Tab だけ'], ['#set .seg[data-k="when"] button[data-v="tab"]']);
t = await talk('tab', { peekTab: true, label2: ['Talk: no English…', '', 'talk-tab'], labelPeek: ['…until you hold Tab', 'Tab', 'talk-tab-peek'] });
check('Tab only: hidden, shown while Tab is held', !t[1].tr && t[2] && t[2].tr, JSON.stringify(t.slice(1)));

// ---- back to the default
await settings(['⚙ Preset はじめて: all the help back', 'はじめて'], ['#set .ps button[data-p="hajimete"]']);
check('Back to the default help', await p.evaluate(() => __G.UI_SET.trans && __G.UI_SET.furi && __G.UI_SET.romaji && __G.UI_SET.when === 'after' && __G.lang === 'en'));
log.push({ clapWall: await p.evaluate(() => __REC.clapWall) });
const audio = await p.evaluate(() => __REC.stop());
fs.writeFileSync(`${OUT}/audio.webm`, Buffer.from(audio, 'base64'));
const capInfo = await finish(); log.push({ capture: capInfo }); console.log('capture', capInfo);
await ctx.close(); await b.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ scene: 'settings', url: URL, recorded: new Date().toISOString(), tStart, chapters, checks, segments, log, consoleErrors: errors }, null, 2));
console.log('done', checks.filter(c => !c.pass).length, 'failed;', errors.length, 'console errors');
