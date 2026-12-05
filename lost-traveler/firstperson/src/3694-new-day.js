// ---------------------------------------------------------------- a new day: you sleep, and wake up in the morning
// The diary's おやすみなさい (3407 diaryEndDay) fades to night, then calls newDayMorning(): the next day starts
// (gameDay +1, 3271; kept in the save, 3693), the time turns to 朝, and you wake up lying in your bed in room 201,
// sit up and stand beside it while a card shows 「2日目 · DAY 2」 and you hear おはようございます.
const dayCardEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#dayCard{position:fixed;inset:0;z-index:40;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .8s ease}
#dayCard.on{opacity:1}
#dayCard .cd{min-width:260px;padding:18px 34px 16px;text-align:center;border-radius:16px;background:var(--glass-hi);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--keyline),var(--lift),inset 0 4px 0 var(--sun);font-family:var(--font);color:#fff;transform:translateY(8px);transition:transform .8s ease}
#dayCard.on .cd{transform:none}
#dayCard .n{display:block;font:900 44px/1.25 var(--font);letter-spacing:.08em}
#dayCard .n rt{font-size:12px;color:var(--sun)}
#dayCard .e{display:block;margin-top:2px;font:900 13px var(--font);letter-spacing:.3em;color:var(--sun)}
#dayCard .m{display:block;margin-top:10px;font:700 15px var(--font);color:#C5D0E6}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'dayCard'; el.innerHTML = '<div class="cd"><span class="n"></span><span class="e"></span><span class="m"></span></div>';
  document.body.appendChild(el); return el;
})();
function dayCardShow() {
  const en = lang === 'en', n = gameDay;
  dayCardEl.querySelector('.n').innerHTML = `${n}<ruby>日目<rt>にちめ</rt></ruby>`;
  dayCardEl.querySelector('.e').textContent = en ? `DAY ${n}` : `第${n}天`;
  dayCardEl.querySelector('.m').innerHTML = `<ruby>朝<rt>あさ</rt></ruby> · ${en ? 'Morning in みなと' : 'みなと的早晨'}`;
  dayCardEl.classList.add('on');
  setTimeout(() => dayCardEl.classList.remove('on'), 3400);
}
function newDayMorning(night) {
  gameDay++;
  if (!params.get('t')) setTime('asa');
  if (typeof goalPaint === 'function') goalPaint();
  const R = ROOM201, b = R.bed, fl = (R.FY || 2.85) + .15;
  if (b) {   // in bed on your back, head by the pillows, looking at the ceiling
    if (seated) seated = null;
    player.pos.set(-17.3, 0, b.z); player.fy = fl; player.yaw = -Math.PI / 2; player.pitch = 1.35; eyeY = .68;
  }
  night.classList.remove('on');
  setTimeout(dayCardShow, 600);
  if (!b) return;
  setTimeout(() => {   // sit up, swing round, stand beside the bed
    const a = player.pos.clone(), c = new THREE.Vector3(-16.6, 0, b.z - 1.0), y0 = player.yaw, y1 = angleTo(y0, -Math.PI / 2);
    playAnim(2.6, k => {
      const up = r201Ease(r201Seg(k, 0, .45)), out = r201Ease(r201Seg(k, .35, 1));
      player.pitch = 1.35 + (0 - 1.35) * up; eyeY = .68 + (1.15 - .68) * up + (1.62 - 1.15) * out;
      player.pos.lerpVectors(a, c, out); player.yaw = y0 + (y1 - y0) * out;
    }, () => { eyeY = 1.62; player.pitch = 0; });
    speak('おはようございます', 'narr');
    if (goalStep === goalAt('day1done')) setTimeout(() => goalReach(goalAt('jihanki')), 2800);   // 329: today's first mission
    toast(`<b>おはようございます！</b> · ${lang === 'en' ? 'ohayō gozaimasu · Good morning!' : '早上好！'}`, 3000);
  }, 2600);
}
