// Make every saved voice line equally loud: each mp3 in sounds/voice/ is set to the same loudness (TARGET LUFS)
// with ffmpeg's two-pass loudnorm, so Inworld and Fish voices, and short and long lines, all play at one volume.
// Usage: node tools/normalize-voices.mjs            (every line)
//        node tools/normalize-voices.mjs a.mp3 ...  (only these files, as fetch-voices.mjs does for new lines)
// Lines already within 0.5 LU of the target are left alone, so running it twice changes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const TARGET = -20, PEAK = -1.5;   // LUFS, true peak (dBTP)
// per-voice adjustment (LU) on top of TARGET, for voices that sound louder or quieter than the meter says
// (けんた's voice, 36897, is brighter than the others: at -20 LUFS it still sounds loud)
export const VOICE_OFFSET = { 'fish-04c8423bad3348ed971e3f3ef62fea08': -2 };
const targetOf = file => TARGET + (VOICE_OFFSET[path.basename(file).replace(/-[0-9a-f]+\.mp3$/, '')] || 0);
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'sounds', 'voice');

const ff = args => { try { return execFileSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw new Error(String(e.stderr).slice(-300)); } };
const ffErr = args => execFileSync('sh', ['-c', 'ffmpeg -hide_banner -nostats "$@" 2>&1', 'sh', ...args], { encoding: 'utf8' });
const rateOf = f => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim();

export function normalizeVoice(file) {
  const T = targetOf(file);
  const m = JSON.parse(ffErr(['-i', file, '-af', `loudnorm=I=${T}:TP=${PEAK}:LRA=11:print_format=json`, '-f', 'null', '-']).match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  const I = +m.input_i;
  if (!isFinite(I) || I < -60 || Math.abs(I - T) < .5) return null;   // silent, or already right
  const tmp = file + '.norm.mp3';
  ff(['-y', '-loglevel', 'error', '-i', file, '-af',
    `loudnorm=I=${T}:TP=${PEAK}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,
    '-ar', rateOf(file), '-ac', '1', '-b:a', '128k', tmp]);
  fs.renameSync(tmp, file);
  return I;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.mp3')).map(f => path.join(dir, f));
  let changed = 0, n = 0;
  for (const f of files) {
    const was = normalizeVoice(f);
    if (was !== null) changed++;
    process.stdout.write(`\r${++n}/${files.length}`);
  }
  console.log(`\nnormalized ${changed} of ${files.length} lines to ${TARGET} LUFS (per-voice offsets: VOICE_OFFSET)`);
}
