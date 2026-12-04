// ---------------------------------------------------------------- みなとマート: paying for your goods at the register (お会計)
// Carry goods to the clerk (in your hands or in a basket, 3612) and his first question gets a fourth reply:
// お会計、お願いします。 He takes them, puts the basket on the counter and scans the goods one at a time: he picks each one
// out of the basket, passes it over the scanner pad (beep) and sets it on the pile, while the receipt on screen adds its name and price and the
// running total (all by his own hand: kbScanTick, kbClerkPose). He offers a 肉まん or a hot snack (it joins the
// receipt and the total), then the point card, the bag (+3円), the total (合計), shown and said, and you pay. He hands it all
// over: in a レジ袋 if you asked for one, otherwise loose in your arms. Goods you paid for are yours (KBC.bought).
// Prices come from the same place as the shelf tags (178: KB_PRICES / kbPriceOf), so the total matches what you saw.
// The talk is made when it starts (startTalk takes a function), since every basket has its own total; the lines that
// never change are also put in KONBINI_CLERK_TALK so the voice harvest (3699) records them. The total itself is said by
// Inworld when it plays (or the voice helper): there are too many possible totals to record them all.
KBC.bought = KBC.bought || [];
const KB_SPECIAL_PRICE = [[/^アイスバー/, 120], [/アイス$/, 160], [/^ざっし/, 380], [/^ロールケーキ/, 298], [/^パンケーキ/, 320], [/^りんご/, 150], [/^バナナ/, 198], [/^フランスパン/, 260]];
function kbPrice(it) {
  if (it.price) return it.price;
  const n = it.name;
  let c = KB_GOODS.findIndex((g, i) => kbGoodName(i) === n);
  if (c >= 0) return it.price = KB_PRICES[kbPriceOf(c)];
  c = KB_DRINKS.findIndex(d => d.name === n);
  if (c >= 0) return it.price = KB_PRICES[kbPriceOf(c, true)];
  const sp = KB_SPECIAL_PRICE.find(([re]) => re.test(n));
  return it.price = sp ? sp[1] : 150;
}

// ---- the lines that are the same for every basket
const KB_CO_CHOICE = { jp: 'お{会計|かいけい}、お{願|ねが}いします。', ro: 'O-kaikei, onegaishimasu.', en: "I'd like to pay, please.", zh: '麻烦结账。', next: 'kaikei',
  reward: { place: 'コンビニ', jp: 'お会計お願いします', ro: 'O-kaikei onegaishimasu', en: "I'd like to pay, please", zh: '麻烦结账' } };
const KB_CO_LINES = [
  { id: 'kaikei', jp: 'はい、お{預|あず}かりします。', ro: 'Hai, o-azukari shimasu.', en: "Sure, I'll take those.", zh: '好的，我来帮您结账。', act: 'nod', coStart: true },
  { by: 'narr', jp: '（ピッ、ピッ…）', ro: '(Pi, pi…)', en: '(He scans your things one at a time.)', zh: '（他一件一件地扫码。）', scan: true, wait: true },
  // and would you like something hot with that? (it goes on the receipt and into the total: coExtra)
  { id: 'kup', jp: 'ご{一緒|いっしょ}に {肉|にく}まんや ホットスナックは いかがですか？', ro: 'Go-issho ni nikuman ya hotto sunakku wa ikaga desu ka?', en: 'Would you like a meat bun or a hot snack with that?', zh: '要不要顺便来个肉包或热食？', face: 'smile',
    choices: [
      { jp: '{肉|にく}まんを ひとつ ください。', ro: 'Nikuman o hitotsu kudasai.', en: 'One meat bun, please.', zh: '请给我一个肉包。', next: 'kadd_niku' },
      { jp: 'ホットスナックも ください。', ro: 'Hotto sunakku mo kudasai.', en: 'A hot snack too, please.', zh: '也请给我热食。', next: 'kup2' },
      { jp: 'いいえ、{大丈夫|だいじょうぶ}です。', ro: 'Iie, daijōbu desu.', en: "No, I'm fine.", zh: '不用了。', next: 'kpt' },
    ] },
  { id: 'kup2', jp: 'はい、どれに なさいますか？', ro: 'Hai, dore ni nasaimasu ka?', en: 'Sure, which one would you like?', zh: '好的，您要哪个？', act: 'point',
    choices: KB_HOT.slice(1).map(it => ({ jp: `${it.jp}を ください。`, ro: `${it.ro[0].toUpperCase() + it.ro.slice(1)} o kudasai.`, en: `The ${it.en}, please.`, zh: `请给我${it.zh}。`, next: 'kadd_' + it.id })) },
  ...KB_HOT.flatMap(it => [
    { id: 'kadd_' + it.id, order: it.id, n: 1, coExtra: it.id, jp: `${it.jp} おひとつですね。{少々|しょうしょう} お{待|ま}ちください。`, ro: `${it.ro[0].toUpperCase() + it.ro.slice(1)} o-hitotsu desu ne. Shōshō omachi kudasai.`,
      en: `One ${it.en}. Just a moment, please.`, zh: `一个${it.zh}是吧。请稍等。`, act: 'nod' },
    { by: 'narr', jp: '……', ro: '', en: it.at === 'steamer' ? '(He takes it out of the steamer with tongs.)' : '(He takes it out of the warm case.)', zh: it.at === 'steamer' ? '（他用夹子从蒸笼里取出来。）' : '（他从保温柜里取出来。）', fetch: it.at, wait: true, next: 'kpt' },
  ]),
  { id: 'kpt', jp: 'ポイントカードは お{持|も}ちですか？', ro: 'Pointo kādo wa o-mochi desu ka?', en: 'Do you have a point card?', zh: '您有积分卡吗？',
    choices: [
      { jp: 'いいえ、ありません。', ro: 'Iie, arimasen.', en: "No, I don't.", zh: '没有。', next: 'kbag' },
      { jp: 'はい。', ro: 'Hai.', en: 'Yes.', zh: '有。', next: 'kptm', miss: true },
    ] },
  { id: 'kptm', jp: 'では、カードを どうぞ。', ro: 'Dewa, kādo o dōzo.', en: 'Then, your card please.', zh: '那请出示卡片。', act: 'offer' },
  { by: 'narr', jp: '（ポイントカードは {持|も}っていない…）', ro: '(Pointo kādo wa motte inai…)', en: "(You don't have a point card! It's a yes/no question: answer いいえ.)", zh: '（你没有积分卡！这是是非题：回答いいえ。）', next: 'kpt' },
  { id: 'kbag', jp: '{袋|ふくろ}は ご{利用|りよう}ですか？', ro: 'Fukuro wa go-riyō desu ka?', en: 'Would you like a bag?', zh: '需要袋子吗？',
    choices: [
      { jp: 'はい、お{願|ねが}いします。', ro: 'Hai, onegaishimasu.', en: 'Yes, please.', zh: '要，麻烦了。', next: 'kt1' },
      { jp: 'いいえ、{大丈夫|だいじょうぶ}です。', ro: 'Iie, daijōbu desu.', en: "No, I'm fine.", zh: '不用了。', next: 'kt0' },
    ] },
  { id: 'kchodo', jp: 'ちょうど いただきます。', ro: 'Chōdo itadakimasu.', en: 'Exact change, thank you.', zh: '正好，收您钱了。', act: 'nod' },
  { jp: 'こちら、レシートです。', ro: 'Kochira, reshīto desu.', en: "Here's your receipt.", zh: '这是您的小票。', face: 'smile', act: 'offer', hand: true, next: 'bye' },
  { id: 'kshort', jp: '{大丈夫|だいじょうぶ}ですよ。また どうぞ。', ro: 'Daijōbu desu yo. Mata dōzo.', en: "That's all right. Come again.", zh: '没关系，欢迎再来。', face: 'smile', act: 'bow', end: true },
];
KONBINI_CLERK_TALK.lines.push(...KB_CO_LINES, { jp: '', choices: [KB_CO_CHOICE] });   // for the voice harvest only (never reached)

// ---- the talk for this visit: the clerk's usual talk, plus お会計 when you carry goods
const KBCO = { goods: [], sub: 0, bag: 0, active: false, paid: false, done: false };
function kbClerkScript() {
  const goods = [...KBC.hands, ...(KBC.basket || [])];
  if (!goods.length) return KONBINI_CLERK_TALK;
  Object.assign(KBCO, { goods, sub: goods.reduce((a, it) => a + kbPrice(it), 0), extra: null, bag: 0, active: false, paid: false, done: false });
  const [first, ...rest] = KONBINI_CLERK_TALK.lines;
  const lines = [{ ...first, choices: [KB_CO_CHOICE, ...first.choices] }, ...rest];
  lines.push(...kbTotalLines());
  return { ...KONBINI_CLERK_TALK, lines };
}
// お会計、…円です and paying it, with and without the bag: the goods, plus the 肉まん or hot snack if you added one
function kbTotalLines() {
  const lines = [], hot = KBCO.extra ? KB_HOT.find(h => h.id === KBCO.extra).yen : 0;
  for (const bag of [1, 0]) {
    const n = KBCO.sub + hot + bag * 3, say = kbYenSay(n), amt = `{${n}|${say.kana}}{円|えん}`, enough = yen >= n;
    lines.push(
      { id: 'kt' + bag, coBag: bag, jp: `お{会計|かいけい}、${amt}です。`, ro: `O-kaikei, ${say.ro} en desu.`, en: `That comes to ${n} yen.`, zh: `一共${n}日元。`,
        choices: [
          { jp: 'はい。', ro: 'Hai.', en: 'Okay.', zh: '好的。', next: 'kp' + bag },
          { jp: 'すみません、もう {一度|いちど} お{願|ねが}いします。', ro: 'Sumimasen, mō ichido onegaishimasu.', en: 'Sorry, once more, please.', zh: '不好意思，请再说一遍。', next: 'kr' + bag },
        ] },
      { id: 'kr' + bag, jp: `${amt}です。`, ro: `${say.ro} en desu.`, en: `${n} yen.`, zh: `${n}日元。`, act: 'nod', next: 'kp' + bag },
      enough ? { id: 'kp' + bag, by: 'narr', jp: `（${amt}を はらう）`, ro: `(${say.ro} en o harau)`, en: `(You pay ${n} yen.)`, zh: `（你付了${n}日元。）`, pay: n, coPaid: true, next: 'kchodo' }
        : { id: 'kp' + bag, by: 'narr', jp: '（お{金|かね}が たりない…）', ro: '(O-kane ga tarinai…)', en: `(You don't have enough money: you have ${yen} yen.)`, zh: `（钱不够……你只有${yen}日元。）`, next: 'kshort' },
    );
  }
  return lines;
}

// ---- the receipt on screen: each scanned item, the bag, and the total
document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
#kbRcpt{position:fixed;right:max(20px,4vw);top:calc(env(safe-area-inset-top,0px) + 76px);z-index:25;pointer-events:none;width:min(280px,42vw);
  background:#FFFDF6;color:#2A2420;border-radius:4px;padding:12px 16px 14px;font:600 14px var(--font);box-shadow:0 10px 30px rgba(0,0,0,.28);
  opacity:0;transform:translateY(-8px);transition:opacity .3s,transform .3s;
  -webkit-mask:radial-gradient(circle 5px at 50% 100%,transparent 98%,#000) bottom/14px 100% repeat-x}
#kbRcpt.on{opacity:1;transform:none}
#kbRcpt h4{margin:0 0 6px;text-align:center;font:900 15px var(--font);letter-spacing:.12em}
#kbRcpt h4 small{display:block;font:600 10px var(--font);letter-spacing:.04em;opacity:.6}
#kbRcpt ul{list-style:none;margin:0;padding:6px 0;border-top:1px dashed #C9BFAE;border-bottom:1px dashed #C9BFAE;max-height:40vh;overflow:hidden}
#kbRcpt li{display:flex;justify-content:space-between;gap:10px;line-height:1.7;animation:kbIn .25s}
#kbRcpt li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#kbRcpt li.new{color:#C8322B}
#kbRcpt .tot{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;font:900 20px var(--font)}
#kbRcpt .tot small{font:700 12px var(--font);opacity:.7}
#kbRcpt .cnt{font:600 11px var(--font);opacity:.6;text-align:right;margin-top:2px}
@keyframes kbIn{from{opacity:0;transform:translateX(8px)}}
body.shot #kbRcpt{display:none}
` }));
const kbRcptEl = Object.assign(document.createElement('div'), { id: 'kbRcpt' });
document.body.appendChild(kbRcptEl);
const kbRows = [];
function kbRcptPaint(final) {
  const sum = kbRows.reduce((a, r) => a + r.p, 0), en = lang === 'en';
  kbRcptEl.innerHTML = `<h4>みなとマート<small>${en ? 'receipt' : '小票'}</small></h4><ul>${kbRows.map((r, i) => `<li class="${i === kbRows.length - 1 && !final ? 'new' : ''}"><span>${r.n}</span><b>${r.p}円</b></li>`).join('')}</ul>
    <div class="tot"><small>${final ? '<ruby>合計<rt>ごうけい</rt></ruby> · ' + (en ? 'total' : '合计') : '<ruby>小計<rt>しょうけい</rt></ruby> · ' + (en ? 'so far' : '小计')}</small><span>${sum}円</span></div>
    <div class="cnt">${kbRows.filter(r => !r.bag).length}${en ? ' items' : ' 件'}</div>`;
}

// ---- the counter, within his reach (an arm is about half a metre), all on his left, the hand he works with, so his arm
// never crosses his body: the basket in front of him, the scanner pad to his left, the scanned goods stacked beyond it.
// He stands back far enough that leaning in keeps his body clear of the counter's edge.
function kbCounterSpots() {
  const K = KONBINI, X = d => K.fx - d, top = .16 + 1.05;
  return { stand: [X(3.95), K.za + 1.86], basket: new THREE.Vector3(X(3.93), top, K.za + 2.17), pad: new THREE.Vector3(X(3.62), top, K.za + 2.14),
    pile: new THREE.Vector3(X(3.68), top, K.za + 2.34), top };
}
// the flat scanner pad on the counter: a dark plate with a red window that flashes when something is read
let kbPad = null;
const KB_PAD_H = .03;
function kbPadMake() {
  const C = kbCounterSpots(), g = group(C.pad.x, C.pad.y, C.pad.z); scene.add(g);
  box(.2, KB_PAD_H, .15, std('#2A2E36', { roughness: .35 }), 0, KB_PAD_H / 2, 0, g, false);
  const win = new THREE.MeshBasicMaterial({ color: '#FF3B30', transparent: true, opacity: .45 });
  mesh(new THREE.PlaneGeometry(.14, .08).rotateX(-Math.PI / 2), win, 0, KB_PAD_H + .001, 0, g, false);
  g.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; dynamic.add(o); } });
  kbPad = { g, win };
}
// goods are stacked in cells (one item's width apart, so neighbours never touch), each on top of the one below by its
// measured height. The basket: 3 × 2 cells inside its walls; the pile: 2 × 2 cells
const KB_GOOD = .08;   // every item drawn at most this big (kbModel)
function kbStack(base, cols, rows, dx, dz, floor) {
  const h = new Array(cols * rows).fill(0);
  return o => { const c = o.i % (cols * rows), p = base.clone().add(new THREE.Vector3((c % cols - (cols - 1) / 2) * dx, floor + h[c] + o.hh - o.cy, (Math.floor(c / cols) - (rows - 1) / 2) * dz)); h[c] += o.hh * 2 + .004; return p; };
}
const KBCS = { g: null, models: [], i: 0, t: 0, beeped: false, w: 0, hand: null, path: null };
function kbCoStart() {
  const C = kbCounterSpots();
  if (KBCS.g) scene.remove(KBCS.g);
  const g = KBCS.g = new THREE.Group(); scene.add(g);
  if (KBC.basket) { const b = kbBasketModel(); b.position.copy(C.basket); g.add(b); }
  const inBasket = kbStack(C.basket, 3, 2, .088, .085, .01), onPile = kbStack(C.pile, 2, 2, .1, .1, 0);
  const box3 = new THREE.Box3();
  const models = KBCO.goods.map((it, i) => {
    const m = kbModel(it, KB_GOOD); m.updateMatrixWorld(true); box3.setFromObject(m);
    const o = { m, it, i, hh: (box3.max.y - box3.min.y) / 2, cy: (box3.max.y + box3.min.y) / 2 };
    o.home = inBasket(o); m.position.copy(o.home); g.add(m); return o;
  });
  // he takes them from the top of the basket down, and they go onto the pile in that order
  KBCS.models = models.slice().reverse();
  KBCS.models.forEach((o, j) => { o.pile = onPile({ ...o, i: j }); });
  g.traverse(o => { if (o.isMesh) o.userData.noCollide = true; });
  if (KBC.view) KBC.view.visible = false;   // they're on the counter now, not in your hands
  CLERK3D.goTo(...C.stand, 0);              // up to the counter (36987 sends him back to his spot when the talk ends)
  KBCS.i = 0; KBCS.t = 0; KBCS.beeped = false; KBCS.hand = null; KBCS.path = null; kbRows.length = 0;
  KBCO.active = true; kbRcptPaint(); kbRcptEl.classList.add('on');
}
// a path of points with a duration each, eased per leg; at(t) gives the position at time t
function kbPath(pts) {
  const total = pts.reduce((a, p) => a + (p.d || 0), 0);
  return { total, at(t) { let a = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].d; if (t <= a + d || i === pts.length - 1) { const f = kbEase(Math.min(1, Math.max(0, (t - a) / d))); return pts[i - 1].p.clone().lerp(pts[i].p, f); } a += d; } return pts[pts.length - 1].p.clone(); } };
}
// one item, by hand: his palm comes down on top of it, he lifts it clear of the basket, carries it to the pad, passes it
// across the red window just above the glass (beep: the receipt adds it), lifts it over to its spot on the pile and lets go
const kbEase = x => x * x * (3 - 2 * x);
const KB_PALM = .048;   // from the middle of his hand to the bottom of his palm
function kbScanTick(dt) {
  const S = KBCS, cur = S.models[S.i]; if (!cur) return true;
  const C = kbCounterSpots(), up = y => new THREE.Vector3(0, y, 0);
  const grip = p => p.clone().add(up(cur.hh + cur.cy + KB_PALM - .005));   // his palm resting on its top
  if (!S.path) {
    const lift = cur.home.clone().add(up(.16 + cur.hh));                              // clear of the basket's walls and the goods in it
    const hover = C.pad.y + KB_PAD_H + .012 + cur.hh - cur.cy;                        // just above the glass
    const padIn = new THREE.Vector3(C.pad.x - .08, hover, C.pad.z), padOut = new THREE.Vector3(C.pad.x + .08, hover, C.pad.z);
    const over = cur.pile.clone().add(up(.12));
    const from = S.hand ? S.hand.clone() : grip(cur.home).add(new THREE.Vector3(0, .2, -.12));
    S.reach = kbPath([{ p: from }, { p: grip(cur.home).add(up(.08)), d: .3 }, { p: grip(cur.home), d: .15 }]);
    S.carry = kbPath([{ p: cur.home }, { p: lift, d: .25 }, { p: padIn.clone().add(up(.04)), d: .3 }, { p: padIn, d: .1 }, { p: padOut, d: .35 }, { p: over, d: .35 }, { p: cur.pile, d: .2 }]);
    S.path = true; S.beepAt = .25 + .3 + .1 + .2;
  }
  const t = S.t += dt, tr = S.reach.total, tc = S.carry.total;
  if (t < tr) S.hand = S.reach.at(t);
  else if (t < tr + tc) {
    const p = S.carry.at(t - tr); cur.m.position.copy(p); S.hand = grip(p);
    if (!S.beeped && t - tr > S.beepAt) { S.beeped = true; sfxLevel('gate'); sfxTone(2794, 0, .09, .09, { a: .002 }); kbPad.win.opacity = 1;
      kbRows.push({ n: cur.it.name, p: kbPrice(cur.it) }); kbRcptPaint(); }
  } else { cur.m.position.copy(cur.pile); S.hand = grip(cur.pile).add(up(Math.min(.08, (t - tr - tc) * .5))); }   // let go, hand up
  kbPad.win.opacity += (.45 - kbPad.win.opacity) * Math.min(1, dt * 6);
  if (t > tr + tc + .15) { S.i++; S.t = 0; S.beeped = false; S.path = null; }
  return S.i >= S.models.length;
}
// his left arm reaching for KBCS.hand: a two-bone arm (shoulder → elbow .25, elbow → hand .24) with the elbow kept out
// to the side and back, so the arm stays clear of his chest and behind the counter's edge; blended in and out (w) over
// the pose P.update gave him, leaning in a little while he works. Called by 36987 right after P.update.
const KB_IK = { q: new THREE.Quaternion(), m: new THREE.Matrix4(), pole: new THREE.Vector3() };
function kbClerkPose(dt) {
  const S = KBCS, want = KBCO.active && S.hand ? 1 : 0;
  S.w += (want - S.w) * Math.min(1, dt * 5);
  if (S.w < .01 || !S.hand) return;
  const P = CLERK3D, J = P.rig, A = J.arms[1], w = S.w, a = .25, b = .24;
  J.upper.rotation.x += .2 * w;                                      // leaning in
  P.root.updateMatrixWorld(true);
  const T = J.upper.worldToLocal(S.hand.clone()).sub(A.sh.position);
  const d = Math.min(a + b - .002, Math.max(.06, T.length())), dir = T.normalize();
  const alpha = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d))));
  const pole = KB_IK.pole.set(A.s * .8, -.6, -.5).normalize();
  const n = new THREE.Vector3().crossVectors(dir, pole); if (n.lengthSq() < 1e-6) n.set(1, 0, 0); n.normalize();
  const u = dir.clone().applyAxisAngle(n, alpha);                    // the upper arm, bent off the line to the hand toward the pole
  const f = dir.clone().multiplyScalar(d).sub(u.clone().multiplyScalar(a)).normalize();   // the forearm
  const Z = f.clone().sub(u.clone().multiplyScalar(f.dot(u))); if (Z.lengthSq() < 1e-6) Z.crossVectors(n, u); Z.normalize();
  const Y = u.clone().negate(), X = new THREE.Vector3().crossVectors(Y, Z);
  KB_IK.q.setFromRotationMatrix(KB_IK.m.makeBasis(X, Y, Z));
  A.sh.quaternion.slerp(KB_IK.q, w);
  A.el.rotation.set(A.el.rotation.x + (-Math.acos(Math.min(1, Math.max(-1, u.dot(f)))) - A.el.rotation.x) * w, 0, 0);
  A.hand.rotation.set(0, 0, 0);
}
// what you carry home: a white レジ袋 (left hand) with the tops of your goods showing, or the goods loose in your arms
let kbBoughtView = null;
function kbBoughtRedraw() {
  if (kbBoughtView) camera.remove(kbBoughtView);
  kbBoughtView = null;
  const B = KBC.bought; if (!B.length) return;
  if (!camera.parent) scene.add(camera);
  const v = kbBoughtView = new THREE.Group(); camera.add(v);
  if (KBC.bag) {
    const bagM = new THREE.MeshStandardMaterial({ color: '#F4F6F4', roughness: .7, transparent: true, opacity: .93 });
    mesh(new THREE.BoxGeometry(.2, .2, .1), bagM, 0, 0, 0, v, false);
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.035, .006, 6, 16, Math.PI), bagM, s * .05, .1, 0, v, false);
    B.slice(0, 3).forEach((it, i) => { const m = kbModel(it, .07); m.position.set(-.06 + i * .06, .08, (i % 2) * .02); v.add(m); });
    v.position.set(-.27, -.27, -.55); v.rotation.set(.15, .3, 0);   // in your left hand: the right one is for hot food (36987)
  } else {
    B.slice(0, 8).forEach((it, i) => { const m = kbModel(it, .075); m.position.set(-.1 + (i % 4) * .065, Math.floor(i / 4) * .06, 0); v.add(m); });
    v.position.set(0, -.34, -.5); v.rotation.set(.5, 0, 0);
  }
}
// paid and handed over: the goods are yours, your hands are free, the basket stays at the register
function kbCoFinish() {
  if (KBCO.done) return;
  KBCO.done = true; KBCO.active = false;
  KBC.bought.push(...KBCO.goods);
  KBC.bag = KBC.bag || KBCO.bag;
  KBC.hands = []; KBC.basket = null;
  if (KBCS.g) { scene.remove(KBCS.g); KBCS.g = null; }
  kbRedraw(); kbBoughtRedraw();
  if (KBCO.extra) { const id = KBCO.extra; setTimeout(() => holdKbFood(id), 600); }   // the hot food, in your hand to eat (36987)
  sfxCloth(0, .3, .4);
  setTimeout(() => kbRcptEl.classList.remove('on'), 2500);
}
// walked off (Esc) before paying: everything goes back to how it was
function kbCoCancel() {
  KBCO.active = false;
  if (KBCS.g) { scene.remove(KBCS.g); KBCS.g = null; }
  if (KBC.view) KBC.view.visible = true;
  kbRcptEl.classList.remove('on');
}

{
  let line = null, scanning = false;
  people3dStage.push(dt => {
    if (!kbPad && KONBINI.fx) kbPadMake();
    const T = talking && talking.script.who === 'tenin' ? talking : null;
    if (T && T.line !== line) {
      line = T.line;
      if (line.coStart) kbCoStart();
      if (line.scan) scanning = true;
      if (line.coBag !== undefined && KBCO.active) {
        KBCO.bag = line.coBag;
        if (line.coBag && !kbRows.some(r => r.bag)) kbRows.push({ n: 'レジ袋', p: 3, bag: true });
        kbRcptPaint(true);
      }
      if (line.coExtra && KBCO.active) {   // something hot added: on the receipt, and the total lines say the new total
        KBCO.extra = line.coExtra;
        const it = KB_HOT.find(h => h.id === line.coExtra);
        kbRows.push({ n: it.jp.replace(/\{([^|}]+)\|[^}]+\}/g, '$1'), p: it.yen }); kbRcptPaint();
        const L = T.script.lines;
        for (const nl of kbTotalLines()) { const i = L.findIndex(l => l.id === nl.id); if (i >= 0) L[i] = nl; }
      }
      if (line.coPaid) KBCO.paid = true;
      if (line.hand) kbCoFinish();
    }
    if (scanning && KBCO.active && kbScanTick(dt)) { scanning = false; KBCS.hand = null; setTimeout(talkRelease, 500); }   // done: his arm goes back down
    if (!T && line) {
      line = null; scanning = false;
      if (KBCO.active) KBCO.paid ? kbCoFinish() : kbCoCancel();
    }
  });
}
