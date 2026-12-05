// Voice helper: makes a voice line the moment the game needs one that isn't saved in sounds/voice/
// (mostly your own lines with a new passport name, which use a Fish Audio voice: Fish refuses requests from a web page).
//   node lost-traveler/firstperson/tools/voice-helper.mjs          → runs on http://127.0.0.1:8001 while you play
//   node lost-traveler/firstperson/tools/voice-helper.mjs --save   → moves the lines it made into sounds/voice/ (offline, commit them)
// Keys come from prototype/key.js (INWORLD_KEY, FISH_KEY), as in fetch-voices.mjs; they never reach the browser.
// New lines are kept in .voice-cache/ at the repo root, OUTSIDE lost-traveler/: the live-refresh server reloads the page
// when anything in lost-traveler/ changes, so saving there mid-game would reload it. 364-voice.js asks this helper first
// for any line with no saved recording, and falls back to the recorded sentences of the line when it isn't running.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { normalizeVoice } from './normalize-voices.mjs';

const PORT = 8001;
const ORIGINS = ['http://localhost:8000', 'http://127.0.0.1:8000'];   // only the game may ask
const dir = path.dirname(fileURLToPath(import.meta.url));
const voiceDir = path.join(dir, '..', 'sounds', 'voice');
const cacheDir = path.join(dir, '..', '..', '..', '.voice-cache');
const cacheManifest = path.join(cacheDir, 'manifest.json');
const readJson = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return {}; } };
const keyFile = (() => { try { return fs.readFileSync(path.join(dir, '..', '..', 'prototype', 'key.js'), 'utf8'); } catch (e) { return ''; } })();
const keyOf = name => process.env[name] || (keyFile.match(new RegExp(name + '\\s*=\\s*[\'"`]([^\'"`]+)')) || [])[1] || '';
const inworldKey = keyOf('INWORLD_KEY'), fishKey = keyOf('FISH_KEY');
const fileFor = k => `${k.split('|')[0].toLowerCase()}-${crypto.createHash('sha1').update(k).digest('hex').slice(0, 12)}.mp3`;   // same names as fetch-voices.mjs

// --save: copy the cached lines into sounds/voice/ and its manifest, then empty the cache
if (process.argv.includes('--save')) {
  const cache = readJson(cacheManifest), main = readJson(path.join(voiceDir, 'manifest.json'));
  let n = 0;
  for (const [k, f] of Object.entries(cache)) {
    if (!fs.existsSync(path.join(cacheDir, f))) continue;
    fs.copyFileSync(path.join(cacheDir, f), path.join(voiceDir, f)); main[k] = f; n++;
  }
  fs.writeFileSync(path.join(voiceDir, 'manifest.json'), JSON.stringify(main, null, 1));
  fs.rmSync(cacheDir, { recursive: true, force: true });
  console.log(`moved ${n} lines into sounds/voice/`);
  process.exit(0);
}
if (!inworldKey && !fishKey) { console.error('No keys: put INWORLD_KEY / FISH_KEY in prototype/key.js'); process.exit(1); }
fs.mkdirSync(cacheDir, { recursive: true });
const cache = readJson(cacheManifest);

async function make(voiceId, rate, text, out) {
  fs.mkdirSync(cacheDir, { recursive: true });   // --save deletes the folder, maybe while this helper is still running
  if (voiceId.startsWith('fish-')) {
    if (!fishKey) throw new Error('no FISH_KEY');
    const r = await fetch('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + fishKey, 'Content-Type': 'application/json', 'model': 's2.1-pro-free' },
      body: JSON.stringify({ text: text.replace(/\s+/g, ''), reference_id: voiceId.slice(5), format: 'mp3' }),   // spaces make Fish pause mid-sentence
    });
    if (!r.ok) throw new Error('Fish ' + r.status + ' ' + (await r.text()).slice(0, 200));
    const mp3 = Buffer.from(await r.arrayBuffer());
    if (Math.abs(rate - 1) < .01) fs.writeFileSync(out, mp3);
    else {   // Fish's free model has no speed control: ffmpeg slows it
      const tmp = out + '.src.mp3'; fs.writeFileSync(tmp, mp3);
      try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-filter:a', `atempo=${Math.max(.5, rate)}`, out]); }
      finally { fs.rmSync(tmp, { force: true }); }
    }
  } else {
    if (!inworldKey) throw new Error('no INWORLD_KEY');
    const r = await fetch('https://api.inworld.ai/tts/v1/voice', {
      method: 'POST',
      headers: { 'Authorization': 'Basic ' + inworldKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceId, modelId: 'inworld-tts-2', audioConfig: { audioEncoding: 'MP3', speakingRate: rate } }),
    });
    if (!r.ok) throw new Error('Inworld ' + r.status + ' ' + (await r.text()).slice(0, 200));
    fs.writeFileSync(out, Buffer.from((await r.json()).audioContent, 'base64'));
  }
  normalizeVoice(out);
}

const pending = new Map();   // the same line asked twice (prefetch, then speak) is made once
function line(voiceId, rate, text) {
  const k = `${voiceId}|${rate}|${text}`;
  if (cache[k] && fs.existsSync(path.join(cacheDir, cache[k]))) return Promise.resolve(path.join(cacheDir, cache[k]));
  if (!pending.has(k)) {
    const file = fileFor(k);
    const p = make(voiceId, rate, text, path.join(cacheDir, file)).then(() => {
      for (const c of Object.keys(cache)) if (!fs.existsSync(path.join(cacheDir, cache[c]))) delete cache[c];   // lines already moved by --save
      cache[k] = file; fs.writeFileSync(cacheManifest, JSON.stringify(cache, null, 1));
      console.log('made', voiceId.slice(0, 13), rate, text);
      return path.join(cacheDir, file);
    }).finally(() => pending.delete(k));
    pending.set(k, p);
  }
  return pending.get(k);
}

http.createServer((req, res) => {
  const origin = req.headers.origin || '';
  if (ORIGINS.includes(origin)) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); }
  if (req.method === 'OPTIONS') return res.end();
  if (req.method !== 'POST' || req.url !== '/voice' || !ORIGINS.includes(origin)) { res.statusCode = 404; return res.end(); }
  let body = '';
  req.on('data', d => { body += d; if (body.length > 4000) req.destroy(); });
  req.on('end', async () => {
    try {
      const { voiceId, rate, text } = JSON.parse(body);
      if (typeof voiceId !== 'string' || typeof text !== 'string' || !(rate > 0 && rate <= 2) || !text.trim() || text.length > 300) throw new Error('bad request');
      const file = await line(voiceId, rate, text);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.end(fs.readFileSync(file));
    } catch (e) {
      console.error('failed:', e.message);
      res.statusCode = 500; res.end(e.message);
    }
  });
}).listen(PORT, '127.0.0.1', () => console.log(`voice helper on http://127.0.0.1:${PORT}  (${Object.keys(cache).length} lines cached)`));
