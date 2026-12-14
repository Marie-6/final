# edit a take: trim to the first chapter → end, lay the captured audio in sync, chapter labels at the top centre
import json, subprocess, sys, os
d = sys.argv[1]; title = sys.argv[2]; out = sys.argv[3]
r = json.load(open(f'{d}/report.json'))
FONT = '/System/Library/Fonts/Hiragino Sans GB.ttc'
t0 = r['tStart'] - .3; end = r['chapters'][-1]['t'] + 1.5
os.makedirs(f'{d}/labels', exist_ok=True)
items = [(0, min(3.2, r['chapters'][1]['t'] - t0 - .1), title, 39)]
ch = r['chapters']
for i, c in enumerate(ch[1:-1], 1):
    items.append((c['t'] - t0, min(3.6, ch[i + 1]['t'] - c['t'] - .1), c['en'] + (f"   {c['jp']}" if c['jp'] and c['jp'] not in c['en'] else ''), 33))
f = []
for i, (t, dur, text, size) in enumerate(items):
    open(f'{d}/labels/{i}.txt', 'w').write(text)
    a = f"alpha='if(lt(t,{t}),0,if(lt(t,{t+.25}),(t-{t})/.25,if(lt(t,{t+dur-.3}),1,max(0,({t+dur}-t)/.3))))'"
    f.append(f"drawtext=fontfile='{FONT}':textfile='{d}/labels/{i}.txt':fontsize={size}:fontcolor=white:box=1:boxcolor=0x1D2B4A@0.86:boxborderw=18:x=36:y=h-text_h-45:enable='between(t,{t},{t+dur})':{a}")
vf = ','.join(f) + ',fps=30,format=yuv420p'
# sync: the clapperboard (white frame + beep, before the first chapter) lines the audio up with the video
def series(cmd, key):
    out = subprocess.run(cmd, capture_output=True, text=True).stderr
    rows, t = [], None
    for line in open(f'{d}/sig.txt'):
        if 'pts_time' in line: t = float(line.rsplit(':', 1)[1])
        elif key in line:
            v = line.split('=')[1].strip(); rows.append((t, -999 if 'inf' in v else float(v)))
    return rows
vy = series(['ffmpeg', '-v', 'error', '-y', '-t', f"{r['tStart']}", '-i', f'{d}/capture.mp4', '-vf', f'signalstats,metadata=print:key=lavfi.signalstats.YAVG:file={d}/sig.txt', '-f', 'null', '-'], 'YAVG')
# the flash: the start of the LAST white run before the first chapter (a white loading screen can come first)
runs = [t for i, (t, v) in enumerate(vy) if v > 230 and (i == 0 or vy[i - 1][1] <= 230)]
flash = runs[-1]
ab = series(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/audio.webm', '-af', f'asetnsamples=240,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file={d}/sig.txt', '-f', 'null', '-'], 'RMS')
# the beep: the loudest moment in the first 3 s of sound (the clap comes 1–1.5 s after recording starts; a title's
# train noise can be louder than -20 dB, so a fixed threshold isn't enough), stepped back to where it begins
first = [(t, v) for t, v in ab if t < 3]; tp, peak = max(first, key=lambda r: r[1])
beep = next(t for t, v in first if tp - .3 <= t and v > peak - 4)
off = flash - beep; r['audioSync'] = {'flashVideo': flash, 'beepAudio': beep, 'offset': round(off, 3)}
print('clap: flash', flash, 'beep', beep, 'offset', round(off, 3))
json.dump(r, open(f'{d}/report.json', 'w'), ensure_ascii=False, indent=2)
aoff = t0 - off
cmd = ['ffmpeg', '-y', '-v', 'error', '-ss', f'{t0}', '-i', f'{d}/capture.mp4', '-ss', f'{aoff}', '-i', f'{d}/audio.webm',
       '-t', f'{end - t0}', '-map', '0:v', '-map', '1:a', '-vf', vf, '-c:v', 'libx264', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', '-preset', 'slow',
       '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height', '-of', 'json', out], capture_output=True, text=True).stdout)
