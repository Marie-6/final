"""Builds the public copy of the web deck for GitHub Pages: presentation/index.html + presentation/video/.

    python3 public.py [LIVE_DIR]

LIVE_DIR: a folder with the claude.ai deck's live project/ files (deck.json, slides/*.html), so edits made on
the claude.ai page are kept. Slides not found there come from project/ here.
"""
import json, os, re, shutil, sys, html

HERE = os.path.dirname(os.path.abspath(__file__))
PRES = os.path.dirname(HERE)
LIVE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "project")
LOCAL = os.path.join(HERE, "project")

# claude.ai asset id -> local video file (web-size encodes, all well under GitHub's 100 MB limit)
VIDEOS = {
    "51bd9f4e885783dfa2a54d2c5ee6cdce": "media/web/00-title-ride.mp4",
    "aed4938dfff131e402145f2ebd7af256": "media/web/00-day1-full.mp4",
    "975f2dfa3c8c43d4d8fa9d862171fb5b": "media/00-room-bg.mp4",
    "f21e6532acc4bd90830aea042e4b5bab": "media/01-new-game.mp4",
    "7f6c68be87e91bc3c0f269cb01292c4b": "media/02-ask-way.mp4",
    "802162a5ec43e9228810ebab7c209a9a": "media/03-lesson.mp4",
    "daa04675698d7448a65b76575fab2f16": "media/04-cafe-order.mp4",
    "a935e451d8d56213d798777f47bb084e": "media/05-cafe-customers.mp4",
    "eafa7bc4aac428a3396b44db65c0a769": "media/06-konbini.mp4",
    "732b33920bc3c2e4c69a34650fdc7ae8": "media/07-ramen.mp4",
    "cfdb6ac2d002a398415d7adba2e478a0": "media/08-room.mp4",
    "f2a1119c421e8d8002ec7f2f80a6361d": "media/09-settings.mp4",
    "b4adef03af2c1c44ab1514be23406392": "media/10-vending.mp4",
    # 2026-12-14: sharper title ride, and Day 1 split into one clip per mission (claude.ai's 20 MB clip limit)
    "71366ad776eb61e2ec53aa3d020a37a8": "media/web/00-title-ride.mp4",
    "3224ec9cff1f7d4392f167af8ed5eeee": "media/web/day1-mission1.mp4",
    "f1b90287501727adbd3b6573ea1d0c5a": "media/web/day1-mission2.mp4",
    "2899e18a1c5bc565557f87a31ec43341": "media/web/day1-mission3.mp4",
    "bc7f0939ca9e6f09a2170c91d32ec6a1": "media/web/day1-mission4.mp4",
    "5ba6292cc3e07bad338445c6d2b2e19d": "media/web/day1-mission5.mp4",
    "571290d0601a27e4fd528ed2be6fe01d": "media/web/day1-mission6.mp4",
    "2ce739c43be3858690e59183f42fe2dc": "media/web/day1-mission7.mp4",
}
# pictures added on the claude.ai page -> the same pictures in the repo (paths relative to presentation/)
IMAGES = {
    "771620daa8a306a3895375af7fdb1cde": "../lost-traveler/firstperson/shots/zfight_before.png",
    "d86c81d4c10a0562e3df013b9e17dd21": "../lost-traveler/firstperson/shots/zfight_after.jpg",
}


def read(name):
    for d in (LIVE, LOCAL):
        p = os.path.join(d, name)
        if os.path.exists(p):
            return open(p, encoding="utf-8").read()
    raise FileNotFoundError(name)


USED = []


def video_tag(m):
    attrs = m.group(1)
    blob = re.search(r'data-video="/_blob/([0-9a-f]+)"', attrs).group(1)
    USED.append(VIDEOS[blob])
    src = "video/" + os.path.basename(VIDEOS[blob])
    sound = 'data-video-sound="on"' in attrs
    loop = 'data-video-loop="off"' not in attrs
    alt = re.search(r'alt="([^"]*)"', attrs)
    style = re.search(r'style="([^"]*)"', attrs)
    return (f'<video data-src="{src}" playsinline preload="none"{"" if sound else " muted"}{" loop" if loop else ""}'
            f'{" data-sound" if sound else ""} aria-label="{alt.group(1) if alt else ""}"'
            f' style="{style.group(1) if style else ""}"></video>')


deck = json.loads(read("deck.json"))
sections = []
for sid in deck["order"]:
    s = read(f"slides/{sid}.html")
    s = re.sub(r"<img([^>]*data-video=[^>]*)>", video_tag, s)
    s = re.sub(r'src="/_blob/([0-9a-f]+)"', lambda m: f'src="{IMAGES[m.group(1)]}" alt=""', s)
    s = re.sub(r"<aside>.*?</aside>", "", s, flags=re.S)  # speaker notes stay private to the talk
    assert "/_blob/" not in s, sid
    sections.append(s.strip())

os.makedirs(os.path.join(PRES, "video"), exist_ok=True)
for f in sorted(set(USED)):  # copy only the clips the slides use
    dst = os.path.join(PRES, "video", os.path.basename(f))
    if not os.path.exists(dst) or os.path.getsize(dst) != os.path.getsize(os.path.join(PRES, f)):
        shutil.copyfile(os.path.join(PRES, f), dst)

css = read("deck.css")
font = next(iter(deck["faces"].values()))["href"]
title = html.escape(deck["title"])
page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{font}">
<style>
{css}
/* viewer */
html, body {{ margin: 0; height: 100%; background: #070B14; overflow: hidden; }}
#stage {{ position: absolute; left: 50%; top: 50%; width: 1920px; height: 1080px; transform-origin: 0 0; }}
#stage > section {{ position: absolute; inset: 0; width: 1920px; height: 1080px; overflow: hidden; display: none; }}
#stage > section.slide {{ display: none; }}
#stage > section.on {{ display: flex; }}
#stage > section.cover.on {{ display: block; }}
#bar {{ position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; gap: 8px; align-items: center;
  font: 500 15px 'Zen Maru Gothic', Arial, sans-serif; color: #C5D0E6; background: rgba(14,22,38,0.85); border: 1px solid #34405A;
  border-radius: 24px; padding: 6px 10px; transition: opacity .4s; z-index: 5; }}
#bar.hide {{ opacity: 0; }}
#bar button {{ font: inherit; color: #F3F5F9; background: #1B2740; border: 1px solid #34405A; border-radius: 16px; padding: 6px 14px; cursor: pointer; }}
#bar button:hover {{ border-color: #FFC93C; }}
#n {{ min-width: 64px; text-align: center; }}
.chap {{ cursor: pointer; border-radius: 12px; margin: -6px -10px; padding: 6px 10px; transition: background .2s; }}
.chap:hover {{ background: rgba(255,201,60,0.12); }}
.chap.now {{ background: rgba(255,201,60,0.2); }}
#stage video {{ cursor: pointer; }}
</style>
</head>
<body>
<div id="stage">
{chr(10).join(sections)}
</div>
<div id="bar"><button id="prev" aria-label="Previous slide">&#9664;</button><span id="n"></span><button id="next" aria-label="Next slide">&#9654;</button><button id="snd" aria-label="Sound">Sound off</button><button id="fs" aria-label="Full screen">Full screen</button></div>
<script>
const stage = document.getElementById('stage'), slides = [...stage.children], bar = document.getElementById('bar');
let cur = 0, sound = false;
function fit() {{
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `scale(${{k}}) translate(-50%, -50%)`;
}}
function play(v) {{
  if (!v.src) v.src = v.dataset.src;
  v.muted = !(sound && 'sound' in v.dataset);
  v.currentTime = 0;
  v.play().catch(() => {{ v.muted = true; v.play().catch(() => {{}}); }});
}}
function show(i) {{
  i = Math.max(0, Math.min(slides.length - 1, i));
  slides[cur].classList.remove('on');
  slides[cur].querySelectorAll('video').forEach(v => v.pause());
  cur = i;
  slides[cur].classList.add('on');
  slides[cur].querySelectorAll('video').forEach(play);
  const nx = slides[cur + 1];  // start loading the next slide's video
  if (nx) nx.querySelectorAll('video').forEach(v => {{ if (!v.src) {{ v.src = v.dataset.src; v.preload = 'metadata'; }} }});
  document.getElementById('n').textContent = `${{cur + 1}} / ${{slides.length}}`;
  history.replaceState(null, '', '#' + (cur + 1));
}}
function setSound(on) {{
  sound = on;
  document.getElementById('snd').textContent = on ? 'Sound on' : 'Sound off';
  slides[cur].querySelectorAll('video').forEach(v => {{ v.muted = !(sound && 'sound' in v.dataset); }});
}}
addEventListener('keydown', e => {{
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) {{ e.preventDefault(); show(cur + 1); }}
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {{ e.preventDefault(); show(cur - 1); }}
  else if (e.key === 'Home') show(0);
  else if (e.key === 'End') show(slides.length - 1);
  else if (e.key === 'f') document.documentElement.requestFullscreen?.();
  else if (e.key === 'm') setSound(!sound);
}});
document.getElementById('prev').onclick = () => show(cur - 1);
document.getElementById('next').onclick = () => show(cur + 1);
document.getElementById('snd').onclick = () => setSound(!sound);
document.getElementById('fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
let t; addEventListener('mousemove', () => {{ bar.classList.remove('hide'); clearTimeout(t); t = setTimeout(() => bar.classList.add('hide'), 2500); }});
// chapter lists: a row with an m:ss time next to a video jumps the video there; clicking the video pauses / plays
slides.forEach(s => {{
  const v = s.querySelector('video'); if (!v) return;
  const chaps = [];
  s.querySelectorAll('.row').forEach(r => {{
    const b = r.querySelector(':scope > p.amb > b'), m = b && b.textContent.trim().match(/^(\\d+):(\\d\\d)$/);
    if (!m) return;
    const at = +m[1] * 60 + +m[2];
    chaps.push({{ r, at }});
    r.classList.add('chap'); r.title = 'Jump to ' + b.textContent;
    r.onclick = e => {{ e.stopPropagation(); if (!v.src) v.src = v.dataset.src; v.currentTime = at; v.play().catch(() => {{}}); }};
  }});
  v.onclick = e => {{ e.stopPropagation(); v.paused ? v.play().catch(() => {{}}) : v.pause(); }};
  if (chaps.length) v.addEventListener('timeupdate', () => {{
    let on = null; chaps.forEach(c => {{ if (v.currentTime >= c.at) on = c; }});
    chaps.forEach(c => c.r.classList.toggle('now', c === on));
  }});
}});
addEventListener('resize', fit);
fit();
show((parseInt(location.hash.slice(1)) || 1) - 1);
</script>
</body>
</html>
"""
open(os.path.join(PRES, "index.html"), "w", encoding="utf-8").write(page)
print(len(sections), "slides ->", os.path.join(PRES, "index.html"))
