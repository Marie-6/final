// ---------------------------------------------------------------- ラーメン 一番: the meal-ticket machine (券売機)
// Like a real one: first you put money in (お金を入れてください), then the buttons you can afford light up
// (ボタンを押してください). A button prints a 食券 and keeps the rest as credit, so you can add 味玉 or 大盛り.
// The おつり lever gives back what's left; walking away does it for you. Money comes out of the がま口 (327-hud.js).
// Then, sitting down at the counter with a ticket puts it on the counter in front of you, the way you hand it over.
// The machine itself is built in 176-build-ramen-shop.js, which calls openTicketMachine().
const TICKET_MENU = [
  { id: 'shoyu', r: [['醤油', 'しょうゆ'], ['ラーメン', '']], ro: 'shōyu rāmen', en: 'Soy-sauce ramen', zh: '酱油拉面', price: 780, yomi: 'ななひゃくはちじゅう', c: '#D8433F' },
  { id: 'miso', r: [['味噌', 'みそ'], ['ラーメン', '']], ro: 'miso rāmen', en: 'Miso ramen', zh: '味噌拉面', price: 850, yomi: 'はっぴゃくごじゅう', c: '#D8433F' },
  { id: 'shio', r: [['塩', 'しお'], ['ラーメン', '']], ro: 'shio rāmen', en: 'Salt ramen', zh: '盐味拉面', price: 780, yomi: 'ななひゃくはちじゅう', c: '#D8433F' },
  { id: 'tonkotsu', r: [['とんこつ', '']], ro: 'tonkotsu (rāmen)', en: 'Pork-bone broth ramen', zh: '豚骨拉面', price: 880, yomi: 'はっぴゃくはちじゅう', c: '#D8433F' },
  { id: 'tsukemen', r: [['つけ', ''], ['麺', 'めん']], ro: 'tsukemen', en: 'Dipping noodles', zh: '蘸面', price: 880, yomi: 'はっぴゃくはちじゅう', c: '#D8433F' },
  { id: 'kaedama', r: [['替', 'か'], ['え', ''], ['玉', 'だま']], ro: 'kaedama', en: 'More noodles for your leftover soup', zh: '加面', price: 150, yomi: 'ひゃくごじゅう', c: '#E8873A' },
  { id: 'gyoza', r: [['餃子', 'ぎょうざ']], ro: 'gyōza', en: 'Gyoza (pan-fried dumplings)', zh: '煎饺', price: 380, yomi: 'さんびゃくはちじゅう', c: '#3C8D5D' },
  { id: 'chahan', r: [['チャーハン', '']], ro: 'chāhan', en: 'Fried rice', zh: '炒饭', price: 600, yomi: 'ろっぴゃく', c: '#3C8D5D' },
  { id: 'raisu', r: [['ライス', '']], ro: 'raisu', en: 'A bowl of rice', zh: '米饭', price: 150, yomi: 'ひゃくごじゅう', c: '#3C8D5D' },
  { id: 'oomori', r: [['大盛', 'おおも'], ['り', '']], ro: 'ōmori', en: 'Large portion (more noodles)', zh: '大份', price: 100, yomi: 'ひゃく', c: '#2F6FB8' },
  { id: 'ajitama', r: [['味玉', 'あじたま']], ro: 'ajitama', en: 'Seasoned soft-boiled egg (topping)', zh: '溏心蛋（配料）', price: 100, yomi: 'ひゃく', c: '#2F6FB8' },
  { id: 'biru', r: [['生', 'なま'], ['ビール', '']], ro: 'nama bīru', en: 'Draft beer', zh: '生啤酒', price: 500, yomi: 'ごひゃく', c: '#C9A030' },
];
const TM = { open: false, credit: 0, tickets: [], printed: [], change: 0, placed: [] };
VERBS.shokken = { r: [['食券', 'しょっけん'], ['を', ''], ['買', 'か'], ['う', '']], ro: 'shokken o kau', en: 'Buy a meal ticket', zh: '买餐券' };

const tmEl = (() => {
  const st = document.createElement('style');
  st.textContent = `
#tm{position:fixed;z-index:5;left:50%;top:50%;transform:translate(-50%,-50%);width:min(620px,calc(100% - 24px));max-height:calc(100% - 170px);overflow:auto;display:none;padding:0 14px 14px;font-family:var(--font)}
#tm.on{display:block}
body:has(#tm.on) #cafePair,body:has(#tm.on) #ramenCap{bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:6}
body:has(#tm.on) #seat{visibility:hidden}
#tm .th{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 -14px 10px;padding:12px 16px 10px;border-bottom:1px solid rgba(255,255,255,.12);background:linear-gradient(90deg,rgba(216,67,63,.28),rgba(216,67,63,0) 60%);border-radius:14px 14px 0 0}
#tm .th b{font-size:24px;font-weight:900}
#tm .th rt{font-size:11px}
#tm .say{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;border-radius:10px;background:#111;color:#7FE07A;font-weight:900;font-size:18px;box-shadow:inset 0 0 0 2px #2A2E36}
#tm .say rt{color:#7FE07A;font-size:9px}
#tm .say small{font-weight:600;font-size:12px;color:#9FB89A}
#tm .say .amt{margin-left:auto;font:700 20px monospace}
#tm .tg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:10px;border-radius:10px;background:linear-gradient(#F1F3F5,#D9DDE2);box-shadow:inset 0 0 0 3px #1D2B4A}
#tm .bt{position:relative;border:0;border-radius:8px;padding:8px 4px 7px;color:#fff;font:900 14px var(--font);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 3px 0 rgba(0,0,0,.25);filter:saturate(.25) brightness(.8);transition:filter .15s,transform .08s}
#tm .bt rt{font-size:8px;color:#FFF3C8}
#tm .bt small{font-weight:700;font-size:12px;color:#FFF6D8}
#tm .bt i{position:absolute;right:6px;top:6px;width:7px;height:7px;border-radius:50%;background:#55606E}
#tm .bt.lit{filter:none}
#tm .bt.lit i{background:#9FE09A;box-shadow:0 0 6px #9FE09A}
#tm .bt.lit:hover{transform:translateY(-1px)}
#tm .bt:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.25)}
#tm .info{min-height:40px;margin:8px 2px 0;font-size:13px;color:#C5D0E6}
#tm .info b{color:#fff;font-size:15px}
#tm .money{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
#tm .money .sp{flex:1}
#tm .tray{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-height:52px;margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.28);box-shadow:inset 0 2px 6px rgba(0,0,0,.4)}
#tm .tray em{font-style:normal;font-size:12px;color:#8E9CB0}
#tm .tk3{padding:6px 16px 6px 18px;--n:6px;color:var(--ink2);font-size:13px;font-weight:900;animation:tmPrint .45s ease-out}
#tm .tk3 small{display:block;font:700 9px var(--latin);letter-spacing:.12em;color:var(--hanko)}
#tm .tk3 rt{font-size:7px}
#tm .coin{padding:6px 12px;border-radius:999px;background:linear-gradient(#E8D27A,#B8962E);color:#3A2A10;font-weight:900;font-size:13px;animation:tmPrint .45s ease-out}
@keyframes tmPrint{0%{transform:translateY(-14px);opacity:0}100%{transform:none;opacity:1}}
#tm .bt .bt-tr{font:600 10px/1.2 var(--latin);color:#FFF3C8}
#tm .thsub{font-size:12px;color:#C5D0E6}
#tm .money-tr{margin:4px 2px 0;font-size:12px;color:#C5D0E6}
#tm .pk{display:none;margin-top:8px;font-size:12px;color:#C5D0E6;text-align:right}
body.no-trans #tm .pk{display:block}
body.peek #tm .pk{visibility:hidden}
#hud .pop.get{color:#9FE09A}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'tm'; el.className = 'glass'; document.body.appendChild(el);
  return el;
})();

const tmEn = () => lang === 'en';
const tmTr = (en, zh) => tmEn() ? en : zh;
function tmSay() {
  // what the machine's little display says right now
  if (TM.printed.length && TM.justPrinted) return [[['食券', 'しょっけん'], ['をお', ''], ['取', 'と'], ['りください', '']], 'shokken o otori kudasai', tmTr('Please take your ticket', '请取走餐券')];
  if (TM.credit <= 0) return [[['お', ''], ['金', 'かね'], ['を', ''], ['入', 'い'], ['れてください', '']], 'okane o irete kudasai', tmTr('Please put in money', '请投入钱')];
  return [[['ボタンを', ''], ['押', 'お'], ['してください', '']], 'botan o oshite kudasai', tmTr('Please press a button', '请按按钮')];
}
// Translations follow the settings (328): with なれてきた or 日本語だけ they hide until you hold Tab, so the panel says so.
// Every English or Chinese bit is a .tr (translation) or .ro (romaji) span, so nothing shows that the settings hide,
// and the separators live inside those spans (no stray "·" when they're hidden).
const TM_SHORT = { shoyu: ['Soy sauce ramen', '酱油拉面'], miso: ['Miso ramen', '味噌拉面'], shio: ['Salt ramen', '盐味拉面'], tonkotsu: ['Pork-bone ramen', '豚骨拉面'],
  tsukemen: ['Dipping noodles', '蘸面'], kaedama: ['Extra noodles', '加面'], gyoza: ['Gyoza', '煎饺'], chahan: ['Fried rice', '炒饭'], raisu: ['Rice', '米饭'],
  oomori: ['Large size', '大份'], ajitama: ['Seasoned egg', '溏心蛋'], biru: ['Draft beer', '生啤酒'] };
const tmT = (en, zh) => `<span class="tr">${tmTr(en, zh)}</span>`;
function tmPaint() {
  const [r, ro, tr] = tmSay();
  tmEl.innerHTML = `
<div class="th"><b>${rubyHTML([['食券', 'しょっけん']])}</b><span class="tr thsub">${tmTr('Meal tickets · buy here, then give the ticket to the cook', '餐券 · 在这里买，再交给厨师')}</span><button class="ibtn" data-x title="${tmTr('Close', '关闭')}">✕</button></div>
<div class="say"><span>${rubyHTML(r)}</span><small><span class="ro">${ro}</span><span class="tr"> · ${tr}</span></small><span class="amt">¥${TM.credit}</span></div>
<div class="tg">${TICKET_MENU.map((m, i) => `<button class="bt${TM.credit >= m.price ? ' lit' : ''}" data-i="${i}" style="background:${m.c}"><i></i><span>${rubyHTML(m.r)}</span><span class="tr bt-tr">${tmTr(...TM_SHORT[m.id])}</span><small>${m.price}円</small></button>`).join('')}</div>
<div class="info">${TM.credit && TM.printed.length ? `<b>${rubyHTML([['おつりを', ''], ['忘', 'わす'], ['れずに', '']])}</b>${tmT(' · don\'t forget your change: press おつり', ' · 别忘了按「おつり」取回零钱')}` : TM.credit ? '' : tmT('The buttons light up once there is enough money in the machine.', '投入足够的钱后，按钮会亮起来。')}</div>
<div class="money">
  <button class="btn ticket" data-in="1000"><span class="tk"></span><span>${rubyHTML([['1000', 'せん'], ['円', 'えん'], ['札', 'さつ'], ['を', ''], ['入', 'い'], ['れる', '']])}</span></button>
  <button class="btn2" data-in="100"><span>${rubyHTML([['100', 'ひゃく'], ['円', 'えん'], ['玉', 'だま'], ['を', ''], ['入', 'い'], ['れる', '']])}</span></button>
  <span class="sp"></span>
  <button class="btn2${TM.credit && TM.printed.length ? ' due' : ''}" data-change><span>${rubyHTML([['おつり', '']])}${tmT(' · change', ' · 找零')}</span></button>
</div>
<div class="money-tr">${tmT('Put in a 1000-yen note or a 100-yen coin', '投入1000日元纸币或100日元硬币')}</div>
<div class="tray">${TM.printed.length || TM.change ? '' : `<em>${tmT('Tickets and change come out here', '餐券和零钱从这里出来')}</em>`}
  ${TM.printed.map(m => `<span class="ticket tk3"><span class="tk"></span><small>食券 · No.${String(m.no).padStart(3, '0')}</small>${rubyHTML(m.r)}</span>`).join('')}
  ${TM.change ? `<span class="coin">${rubyHTML([['おつり', '']])} ${TM.change}円</span>` : ''}</div>
<div class="pk"><kbd>Tab</kbd> ${tmTr('hold for the translation', '按住显示翻译')}</div>`;
}
// hovering a button reads it out: the name, its reading, what it is, the price in words
function tmInfo(m) {
  const box = tmEl.querySelector('.info'); if (!box) return;
  box.innerHTML = `<b>${rubyHTML(m.r)}</b> <span class="ro">${m.ro}</span>${tmT(' · ' + m.en, ' · ' + m.zh)}<br>${rubyHTML([[m.price + '円', m.yomi + 'えん']])}`
    + (TM.credit < m.price ? tmT(` · put in ${m.price - TM.credit} yen more`, ` · 还需投入${m.price - TM.credit}日元`) : '');
}
function openTicketMachine() {
  if (TM.open) return;
  TM.open = true; TM.printed = []; TM.change = 0; TM.justPrinted = false;
  sfxVendOpen(); if (locked()) document.exitPointerLock();
  tmPaint(); tmEl.classList.add('on');
}
function closeTicketMachine() {
  if (!TM.open) return;
  if (TM.credit) tmReturnChange();
  TM.open = false; tmEl.classList.remove('on');
  if (TM.printed.length) toast(`${rubyHTML([['食券', 'しょっけん']])}: ${TM.printed.map(m => rubyHTML(m.r)).join('・')} — ${tmTr('sit at the counter to hand it over', '坐到柜台前交给厨师')}`, 3200);
}
function tmInsert(n) {
  if (yen < n) { toast(tmTr(`Not enough in your wallet (${yen}円)`, `钱包里的钱不够（${yen}日元）`)); return; }
  walletPay(n); TM.credit += n; TM.justPrinted = false; TM.change = 0;
  sfxLevel('ticket'); if (n >= 1000) sfxHiss(0, .5, .05, { f: 1500, q: .8, a: .05 }); else { sfxBell(3800, 0, .04, .25); sfxBell(4200, .08, .03, .2); }
  tmPaint();
}
function tmBuy(m) {
  if (TM.credit < m.price) { tmInfo(m); sfxLevel('ticket'); sfxTone(300, 0, .12, .05, { type: 'square' }); return; }
  TM.credit -= m.price; TM.justPrinted = true;
  const t = { ...m, no: 101 + TM.tickets.length };
  TM.tickets.push(t); TM.printed.push(t);
  // ピッ, then the printer whirs and the ticket drops
  sfxLevel('ticket'); sfxTone(2000, 0, .1, .12); sfxTone(4000, 0, .07, .02);
  sfxTone(180, .12, .5, .03, { type: 'sawtooth', bp: 900, a: .05 }); sfxHiss(.12, .5, .03, { f: 2600, q: 1.2, a: .08 });
  tmPaint();
}
function tmReturnChange() {
  if (!TM.credit) return;
  const c = TM.credit; TM.credit = 0; TM.change = c; TM.justPrinted = false;
  yen += c; hudPaint(); hudPop('.wal', `+${c}<small>円</small>`, 'get');
  sfxLevel('ticket'); for (let i = 0; i < Math.min(6, 1 + c / 100); i++) sfxBell(3400 + Math.random() * 1200, .05 + i * .07, .035, .25);
  if (TM.open) tmPaint();
}
tmEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.x !== undefined) closeTicketMachine();
  else if (b.dataset.in) tmInsert(+b.dataset.in);
  else if (b.dataset.change !== undefined) tmReturnChange();
  else if (b.dataset.i) tmBuy(TICKET_MENU[+b.dataset.i]);
});
['mouseover', 'focusin'].forEach(t => tmEl.addEventListener(t, e => { const b = e.target.closest('.bt'); if (b) tmInfo(TICKET_MENU[+b.dataset.i]); }));
addEventListener('keydown', e => {   // (328-settings.js leaves Esc alone while the machine is open)
  if (!TM.open) return;
  if (e.key === 'Escape') closeTicketMachine();
  const n = +e.key; if (n >= 1 && n <= 9 && !e.repeat) tmBuy(TICKET_MENU[n - 1]);
});
// walking away closes it (and gives you your change)
setInterval(() => { if (TM.open && RAMEN.machine && Math.hypot(player.pos.x - RAMEN.machine.x, player.pos.z - RAMEN.machine.z) > 2.6) closeTicketMachine(); }, 400);

// sitting at the counter with tickets: you put them on the counter in front of you
onSitHooks.push(s => {
  if (!RAMEN.stools || !RAMEN.stools.includes(s)) return;                      // only at the counter (176 lists its stools)
  const fresh = TM.tickets.filter(t => !TM.placed.includes(t));
  if (!fresh.length) return;
  fresh.forEach((t, i) => {
    const tk = canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#F4F1E6'; g.fillRect(0, 0, W, H); g.fillStyle = '#B8322B'; g.fillRect(0, 0, W, 10); canvasText(g, t.r.map(p => p[0]).join(''), W / 2, 36, 20, '#1D2B4A', 900, 'center', W - 12); canvasText(g, `No.${t.no}`, W - 22, 55, 10, '#5A6782', 700); });
    const p = cookSpots(s).ticket(i);                                        // up on the raised ledge, side by side (36985)
    const m = mesh(new THREE.PlaneGeometry(.12, .06), std('#ffffff', { map: tk, roughness: .9 }), p.x, p.y, p.z, scene, false);
    m.rotation.set(-Math.PI / 2, 0, s.yaw + (i - 1) * .12);              // reads the right way up from the stool m.userData.noCollide = true; dynamic.add(m);
    t.mesh = m; TM.placed.push(t);                                          // the cook (36985) picks it up
  });
  toast(`${rubyHTML([['食券', 'しょっけん'], ['を', ''], ['カウンターに', ''], ['置', 'お'], ['きました', '']])}<br><small>${tmTr('You put your ticket on the counter. The cook will come for it.', '你把餐券放在了柜台上。厨师会来取。')}</small>`, 3000);
});
