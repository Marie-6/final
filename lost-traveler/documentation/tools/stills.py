# cut the stills listed in report.json out of the edited video into <dir>/stills/: python3 stills.py <dir> <video>
import json, os, subprocess, sys
d, v = sys.argv[1], sys.argv[2]
r = json.load(open(f'{d}/report.json')); t0 = r['tStart'] - .3
os.makedirs(f'{d}/stills', exist_ok=True)
for s in r.get('stills', []):
    t = max(0, s['t'] - t0 + .2)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', v, '-frames:v', '1', f"{d}/stills/{s['n']}.png"], check=True)
print(len(r.get('stills', [])), 'stills')
