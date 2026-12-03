// ---------------------------------------------------------------- the cook (大将) of ラーメン 一番 (the shop: 176, the 券売機: 361)
// He works at the stockpots inside the L counter. Walk in and he calls いらっしゃいませ！ Sit at the counter with your
// 食券 (361 puts them in front of you) and he comes over, takes them and says your order back (醤油ラーメンですね！).
// A moment at the pots, then he brings the bowl (and the gyoza, rice, beer…) and sets it in front of you: お待たせしました！
// Press E to eat (いただきます, a few bites, ごちそうさまでした). Leave and he calls ありがとうございました！ and clears up.
// His lines show as a caption low on the screen, like the café pair's (368987).
VOICES.taisho = 'Satoshi'; BUILTIN_VOICE.taisho = { like: /otoya|hattori|ichiro|keita|male/i, pitch: .82 };   // 364-voice.js
VERBS.taberu = { r: [['食', 'た'], ['べる', '']], ro: 'taberu', en: 'Eat', zh: '吃' };

// what the menu buttons are called when he reads them back (the ticket's own name, as written on the 券売機)
const COOK_LINES = {
  irasshai: { jp: 'いらっしゃいませ！', ro: 'Irasshaimase!', en: 'Welcome!', zh: '欢迎光临！' },
  wait: { jp: '{少々|しょうしょう} お{待|ま}ちください。', ro: 'Shōshō omachi kudasai.', en: 'Just a moment, please.', zh: '请稍等。' },
  omatase: { jp: 'お{待|ま}たせしました！', ro: 'Omatase shimashita!', en: 'Sorry to keep you waiting!', zh: '让您久等了！' },
  itadaki: { who: 'me', jp: 'いただきます。', ro: 'Itadakimasu.', en: '(Said before eating.) Thank you for the food.', zh: '我开动了。' },
  gochiso: { who: 'me', jp: 'ごちそうさまでした。', ro: 'Gochisōsama deshita.', en: '(Said after eating.) That was delicious, thank you.', zh: '我吃好了，谢谢款待。' },
  arigato: { jp: 'ありがとうございました！ またどうぞ！', ro: 'Arigatō gozaimashita! Mata dōzo!', en: 'Thank you very much! Come again!', zh: '非常感谢！欢迎再来！' },
};
// "…ですね！": one line per dish, so the voice harvest (3699) can make each of them ahead of time
const cookOrderLine = names => {
  const jp = `はい、${names.map(m => m.r.map(([k, f]) => f ? `{${k}|${f}}` : k).join('')).join('と ')}ですね！`;
  return { jp, ro: `Hai, ${names.map(m => m.ro.split(',')[0]).join(' to ')} desu ne!`, en: `Okay: ${names.map(m => m.en.split(',')[0].split(' (')[0]).join(' and ')}, right?`, zh: `好的，${names.map(m => m.zh.split('，')[0]).join('和')}，对吧！` };
};
const RAMEN_COOK_TALKS = [
  { who: 'taisho', lines: [COOK_LINES.irasshai, COOK_LINES.wait, COOK_LINES.omatase, COOK_LINES.arigato, ...TICKET_MENU.map(m => cookOrderLine([m]))] },
  { who: 'me', lines: [COOK_LINES.itadaki, COOK_LINES.gochiso] },
];

// ---- the caption, low on the screen
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
#ramenCap{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 128px);z-index:3;pointer-events:none;opacity:0;
  transform:translate(-50%,6px);transition:opacity .3s,transform .3s;max-width:min(560px,calc(100% - 32px));
  background:rgba(16,24,42,.62);-webkit-backdrop-filter:blur(8px) saturate(1.1);backdrop-filter:blur(8px) saturate(1.1);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);color:#fff;border-radius:12px;padding:5px 16px 7px;font:700 16px var(--font);text-align:center}
#ramenCap.on{opacity:1;transform:translate(-50%,0)}
#ramenCap b{display:block;font-size:10px;font-weight:700;opacity:.75;letter-spacing:.06em;margin-bottom:1px}
#ramenCap b::before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#D8553F;margin-right:6px;vertical-align:1px}
#ramenCap.me b::before{background:#9FE09A}
#ramenCap small{display:block;font-size:11px;font-weight:600;opacity:.75;margin-top:1px}
#ramenCap rt{font-size:9px;opacity:.8}
body.shot #ramenCap{display:none}
` }));
const ramenCapEl = Object.assign(document.createElement('div'), { id: 'ramenCap' });
document.body.appendChild(ramenCapEl);
const COOK_NAME = { taisho: { jp: '{大将|たいしょう}', en: 'The cook', zh: '老板' }, me: { jp: 'わたし', en: 'You', zh: '我' } };
let ramenCapT = 0, ramenCapSayT = 0;
function cookSay(l) {
  const who = l.who || 'taisho', N = COOK_NAME[who], rb = s => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
  ramenCapEl.className = who;
  ramenCapEl.innerHTML = `<b>${rb(N.jp)} · ${lang === 'en' ? N.en : N.zh}</b>${rb(l.jp)}<small>${lang === 'en' ? `<span class="ro">${l.ro} · </span><span class="tr">${l.en}</span>` : `<span class="tr">${l.zh}</span>`}</small>`;
  const est = voiceClean(l.jp).length * .13;
  ramenCapT = est + 2.2; ramenCapSayT = est;
  speak(l.jp, who, undefined, ms => { if (ms) { ramenCapSayT = ms / 1000; ramenCapT = ms / 1000 + 2.2; } });
}

// ---- the cook: a black T-shirt, an indigo apron and a white towel tied round his head
const COOK3D = makePerson3d({ skin: '#EBC3A0', hair: '#26211E', shirt: '#2B2C31', apron: '#24345A', apronLogo: '#F2E8D4', pants: '#26282E', shoes: '#1C1C1E', scale: 1.02 });
{ const head = COOK3D.rig.neck.children.find(c => c.isGroup), towel = new THREE.MeshStandardMaterial({ color: '#F4F2EC', roughness: .9 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(.158, .03, 8, 32), towel); band.rotation.x = Math.PI / 2 - .25; band.position.set(0, .085, -.01); head.add(band);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), towel); knot.position.set(0, .12, -.15); knot.scale.set(1.3, .8, .8); head.add(knot);
  for (const m of [band, knot]) { m.userData.noCollide = true; dynamic.add(m); } }
scene.add(COOK3D.root);
COOK3D.root.visible = false;   // until the shop is built

// ---- what he serves: a ramen bowl (176's ramenBowl), gyoza, fried rice, a bowl of rice, a beer
const COOK_BROTH = { shoyu: 'shoyu', miso: 'miso', shio: 'tonkotsu', tonkotsu: 'tonkotsu', tsukemen: 'shoyu' };
function cookDish(id) {
  const g = new THREE.Group(), white = std('#FBF8F1', { roughness: .3 });
  const plate = r => cyl(r, r - .015, .015, white, 0, .008, 0, 24, g, false);
  let food = [];
  if (COOK_BROTH[id]) {
    const b = ramenBowl(g, 0, 0, 0, COOK_BROTH[id], true);
    food = b.children.slice(2, -2);                       // soup and toppings (not the bowl, not the chopsticks)
    g.userData.soup = food[0];
  } else if (id === 'gyoza') {
    plate(.12);
    for (let i = 0; i < 5; i++) { const d = mesh(new THREE.SphereGeometry(.03, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#D9A55A', { roughness: .5 }), -.07 + i * .035, .015, 0, g, false); d.scale.set(.6, .75, 1.15); d.rotation.y = .25; food.push(d); }
  } else if (id === 'chahan') {
    plate(.12);
    const d = mesh(new THREE.SphereGeometry(.08, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#E0B660', { roughness: .8 }), 0, .015, 0, g, false); d.scale.y = .6; food.push(d);
    for (let i = 0; i < 8; i++) food.push(box(.012, .006, .012, std(i % 2 ? '#6FB040' : '#C8322B'), Math.cos(i) * .045, .05, Math.sin(i * 1.7) * .045, g, false));
  } else if (id === 'raisu') {
    cyl(.065, .04, .06, std('#ffffff', { map: ramenTex().bowl, roughness: .3 }), 0, .03, 0, 18, g, false);
    const d = mesh(new THREE.SphereGeometry(.06, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#F7F5EE', { roughness: .8 }), 0, .05, 0, g, false); d.scale.y = .55; food.push(d);
  } else if (id === 'biru') {
    mesh(new THREE.CylinderGeometry(.042, .04, .15, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#EAF4F8', transparent: true, opacity: .25, roughness: .05, depthWrite: false, side: THREE.DoubleSide }), 0, .075, 0, g, false);
    const beer = cyl(.039, .037, .12, std('#E8A92E', { roughness: .2 }), 0, .062, 0, 16, g, false);
    const foam = cyl(.04, .04, .03, std('#FBF7EC', { roughness: .9 }), 0, .135, 0, 16, g, false);
    const h = mesh(new THREE.TorusGeometry(.03, .007, 8, 16, Math.PI), std('#EAF4F8', { transparent: true, opacity: .5 }), .045, .075, 0, g, false); h.rotation.z = -Math.PI / 2;
    food = [foam]; g.userData.beer = beer;                                   // the beer goes down as you drink
  } else if (id === 'ajitama' || id === 'solo-egg') {
    plate(.07);
    for (const x of [-.022, .022]) { const e = mesh(new THREE.SphereGeometry(.024, 12, 8), std('#F7F1E2'), x, .03, 0, g, false); e.scale.set(1, .75, 1.25); const y = mesh(new THREE.CircleGeometry(.012, 12), std('#E8902A', { roughness: .3 }), x, .049, 0, g, false); y.rotation.x = -Math.PI / 2; food.push(e, y); }
  } else return null;                                     // 替え玉 and 大盛り go into the bowl, not on their own plate
  g.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });
  g.userData.food = food;
  return g;
}

// ---- where he stands to serve each counter stool, and where the dishes go in front of it
function cookSpots(s) {
  const kxA = RAMEN.fx + 3.6, kz = RAMEN.za + 2.2, F = .16;
  const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);                       // from the stool toward the counter
  const along = [-fz, fx];                                                  // side by side along the counter
  const stand = Math.abs(fz) > .5
    ? [Math.min(Math.max(s.x, kxA + .45), RAMEN.xb - 1.0), kz - .75, 0]     // the long leg: across the work table, facing you
    : [kxA + .4, Math.min(Math.max(s.z, RAMEN.za + .95), kz - .6), -Math.PI / 2];   // the short leg: facing you across it
  const put = i => { const o = [0, .27, -.27, .5][i] || 0; return new THREE.Vector3(s.x + fx * .55 + along[0] * o, F + .92, s.z + fz * .55 + along[1] * o); };
  return { stand, put };
}

function placeRamenCook() {
  const P = COOK3D, kxA = RAMEN.fx + 3.6, kz = RAMEN.za + 2.2, F = .16;
  const home = [kxA + 1.85, kz - 1.0, Math.PI], boiler = [kxA + 3.25, kz - 1.0, Math.PI];
  P.root.position.set(home[0], F, home[1]); P.root.rotation.y = home[2]; P.root.visible = true; P.speed = 1.2;
  const S = { inside: false, order: null, phase: '', t: 0, served: [], bites: 0, eating: false, idleT: 4, carry: null };
  RAMEN.cook = S;
  const arrived = () => !P.target || !P.path.length && Math.hypot(P.target.x - P.root.position.x, P.target.y - P.root.position.z) < .03;
  const go = spot => P.goTo(...spot);
  const clearServed = () => { for (const d of S.served) scene.remove(d); S.served = []; S.bites = 0; S.eating = false; };

  // the E key while seated (360): eat, as long as there is something left in front of you
  seatedActs.push({
    when: () => S.served.length && S.bites < 4 && RAMEN.stools.includes(seated.seat) && S.servedAt === seated.seat,
    word: () => 'taberu',
    act: () => {
      if (S.bites === 0) cookSay(COOK_LINES.itadaki);
      S.bites++;
      sfxLevel('ticket'); sfxHiss(0, .35, .05, { f: 900, q: .8 }); sfxHiss(.42, .3, .04, { f: 1100, q: .8 });   // ずるずる
      for (const d of S.served) {
        const br = d.userData.beer; if (br) { const k = 1 - S.bites / 4; br.scale.y = Math.max(.02, k); br.position.y = .002 + .06 * k; br.visible = k > 0; }
        const food = d.userData.food, n = Math.ceil(food.length * S.bites / 4);
        if (d.userData.soup) { d.userData.soup.position.y = .085 - S.bites * .012; food.slice(1).forEach((m, i) => { m.visible = i >= n - 1 && S.bites < 4; }); }
        else food.forEach((m, i) => { m.visible = i >= n && S.bites < 4; });
      }
      if (S.bites === 4) setTimeout(() => { cookSay(COOK_LINES.gochiso); S.thank = 3.2; }, 900);
      const p0 = player.pitch, pe = Math.min(p0, -.4);                       // lean in over the bowl, and stay looking at it
      playAnim(.9, k => { player.pitch = p0 + (pe - p0) * Math.min(1, k * 2) - Math.sin(k * Math.PI) * .18; }, () => {});
    },
  });

  people3dStage.push(dt => {
    ramenCapT -= dt; ramenCapSayT -= dt;
    ramenCapEl.classList.toggle('on', ramenCapT > 0 && !SHOT && !talking);
    const inside = inRamen(player.pos.x, player.pos.z);
    // in and out of the door
    if (inside && !S.inside) { S.inside = true; setTimeout(() => { if (S.inside) { cookSay(COOK_LINES.irasshai); P.act('nod'); } }, 600); }
    if (!inside && S.inside) {
      S.inside = false;
      if (S.served.length || S.order) cookSay(COOK_LINES.arigato);
      clearServed(); if (S.carry) { P.root.remove(S.carry.g); S.carry = null; }
      S.order = null; S.phase = ''; go(home);
    }
    // after ごちそうさまでした
    if (S.thank && (S.thank -= dt) <= 0) { S.thank = 0; cookSay(COOK_LINES.arigato); P.act('bow'); }
    // tickets on the counter in front of you: he comes to take them
    if (!S.order && seated && RAMEN.stools.includes(seated.seat)) {
      const fresh = TM.placed.filter(t => !t.taken);
      if (fresh.length) {
        fresh.forEach(t => { t.taken = true; });
        S.order = { seat: seated.seat, items: fresh }; S.phase = 'take';
        if (S.served.length && S.bites >= 4) clearServed();   // a new order: the empty bowls go
        const sp = cookSpots(seated.seat).stand; P.goTo(sp[0], sp[1], sp[2]);
      }
    }
    const O = S.order;
    if (O && S.phase === 'take' && arrived()) {
      S.phase = 'took'; S.t = 0; P.act('offer');
      setTimeout(() => {
        for (const t of O.items) if (t.mesh) { scene.remove(t.mesh); t.mesh = null; }
        sfxCloth(0, .2, .25);
        cookSay(cookOrderLine(O.items));
      }, 700);
    } else if (O && S.phase === 'took' && (S.t += dt) > 3.4) {
      S.phase = 'cook'; S.t = 0; cookSay(COOK_LINES.wait); go(boiler);
    } else if (O && S.phase === 'cook' && arrived()) {
      // at the noodle boiler, then the pots: the noodles go in, the soup goes on
      S.t += dt;
      if (S.t > 2.5 && !S.atPots) { S.atPots = true; go(home); }
      if (S.t > 6.5) {
        S.atPots = false; S.phase = 'bring';
        const ids = O.items.map(t => t.id), main = ids.find(id => COOK_BROTH[id]);
        const extra = ids.filter(id => !COOK_BROTH[id] && (id !== 'ajitama' || !main));          // with a ramen, the 味玉 goes in the bowl
        // just 替え玉 or 大盛り on their own: a bowl of noodles in soup all the same
        const list = main ? [main, ...extra] : extra.some(id => ['gyoza', 'chahan', 'raisu', 'biru', 'ajitama'].includes(id)) ? extra : ['shoyu'];
        const dishes = [...new Set(list)].map(cookDish).filter(Boolean);
        const g = new THREE.Group(); g.position.set(0, .98, .3); dishes.forEach((d, i) => { d.position.set((i - (dishes.length - 1) / 2) * .26, 0, 0); g.add(d); });
        P.root.add(g); S.carry = { g, dishes };
        const sp = cookSpots(O.seat).stand; P.goTo(sp[0], sp[1], sp[2]);
      }
    } else if (O && S.phase === 'bring' && arrived()) {
      S.phase = 'serve'; S.t = 0; P.act('offer');
      setTimeout(() => {
        if (!S.carry) return;
        const { put } = cookSpots(O.seat);
        if (S.served.length) clearServed();
        S.carry.dishes.forEach((d, i) => { const p = put(i); d.position.copy(p); d.rotation.y = O.seat.yaw; scene.add(d); S.served.push(d); });
        P.root.remove(S.carry.g); S.carry = null; S.servedAt = O.seat; S.bites = 0;
        sfxTone(900, 0, .06, .05); cookSay(COOK_LINES.omatase);
        if (seated && seated.seat === O.seat) setTimeout(() => S.bites === 0 && toast(`<kbd>E</kbd> ${rubyHTML([['いただきます', '']])}<br><small>${tmTr('Press E to eat.', '按E开吃。')}</small>`, 2600), 2400);
      }, 900);
    } else if (O && S.phase === 'serve' && (S.t += dt) > 2.2) {
      S.order = null; S.phase = ''; go(home);
    }
    // between orders he works at the pots: a stir, a look at the boiler now and then
    if (!S.order && arrived() && (S.idleT -= dt) <= 0) {
      S.idleT = 5 + Math.random() * 5;
      const atHome = Math.abs(P.root.position.x - home[0]) < .1;
      if (inside && Math.random() < .4) go(atHome ? boiler : home); else P.act('nod');
    }
    P.speaking = ramenCapSayT > 0 && ramenCapEl.className !== 'me';
    const near = inside && Math.hypot(player.pos.x - P.root.position.x, player.pos.z - P.root.position.z) < 4.5;
    P.update(dt, near && (S.order || ramenCapT > 0) ? camera.position : null);
  });
}
