# a tight cut: keep only the segments the recorder marked (report.json "segments": [{a, b, en, jp}], times in the take),
# joined back to back, the sound lined up and faded at each cut, a label at each segment that has one, a still from each.
#   python3 edit-cut.py <dir> "<title>" <out.mp4>
import json, subprocess, sys, os
d = sys.argv[1]; title = sys.argv[2]; out = sys.argv[3]   # title: kept for the same call as edit.py; the first segment's label opens the video
r = json.load(open(f'{d}/report.json')); segs = r['segments']
FONT = '/System/Library/Fonts/Hiragino Sans GB.ttc'
# ---- sync, as in edit.py: the clapperboard (white frame + beep) before the first segment
def series(cmd, key):
    subprocess.run(cmd, capture_output=True, text=True)
    rows, t = [], None
    for line in open(f'{d}/sig.txt'):
        if 'pts_time' in line: t = float(line.rsplit(':', 1)[1])
        elif key in line:
            v = line.split('=')[1].strip(); rows.append((t, -999 if 'inf' in v else float(v)))
    return rows
vy = series(['ffmpeg', '-v', 'error', '-y', '-t', f"{segs[0]['a']}", '-i', f'{d}/capture.mp4', '-vf', f'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file={d}/sig.txt', '-f', 'null', '-'], 'YAVG')
runs = [t for i, (t, v) in enumerate(vy) if v > 230 and (i == 0 or vy[i - 1][1] <= 230)]
flash = runs[-1]
ab = series(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/audio.webm', '-af', f'asetnsamples=240,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file={d}/sig.txt', '-f', 'null', '-'], 'RMS')
first = [(t, v) for t, v in ab if t < 3]; tp, peak = max(first, key=lambda x: x[1])
beep = next(t for t, v in first if tp - .3 <= t and v > peak - 4)
off = flash - beep; r['audioSync'] = {'flashVideo': flash, 'beepAudio': beep, 'offset': round(off, 3)}
os.remove(f'{d}/sig.txt'); print('clap: flash', flash, 'beep', beep, 'offset', round(off, 3))
# ---- the cut
F, labels, T = [], [], 0
for i, s in enumerate(segs):
    a, b = s['a'], s['b']; dur = b - a; fo = max(0, dur - .05)
    F.append(f"[0:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS[v{i}]")
    F.append(f"[1:a]atrim=start={a - off:.3f}:end={b - off:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={fo:.3f}:d=0.05[a{i}]")
    s['out'] = round(T, 2)
    if s.get('en'): labels.append([T, s['en'] + (f"   {s['jp']}" if s.get('jp') and s['jp'] not in s['en'] else '')])
    T += dur
F.append(''.join(f'[v{i}][a{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=1:a=1[vc][ac]')
os.makedirs(f'{d}/labels', exist_ok=True)
items = [[t, 0, txt, 33] for t, txt in labels]   # each label stays until the next one
for k, it in enumerate(items): it[1] = (items[k + 1][0] if k + 1 < len(items) else T) - it[0] - .08
dt = []
for k, (t, dur, text, size) in enumerate(items):
    open(f'{d}/labels/{k}.txt', 'w').write(text)
    al = f"alpha='if(lt(t,{t}),0,if(lt(t,{t+.18}),(t-{t})/.18,if(lt(t,{t+dur-.2}),1,max(0,({t+dur}-t)/.2))))'"
    dt.append(f"drawtext=fontfile='{FONT}':textfile='{d}/labels/{k}.txt':fontsize={size}:fontcolor=white:box=1:boxcolor=0x1D2B4A@0.86:boxborderw=18:x=36:y=h-text_h-45:enable='between(t,{t},{t+dur})':{al}")
F.append('[vc]' + ','.join(dt + ['fps=30', 'format=yuv420p']) + '[vo]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/capture.mp4', '-i', f'{d}/audio.webm', '-filter_complex', ';'.join(F),
                '-map', '[vo]', '-map', '[ac]', '-c:v', 'libx264', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', '-preset', 'slow',
                '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], check=True)
for f in os.listdir(f'{d}/labels'): os.remove(f'{d}/labels/{f}')
os.rmdir(f'{d}/labels')
# ---- a still from each labelled segment (near its end, when the change is on screen)
os.makedirs(f'{d}/stills', exist_ok=True); n = 0
for s in segs:
    if not s.get('still'): continue
    n += 1; t = s['out'] + (s['b'] - s['a']) * .75
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', out, '-frames:v', '1', f"{d}/stills/{n:02d}-{s['still']}.png"], check=True)
json.dump(r, open(f'{d}/report.json', 'w'), ensure_ascii=False, indent=2)
for t, txt in labels: print('%d:%04.1f' % divmod(t, 60), txt)
print('length', round(T, 1), 's,', len(segs), 'segments,', n, 'stills')
