// Saves every voice line as an mp3 so the game speaks offline.
//   1. open http://localhost:8000/firstperson/?debug and run in the console:  voiceDownload()   (3699-voice-harvest.js)
//      → downloads voice-lines.json
//   2. node lost-traveler/firstperson/tools/fetch-voices.mjs ~/Downloads/voice-lines.json
// Lines already saved are skipped, so it is cheap to rerun after adding dialogue. The Inworld key comes from
// prototype/key.js (window.INWORLD_KEY = '...'), or the INWORLD_KEY environment variable.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(dir, '..', 'sounds', 'voice');
const manifestPath = path.join(outDir, 'manifest.json');
const listPath = process.argv[2];
if (!listPath) { console.error('usage: node fetch-voices.mjs voice-lines.json'); process.exit(1); }

let key = process.env.INWORLD_KEY || '';
if (!key) try { key = (fs.readFileSync(path.join(dir, '..', '..', 'prototype', 'key.js'), 'utf8').match(/INWORLD_KEY\s*=\s*['"`]([^'"`]+)/) || [])[1] || ''; } catch (e) {}
if (!key) { console.error('No Inworld key: put it in prototype/key.js or set INWORLD_KEY'); process.exit(1); }

const lines = JSON.parse(fs.readFileSync(listPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const todo = lines.filter(l => { const k = `${l.voiceId}|${l.rate}|${l.text}`; return !(manifest[k] && fs.existsSync(path.join(outDir, manifest[k]))); });
console.log(`${lines.length} lines, ${lines.length - todo.length} already saved, ${todo.length} to fetch`);

let done = 0, failed = 0;
async function one(l) {
  const k = `${l.voiceId}|${l.rate}|${l.text}`;
  const file = `${l.voiceId.toLowerCase()}-${crypto.createHash('sha1').update(k).digest('hex').slice(0, 12)}.mp3`;
  for (let tries = 0; tries < 3; tries++) {
    try {
      const r = await fetch('https://api.inworld.ai/tts/v1/voice', {
        method: 'POST',
        headers: { 'Authorization': 'Basic ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: l.text, voiceId: l.voiceId, modelId: 'inworld-tts-2', audioConfig: { audioEncoding: 'MP3', speakingRate: l.rate } }),
      });
      if (!r.ok) throw new Error('Inworld ' + r.status + ' ' + (await r.text()).slice(0, 200));
      fs.writeFileSync(path.join(outDir, file), Buffer.from((await r.json()).audioContent, 'base64'));
      manifest[k] = file;
      process.stdout.write(`\r${++done}/${todo.length}`);
      return;
    } catch (e) {
      if (tries === 2) { failed++; console.error(`\nfailed: ${k}\n  ${e.message}`); }
      else await new Promise(res => setTimeout(res, 1500 * (tries + 1)));
    }
  }
}
const queue = [...todo];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()); }));
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
console.log(`\nsaved ${done}, failed ${failed} → ${path.relative(process.cwd(), outDir)}`);
