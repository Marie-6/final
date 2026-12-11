// ---------------------------------------------------------------- vending machine: choose, ガコン, pick it up, drink
const vendEl = document.getElementById('vend'), toastEl = document.getElementById('toast');
let vendOpen = null, toastTimer = 0;
const rubyHTML = r => r.map(([k, rt]) => rt ? `<ruby>${k}<rt>${rt}</rt></ruby>` : k).join('');
function toast(html, ms = 1800) { toastEl.innerHTML = html; toastEl.style.display = 'block'; clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.style.display = 'none', ms); }
function openVend(m) {
  vendOpen = m; sfxVendOpen(); if (locked()) document.exitPointerLock();
  const seen = new Set(), items = [];
  for (const row of m.th.lineup) for (const it of row) { const k = it.id + it.hot; if (!seen.has(k)) { seen.add(k); items.push(it); } }
  m.items = items.slice(0, 9 * 2);
  vendRender(m);
  vendEl.style.display = 'block';
}
// the grid's words: redrawn when the EN / 中文 switch is pressed while the machine is open
function vendRender(m) {
  const en = lang === 'en';
  document.getElementById('vendJp').innerHTML = rubyHTML([['どれにする', ''], ['？', '']]);
  document.getElementById('vendSub').textContent = en ? 'dore ni suru? · Which one? Press a button (1–9)' : '要哪一个？按下按钮（或数字键 1–9）';
  document.getElementById('vendGrid').innerHTML = m.items.map((it, i) => { const d = DRINKS[it.id]; return `<button class="it" data-i="${i}"><img src="${drinkThumb(it.id)}" alt=""><i class="sh"></i><span class="strip ${it.hot ? 'hot' : 'cold'}"><small>${it.hot ? 'あたたか〜い' : 'つめた〜い'}</small>¥${d.price}</span><span class="nm${d.r.map(x => x[0]).join('').length > 6 ? ' long' : ''}">${rubyHTML(d.r)}</span><span class="tr">${en ? d.en : d.zh}</span><span class="pb">${i < 9 ? i + 1 : ''}</span></button>`; }).join('');
  vendLcd(null);
}
document.querySelectorAll('#lang button').forEach(b => b.addEventListener('click', () => { if (vendOpen) vendRender(vendOpen); }));
function closeVend() { vendOpen = null; vendEl.style.display = 'none'; }
document.getElementById('vendClose').onclick = closeVend;
// the small display under the window reads out the drink you point at
function vendLcd(it) {
  const el = document.getElementById('vendLcd'), en = lang === 'en';
  if (!it) { el.innerHTML = `<span class="en">${en ? 'Point at a drink' : '指向一种饮料'}</span><span class="yen">¥ ---</span>`; return; }
  const d = DRINKS[it.id];
  el.innerHTML = `${rubyHTML(d.r)}<span class="ro">${d.ro}</span><span class="en">${en ? d.en : d.zh}</span><span class="yen">¥${d.price}</span>`;
}
['mouseover', 'focusin'].forEach(t => document.getElementById('vendGrid').addEventListener(t, e => { const b = e.target.closest('.it'); if (b && vendOpen) vendLcd(vendOpen.items[+b.dataset.i]); }));
document.getElementById('vendGrid').addEventListener('click', e => { const b = e.target.closest('.it'); if (b && vendOpen) buyDrink(vendOpen, vendOpen.items[+b.dataset.i]); });
addEventListener('keydown', e => {
  if (!vendOpen) return;
  if (e.key === 'Escape') closeVend();
  const n = +e.key; if (n >= 1 && n <= 9 && vendOpen.items[n - 1]) buyDrink(vendOpen, vendOpen.items[n - 1]);
});
function buyDrink(m, it) {
  closeVend();
  const d = DRINKS[it.id];
  if (yen < d.price) { toast(`${rubyHTML([['お', ''], ['金', 'かね'], ['が たりない…', '']])} · ¥${yen}`, 2200); return; }   // as at the konbini register (36988)
  walletPay(d.price);   // 327-hud.js: the wallet drops, with a −¥ pop
  const dm = drinkModel(d); scene.add(dm);
  m.g.updateMatrixWorld();
  const out = m.g.localToWorld(new THREE.Vector3(0, .2, .48)), top = m.g.localToWorld(new THREE.Vector3(0, .75, .48));
  const ss = k => k * k * (3 - 2 * k), seg = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
  const yaw = m.g.rotation.y; dm.rotation.set(Math.PI / 2, 0, 0); dm.rotation.order = 'YXZ'; dm.rotation.y = yaw + Math.PI / 2;
  toast(`¥${d.price} … <b>ガコン！</b>`, 1400);
  sfxBuy();   // 3690-sound-effects.js
  diaryNote('drink', it.id);   // 3406-diary-log.js
  playAnim(2.0, k => {
    const f = seg(k, .15, .4);                                          // it drops into the tray and settles
    dm.visible = k > .15;
    dm.position.lerpVectors(top, out, f * f); dm.position.y += f >= 1 ? Math.abs(Math.sin(seg(k, .4, .5) * Math.PI)) * .03 : 0;
    const p = ss(seg(k, .6, 1));                                        // you reach down and pick it up
    if (p > 0) {
      camera.updateMatrixWorld();
      const hand = camera.localToWorld(new THREE.Vector3(.17, -.15 - dm.userData.h * .35, -.45));
      dm.scale.setScalar(1 - .3 * p);
      dm.position.lerpVectors(out, hand, p); dm.rotation.x = Math.PI / 2 * (1 - p); dm.rotation.y = (yaw + Math.PI / 2) * (1 - p) + player.yaw * p;
    }
  }, () => { scene.remove(dm); holdDrink(d, it.hot); if (goalStep === goalAt('jihanki')) goalReach(goalAt('school2'));   // 329: day 2's first mission
    toast(`${rubyHTML(d.r)} ${it.hot ? '(あたたか〜い)' : '(つめた〜い)'}`, 2200); });
}
function holdDrink(d, hot) {
  if (!camera.parent) scene.add(camera);
  const hg = new THREE.Group(); hg.position.set(.2, -.2, -.45); camera.add(hg);
  const dm = drinkModel(d); dm.scale.setScalar(.7); dm.position.y = -dm.userData.h * .35; hg.add(dm); hg.position.set(.17, -.15, -.45);
  holding = { g: hg, drink: d, hot };
}

function toggleSeat() {
  if (vendOpen) return;
  if (seatAnim || actAnim) return;
  const sa = seated && seatedActs.find(a => a.when());
  if (sa) sa.act(); else if (seated) standUp();
  else if (seatTarget) seatTarget.seat ? sitDown(seatTarget.seat) : seatTarget.act();
  else if (holding) drink();
}
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'e' && !e.repeat) toggleSeat(); });
seatBtn.addEventListener('click', toggleSeat);
function findTarget() {
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  let best = null, bd = 99;
  const consider = (x, z, reach, t) => {
    if (Math.abs(((t.seat || t).y || 0) - player.fy) > 1.5) return;          // on another floor (the platform, the street)
    const dx = x - player.pos.x, dz = z - player.pos.z, d = Math.hypot(dx, dz);
    if (d > reach) return;
    const dot = d > .01 ? (dx * fx + dz * fz) / d : 1;
    if (d > .35 && dot < .55) return;                                          // it has to be roughly in front of you
    const score = d * (1.6 - dot);                                             // closer and more straight ahead wins
    if (score < bd) { best = t; bd = score; }
  };
  for (const s of seats) if (!s.when || s.when()) consider(s.x, s.z, 1.5, { seat: s });
  for (const a of actions) if (!a.when || a.when()) consider(a.x, a.z, a.reach, a);
  return best;
}
function updateSeatPrompt() {
  seatTarget = seated || seatAnim || actAnim ? null : findTarget();
  const sa = seated && seatedActs.find(a => a.when());
  const key = sa ? sa.word() : seated ? 'tatsu' : seatTarget ? (seatTarget.seat ? 'suwaru' : seatTarget.word()) : holding && !actAnim ? (holding.food ? 'taberu' : 'nomu') : '';
  const v = VERBS[key], en = lang === 'en';
  const label = v ? `<kbd>E</kbd><span class="v"><b>${paperRuby(v.r)}</b><small>${en ? `<span class="ro">${v.ro} · </span>${v.en}` : v.zh}</small></span>` : '';   // bottom-center action pill (index.html)
  if (label !== seatLabel) { seatLabel = label; seatBtn.innerHTML = label; }
  seatBtn.style.display = label && !seatAnim && !actAnim ? 'block' : 'none';
  document.body.classList.toggle('can-use', !!label && !seated);
}

