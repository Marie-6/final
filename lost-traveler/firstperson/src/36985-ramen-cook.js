// ---------------------------------------------------------------- the cook (大将) of ラーメン 一番 (the shop: 176, the 券売機: 361)
// He works at the stockpots inside the L counter. Walk in and he calls いらっしゃいませ！ Sit at the counter with your
// 食券 (361 puts them in front of you) and he comes over, takes them and says your order back (醤油ラーメンですね！).
// A moment at the pots, then he brings the bowl (and the gyoza, rice, beer…) and sets it in front of you: お待たせしました！
// He sets it on the raised ledge. Press E to eat: you take it down in front of you (いただきます) and eat with chopsticks,
// a few bites, then ごちそうさまでした. E again puts the bowl back up on the ledge, the way you do at a ramen counter, and
// he comes to take it: ありがとうございました！ (Leave without finishing and he clears up all the same.)
// His lines show as a caption low on the screen, like the café pair's (368987).
VOICES.taisho = 'Satoshi'; BUILTIN_VOICE.taisho = { like: /otoya|hattori|ichiro|keita|male/i, pitch: .82 };   // 364-voice.js
VERBS.taberu = { r: [['食', 'た'], ['べる', '']], ro: 'taberu', en: 'Eat', zh: '吃' };
VERBS.ageru = { r: [['上', 'あ'], ['げる', '']], ro: 'ageru', en: 'Put the bowl back up', zh: '把碗放回台上' };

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
// Nobody in the shop is cut off: while さき or りょう (368989) or the cook himself is still saying a line (by the real
// audio: voiceHeld, 364), the cook's next line (or yours) waits its turn, and is said as soon as the voice is free
// (the queue is let out in the cook's frame update below)
const cookQueue = [];
let cookHold = null;
const cookSpeaking = () => ramenCapSayT > 0 || voiceHeld(cookHold);
function cookSay(l) {
  if ((cafePairSpeaking() || cookSpeaking() || cookQueue.length) && (inRamen(player.pos.x, player.pos.z) || inKonbini(player.pos.x, player.pos.z))) { cookQueue.push(l); return; }   // the konbini clerk waits for ディエゴ and やまださん too (3689995)
  cookSayNow(l);
}
function cookSayNow(l) {
  const who = l.who || 'taisho', N = COOK_NAME[who], rb = s => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
  if (inKonbini(player.pos.x, player.pos.z)) cafePairHide();   // one caption at a time: the night chat's last line clears (same spot on screen)
  ramenCapEl.className = who;
  ramenCapEl.innerHTML = `<b>${rb(N.jp)} · ${lang === 'en' ? N.en : N.zh}</b>${rb(l.jp)}<small>${lang === 'en' ? `<span class="ro">${l.ro} · </span><span class="tr">${l.en}</span>` : `<span class="tr">${l.zh}</span>`}</small>`;
  const est = voiceClean(l.jp).length * .13;
  ramenCapT = est + 2.2; ramenCapSayT = est;
  const h = cookHold = { req: -1, at: performance.now(), started: false };
  speak(l.jp, who, undefined, ms => { h.started = true; if (ms) { ramenCapSayT = ms / 1000; ramenCapT = ms / 1000 + 2.2; } });
  h.req = voiceReq;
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
    const b = ramenBowl(g, 0, 0, 0, COOK_BROTH[id], false);
    food = b.children.slice(2);                           // soup and toppings (not the bowl)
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
  g.userData.food = food; g.userData.id = id;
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
  // each stool has a caddy on one side of it on the ledge (176): extra dishes go the other way
  const sg = RAMEN.stools.indexOf(s) % 2 ? 1 : -1, long = Math.abs(fz) > .5;
  const onLedge = (o, y) => long ? new THREE.Vector3(s.x + along[0] * o, F + 1.262 + y, kz + .15) : new THREE.Vector3(kxA - .15, F + 1.262 + y, s.z + along[1] * o);
  const ledge = i => onLedge([0, .25, .5][i] * sg || 0, 0);                 // up on the raised ledge, where he serves and you give it back
  const ticket = i => onLedge(-.08 + i * .07, i * .002);                    // your 食券, side by side on the ledge (361)
  const put = i => { const o = ([0, .27, .52][i] || 0) * -sg; return new THREE.Vector3(s.x + fx * .5 + along[0] * o, F + .92, s.z + fz * .5 + along[1] * o); };   // down in front of you
  return { stand, put, ledge, ticket };
}

function placeRamenCook() {
  const P = COOK3D, kxA = RAMEN.fx + 3.6, kz = RAMEN.za + 2.2, F = .16;
  const home = [kxA + 1.85, kz - 1.0, Math.PI], boiler = [kxA + 3.25, kz - 1.0, Math.PI];
  P.root.position.set(home[0], F, home[1]); P.root.rotation.y = home[2]; P.root.visible = true; P.speed = 1.2;
  const S = { inside: false, order: null, phase: '', t: 0, served: [], bites: 0, where: '', clear: null, idleT: 4, carry: null, side: new THREE.Vector3(), toMe: new THREE.Vector3() };
  RAMEN.cook = S;
  const arrived = () => !P.target || !P.path.length && Math.hypot(P.target.x - P.root.position.x, P.target.y - P.root.position.z) < .03;
  const go = spot => P.goTo(...spot);
  const clearServed = () => { for (const d of S.served) scene.remove(d); S.served = []; S.bites = 0; S.where = ''; S.clear = null; sticks.visible = false; };

  // ---- eating. S.where: 'up' (on the ledge, as served) → 'down' (in front of you) → 'back' (up again, for him to take)
  const ss = k => k * k * (3 - 2 * k), seg = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
  const moveDishes = (from, to, dur, end) => playAnim(dur, k => {
    const e = ss(k);
    for (const d of S.served) { d.position.lerpVectors(d.userData[from], d.userData[to], e); d.position.y += Math.sin(e * Math.PI) * .07; }
  }, end);
  // your chopsticks (割り箸): resting beside the food once it's down; each bite lifts a little of it to your mouth
  const sticks = new THREE.Group(), bite = new THREE.Group(), stickM = std('#E6CB98', { roughness: .7 });
  for (const x of [-.007, .007]) box(.007, .007, .23, stickM, x, 0, -.115, sticks, false);   // the tips at the group's origin, the rest toward you
  sticks.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });
  sticks.visible = bite.visible = false; scene.add(sticks, bite);
  const biteOf = d => {                                  // what the chopsticks pick up from this dish
    while (bite.children.length) bite.remove(bite.children[0]);
    const id = d.userData.id;
    if (COOK_BROTH[id]) for (let i = 0; i < 5; i++) cyl(.0025, .0025, .11, std('#E9CF7A', { roughness: .5 }), (i - 2) * .004, -.05, (i % 2) * .004, 5, bite, false);   // noodles, hanging
    else if (id === 'gyoza') { const g = mesh(new THREE.SphereGeometry(.02, 10, 8), std('#D9A55A'), 0, -.012, 0, bite, false); g.scale.set(.7, .8, 1.3); }
    else if (id === 'ajitama') mesh(new THREE.SphereGeometry(.018, 10, 8), std('#F7F1E2'), 0, -.014, 0, bite, false);
    else mesh(new THREE.SphereGeometry(.016, 10, 8), std(id === 'chahan' ? '#E0B660' : '#F7F5EE', { roughness: .8 }), 0, -.012, 0, bite, false);   // a bit of rice
    bite.traverse(m => { if (m.isMesh) dynamic.add(m); });
  };
  // where they rest: flat on the counter between you and the bowl, tips to the left, the way you lay them down
  const rest = () => { const p = S.served[0].userData.down; return new THREE.Vector3(p.x, p.y + .008, p.z).addScaledVector(S.toMe, .14).addScaledVector(S.side, -.1); };
  const restQ = () => { const r = rest(), o = new THREE.Object3D(); o.position.copy(r); o.lookAt(r.clone().sub(S.side)); return o.quaternion.clone(); };
  const aimQ = (tip, cam) => { const o = new THREE.Object3D(); o.position.copy(tip); o.lookAt(tip.clone().multiplyScalar(2).sub(cam)); return o.quaternion; };   // the ends back toward your hand
  const restSticks = () => { sticks.position.copy(rest()); sticks.quaternion.copy(restQ()); };
  const aimSticks = (tip, cam, w = 1) => { sticks.position.copy(tip); sticks.quaternion.slerpQuaternions(restQ(), aimQ(tip, cam), w); };
  const showFood = () => {
    for (const d of S.served) {
      const br = d.userData.beer; if (br) { const k = 1 - S.bites / 4; br.scale.y = Math.max(.02, k); br.position.y = .002 + .06 * k; br.visible = k > 0; }
      const food = d.userData.food, n = Math.ceil(food.length * S.bites / 4);
      if (d.userData.soup) { d.userData.soup.position.y = .085 - S.bites * .012; food.slice(1).forEach((m, i) => { m.visible = i >= n - 1 && S.bites < 4; }); }
      else food.forEach((m, i) => { m.visible = i >= n && S.bites < 4; });
    }
  };
  const takeBite = () => {
    const eats = S.served.filter(d => d.userData.id !== 'biru'), d = eats.length ? eats[S.bites % eats.length] : S.served[0];
    const cam = new THREE.Vector3(), fwd = new THREE.Vector3(), p0 = player.pitch, pe = Math.min(p0, -.45);
    if (d.userData.id !== 'biru') biteOf(d);
    const r = rest(), dish = d.userData.down.clone().add(new THREE.Vector3(0, .08, 0)), mouth = new THREE.Vector3(), tip = new THREE.Vector3();
    let done = false;
    playAnim(1.5, k => {
      player.pitch = p0 + (pe - p0) * ss(seg(k, 0, .25)) + Math.sin(seg(k, .35, .85) * Math.PI) * .22;   // look down at the bowl, up a little as the bite comes
      camera.getWorldPosition(cam); camera.getWorldDirection(fwd);
      mouth.copy(cam).addScaledVector(fwd, .2).add(new THREE.Vector3(0, -.07, 0));
      if (k < .3) tip.lerpVectors(r, dish, ss(seg(k, 0, .3)));                                  // into the bowl
      else if (k < .4) tip.copy(dish).add(new THREE.Vector3(0, -.03 * Math.sin(seg(k, .3, .4) * Math.PI), 0));
      else if (k < .75) tip.lerpVectors(dish, mouth, ss(seg(k, .4, .75)));                      // up to your mouth
      else if (k < .85) tip.copy(mouth);
      else tip.lerpVectors(mouth, r, ss(seg(k, .85, 1)));                                       // and back down to rest
      aimSticks(tip, cam, ss(seg(k, 0, .2)) - ss(seg(k, .85, 1)));             // picked up, turned toward you, laid back down
      bite.visible = d.userData.id !== 'biru' && k > .35 && k < .8; bite.position.copy(tip);
      if (k >= .78 && !done) {                                                                  // ずるずる
        done = true; S.bites++; showFood();
        sfxLevel('ticket'); sfxHiss(0, .35, .05, { f: 900, q: .8 }); sfxHiss(.4, .25, .04, { f: 1100, q: .8 });
      }
    }, () => {
      bite.visible = false; restSticks();
      if (S.bites >= 4) setTimeout(() => {
        cookSay(COOK_LINES.gochiso); dinnerEaten();   // 36990
        setTimeout(() => S.where === 'down' && toast(`<kbd>E</kbd> ${rubyHTML([['上', 'あ'], ['げる', '']])}<br><small>${tmTr('Put the bowl back up on the counter for the cook.', '把碗放回台上，让厨师收走。')}</small>`, 3200), 2600);
      }, 300);
    });
  };
  // E while seated (360): first it comes down from the ledge (いただきます), then each press is a bite
  seatedActs.push({
    when: () => S.served.length && S.where !== 'back' && S.bites < 4 && S.servedAt === seated.seat,
    word: () => 'taberu',
    act: () => {
      if (S.where === 'down') return takeBite();
      cookSay(COOK_LINES.itadaki); sfxTone(700, 0, .05, .04);
      moveDishes('up', 'down', .8, () => {
        S.where = 'down'; restSticks(); sticks.visible = true; setTimeout(takeBite, 250);
      });
    },
  });
  // finished: E puts it back up on the ledge, and he comes to take it
  seatedActs.push({
    when: () => S.served.length && S.where === 'down' && S.bites >= 4 && S.servedAt === seated.seat,
    word: () => 'ageru',
    act: () => {
      sticks.visible = false; sfxTone(600, 0, .05, .04);
      moveDishes('down', 'up', .8, () => { S.where = 'back'; S.clear = S.servedAt; sfxTone(500, 0, .05, .05); });
    },
  });

  people3dStage.push(dt => {
    ramenCapT -= dt; ramenCapSayT -= dt;
    if (voiceHeld(cookHold)) ramenCapT = Math.max(ramenCapT, 2.2);   // his voice runs longer than guessed: caption stays, they wait
    if (cookQueue.length && !cafePairSpeaking() && !cookSpeaking()) cookSayNow(cookQueue.shift());   // the voice is free: next line
    ramenCapEl.classList.toggle('on', ramenCapT > 0 && !SHOT && !talking);
    const inside = inRamen(player.pos.x, player.pos.z);
    // in and out of the door
    if (inside && !S.inside) { S.inside = true; setTimeout(() => { if (S.inside) { cookSay(COOK_LINES.irasshai); P.act('nod'); } }, 600); }
    if (!inside && S.inside) {
      S.inside = false; cookQueue.length = 0;   // what he was waiting to say no longer fits
      if (S.served.length || S.order) cookSay(COOK_LINES.arigato);
      clearServed(); if (S.carry) { P.root.remove(S.carry.g); S.carry = null; }
      S.order = null; S.phase = ''; S.clearing = ''; go(home);
    }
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
        const { put, ledge } = cookSpots(O.seat), s = O.seat;
        if (S.served.length) clearServed();
        S.carry.dishes.forEach((d, i) => { d.userData.up = ledge(i); d.userData.down = put(i); d.position.copy(d.userData.up); d.rotation.y = s.yaw; scene.add(d); S.served.push(d); });
        S.toMe.set(Math.sin(s.yaw), 0, Math.cos(s.yaw)); S.side.set(Math.cos(s.yaw), 0, -Math.sin(s.yaw));   // toward you, and to your right
        P.root.remove(S.carry.g); S.carry = null; S.servedAt = O.seat; S.bites = 0; S.where = 'up';
        sfxTone(900, 0, .06, .05); cookSay(COOK_LINES.omatase);
        if (seated && seated.seat === O.seat) setTimeout(() => S.where === 'up' && toast(`<kbd>E</kbd> ${rubyHTML([['いただきます', '']])}<br><small>${tmTr('Press E to eat.', '按E开吃。')}</small>`, 2600), 2400);
      }, 900);
    } else if (O && S.phase === 'serve' && (S.t += dt) > 2.2) {
      S.order = null; S.phase = ''; go(home);
    }
    // the empty bowl back up on the ledge: he comes for it, thanks you, and takes it away
    if (!S.order && S.clear && !S.clearing) { S.clearing = 'go'; const sp = cookSpots(S.clear).stand; P.goTo(sp[0], sp[1], sp[2]); }
    if (S.clearing === 'go' && arrived()) {
      S.clearing = 'take'; P.act('offer');
      setTimeout(() => {
        if (S.clearing !== 'take') return;
        const g = new THREE.Group(); g.position.set(0, .98, .3); P.root.add(g);
        S.served.forEach((d, i) => { scene.remove(d); d.position.set((i - (S.served.length - 1) / 2) * .26, 0, 0); g.add(d); });
        S.carry = { g, dishes: S.served }; S.served = []; S.bites = 0; S.where = ''; S.clear = null;
        cookSay(COOK_LINES.arigato); setTimeout(() => P.act('bow'), 1200);
        setTimeout(() => { S.clearing = 'back'; go(home); }, 2600);
      }, 800);
    }
    if (S.clearing === 'back' && arrived()) { if (S.carry) { P.root.remove(S.carry.g); S.carry = null; } S.clearing = ''; }
    // between orders he works at the pots: a stir, a look at the boiler now and then
    if (!S.order && !S.clearing && arrived() && (S.idleT -= dt) <= 0) {
      S.idleT = 5 + Math.random() * 5;
      const atHome = Math.abs(P.root.position.x - home[0]) < .1;
      if (inside && Math.random() < .4) go(atHome ? boiler : home); else P.act('nod');
    }
    P.speaking = ramenCapSayT > 0 && ramenCapEl.className !== 'me';
    const near = inside && Math.hypot(player.pos.x - P.root.position.x, player.pos.z - P.root.position.z) < 4.5;
    P.update(dt, near && (S.order || ramenCapT > 0) ? camera.position : null);
  });
}
