// ---------------------------------------------------------------- taking your みなとマート shopping home (room 201)
// What you bought at the konbini (36988: KBC.bought, in a レジ袋 or loose in your arms) goes home with you. In room 201,
// press P (its own key, so it never mixes with E's sit / eat / talk):
//   by the dining table  → テーブルに 置く: the goods come out of the bag onto the table; P again → 取る: back into your hands
//   by the fridge        → 冷蔵庫に 入れる: the door opens and the cold things (drinks, onigiri, sandwiches, bento, sweets,
//                          ice) go onto its shelves; P again with nothing cold in hand → 冷蔵庫から 出す (back into your hands)
// Where everything is (in your hands, on the table, in the fridge) is kept in the save (3693: homeSave / homeLoad).
// The fridge and table are built in 2594-my-room-ldk.js; the fridge's upper door is R201.things.fridge.
VERBS.oku = { r: [['テーブル', ''], ['に', ''], ['置', 'お'], ['く', '']], ro: 'tēburu ni oku', en: 'Put it on the table', zh: '放在桌上' };
VERBS.tableToru = { r: [['テーブル', ''], ['から', ''], ['取', 'と'], ['る', '']], ro: 'tēburu kara toru', en: 'Take it from the table', zh: '从桌上拿' };
VERBS.ireru = { r: [['冷蔵庫', 'れいぞうこ'], ['に', ''], ['入', 'い'], ['れる', '']], ro: 'reizōko ni ireru', en: 'Put it in the fridge', zh: '放进冰箱' };
VERBS.dasu = { r: [['冷蔵庫', 'れいぞうこ'], ['から', ''], ['出', 'だ'], ['す', '']], ro: 'reizōko kara dasu', en: 'Take it out of the fridge', zh: '从冰箱拿出来' };

const HOME = { table: [], fridge: [], g: null, fg: null, pending: null, door: 0, doorT: 0 };
// the spots, in room 201 (2594): the table's top, around the fruit bowl and the tissue box; the fridge's two upper shelves, front row
const HOME_TABLE = { x: -13.4, z: -32.9, y: R201_FL + .72,   // two clear areas of the top (2596 sets the cups, chopsticks and soy sauce elsewhere)
  areas: [{ x0: -13.3, x1: -12.84, z0: -32.78, z1: -32.56, ry: 0 },          // by the chair on the kitchen side
          { x0: -13.96, x1: -13.56, z0: -33.25, z1: -33.03, ry: Math.PI }] };  // by the chair across
// the fridge's inside is a flat lit panel just behind the door (2594), so its shelves and your goods are drawn in front of it,
// shown only while the door is open
const HOME_FRIDGE = { x: -14.82, z: -34.85, zIn: -35.21, x0: -15.1, x1: -14.55, z0: -35.285, z1: -35.135,
  slots: [1.362, .962, .662].flatMap(y => [-14.99, -14.825, -14.66].map(x => [x, R201_FL + y])) };
const HOME_COLD_SHAPES = ['bento', 'ice', 'oni', 'sand', 'sweet'];
function homeIsCold(it) {
  if (it.gate || KB_DRINKS.some(d => d.name === it.name)) return true;   // anything from behind a fridge door
  const c = KB_GOODS.findIndex((g, i) => kbGoodName(i) === it.name);
  return c >= 0 ? HOME_COLD_SHAPES.includes(KB_GOODS[c].shape) : /アイス|ロールケーキ/.test(it.name);
}
const homeInRoom = () => !!R201.FY && Math.abs(player.fy - R201_FL) < .6 && player.pos.x < R201.front && player.pos.x > R201.back && player.pos.z < R201.zN && player.pos.z > R201.zS;
const homeNear = (x, z, r) => Math.hypot(player.pos.x - x, player.pos.z - z) < r;

// the goods, drawn where they are: standing on the table, on the fridge's shelves
function homeRedraw() {
  if (HOME.g) scene.remove(HOME.g);
  const g = HOME.g = new THREE.Group(); scene.add(g);
  const put = (it, x, y, z, size, ry) => {
    kbItemBox(it); const m = kbModel(it, Math.min(it.size, size)); m.rotation.y = ry;   // its real size, unless too big for the spot
    g.add(m); m.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(m);
    m.position.set(x - (b.max.x + b.min.x) / 2, y - b.min.y + .001, z - (b.max.z + b.min.z) / 2);   // centred on its spot, its bottom on the surface
  };
  // the table: each item at its real size, packed left to right in rows within the clear areas; what doesn't fit stays in your hands
  HOME.tableFit = homePack(HOME.table, put);
  g.traverse(o => { if (o.isMesh) o.userData.noCollide = true; });
  // the fridge: glass shelves with the goods on them, in their own group (only seen with the door open)
  if (HOME.fg) scene.remove(HOME.fg);
  const fg = HOME.fg = new THREE.Group(); scene.add(fg); fg.visible = HOME.door > .4;
  const F = HOME_FRIDGE, glass = std('#EAF4F8', { transparent: true, opacity: .55, roughness: .1 });
  for (const y of [.65, .95, 1.35]) mesh(new THREE.BoxGeometry(F.x1 - F.x0, .012, F.z1 - F.z0), glass, (F.x0 + F.x1) / 2, R201_FL + y + .006, (F.z0 + F.z1) / 2, fg, false);
  const wallM = std('#F4F6F8', { emissive: 0xffffff, emissiveIntensity: .12 });   // the cabinet's sides and top, carried forward round the shelves
  for (const x of [-15.135, -14.515]) mesh(new THREE.BoxGeometry(.03, 1.16, F.z1 - F.z0 + .01), wallM, x, R201_FL + .62 + .58, (F.z0 + F.z1) / 2, fg, false);
  mesh(new THREE.BoxGeometry(.65, .03, F.z1 - F.z0 + .01), wallM, -14.825, R201_FL + 1.765, (F.z0 + F.z1) / 2, fg, false);
  const putF = (it, x, y, z) => { kbItemBox(it); const m = kbModel(it, Math.min(it.size, .12)); fg.add(m); m.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(m); m.position.set(x - (b.max.x + b.min.x) / 2, y - b.min.y + .001, z - (b.max.z + b.min.z) / 2); };
  HOME.fridge.forEach((it, i) => { const [x, y] = F.slots[i]; putF(it, x, y, F.zIn); });
  fg.traverse(o => { if (o.isMesh) o.userData.noCollide = true; });
}
function homePack(items, put) {
  let A = 0, x = 0, z = 0, row = 0, n = 0;
  for (const it of items) {
    kbItemBox(it); const sc = Math.min(1, .15 / it.size), m = kbModel(it, it.size * sc);
    const bx = new THREE.Box3().setFromObject(m), w = bx.max.x - bx.min.x + .015, d = bx.max.z - bx.min.z + .015;
    let ar = HOME_TABLE.areas[A];
    if (x + w > ar.x1 - ar.x0) { x = 0; z += row; row = 0; }                    // next row
    if (z + d > ar.z1 - ar.z0) { if (++A >= HOME_TABLE.areas.length) break; ar = HOME_TABLE.areas[A]; x = 0; z = 0; row = 0; if (w > ar.x1 - ar.x0 || d > ar.z1 - ar.z0) break; }
    const cx = ar.ry ? ar.x1 - x - w / 2 : ar.x0 + x + w / 2, cz = ar.ry ? ar.z0 + z + d / 2 : ar.z1 - z - d / 2;   // fill from the chair's edge
    put(it, cx, HOME_TABLE.y + .002, cz, it.size * sc, ar.ry);
    x += w; row = Math.max(row, d); n++;
  }
  return n;
}
function homeHands() { kbBoughtRedraw(); if (!KBC.bought.length) KBC.bag = false; }
const homeSay = (jp, en, zh) => toast(`<b>${jp}</b> · ${lang === 'en' ? en : zh}`, 2400);

// what P does here, if anything: the closest of the fridge and the table
function homeAction() {
  if (!homeInRoom() || talking || seated || seatAnim || actAnim || (typeof lessonStep !== 'undefined' && lessonStep >= 0)) return null;
  const B = KBC.bought;
  if (homeNear(HOME_FRIDGE.x, HOME_FRIDGE.z, 1.0)) {
    if (B.some(homeIsCold)) return 'ireru';
    if (HOME.fridge.length) return 'dasu';
  }
  if (homeNear(HOME_TABLE.x, HOME_TABLE.z, 1.3)) {
    if (B.length) return 'oku';
    if (HOME.table.length) return 'tableToru';
  }
  return null;
}
function homeDo(a) {
  const B = KBC.bought;
  if (a === 'oku') {
    const before = HOME.table.length;
    HOME.table.push(...B.splice(0)); homeRedraw();
    const left = HOME.table.splice(HOME.tableFit);                 // what didn't fit goes back in your hands
    B.push(...left);
    if (HOME.table.length === before) return homeSay('テーブルが いっぱいです。', 'The table is full.', '桌子放满了。');
    sfxCloth(0, .3, .35);
    homeSay('テーブルに 置きました。', 'You put it on the table.', '放在桌上了。');
  } else if (a === 'tableToru') {
    B.push(...HOME.table.splice(0)); sfxCloth(0, .25, .3);
    homeSay('テーブルから 取りました。', 'You picked it up from the table.', '从桌上拿起来了。');
  } else if (a === 'ireru') {
    const cold = B.filter(homeIsCold), room = HOME_FRIDGE.slots.length - HOME.fridge.length;
    if (room <= 0) return homeSay('冷蔵庫が いっぱいです。', 'The fridge is full.', '冰箱放满了。');
    const go = cold.slice(0, room);
    for (const it of go) B.splice(B.indexOf(it), 1);
    HOME.fridge.push(...go); HOME.doorT = 2.6;
    homeSay('冷蔵庫に 入れました。', 'You put it in the fridge.', '放进冰箱了。');
    if (B.length) setTimeout(() => homeSay('ほかの ものは テーブルに 置きましょう。', 'Put the other things on the table.', '其他东西放在桌上吧。'), 2500);
  } else if (a === 'dasu') {
    B.push(...HOME.fridge.splice(0)); HOME.doorT = 2.6;
    homeSay('冷蔵庫から 出しました。', 'You took it out of the fridge.', '从冰箱拿出来了。');
  }
  homeHands(); homeRedraw();
}

// the P pill, above the E one (styled like #seat in index.html)
const homeStyle = document.createElement('style');
{ let css = '';
  for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; }
    for (const r of rules) if (r.cssText.includes('#seat')) css += r.cssText.replace(/#seat\b/g, '#homeP') + '\n'; }
  homeStyle.textContent = css + '#homeP{bottom:calc(env(safe-area-inset-bottom,0px) + 128px)}#homeP kbd,#homeP::before{background:#7FD3C9}'; }
document.head.appendChild(homeStyle);
const homeBtn = document.createElement('button'); homeBtn.type = 'button'; homeBtn.id = 'homeP';
document.body.appendChild(homeBtn);
let homeLabel = '', homeCur = null;
homeBtn.addEventListener('click', () => { if (homeCur) homeDo(homeCur); });
addEventListener('keydown', e => {
  if (e.key.toLowerCase() !== 'p' || e.repeat || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
  const a = homeAction(); if (a) homeDo(a);
});
(function homeTick() {
  requestAnimationFrame(homeTick);
  // a saved game: the goods come back once the store (and its products) is built
  if (HOME.pending && KB.items.length && R201.FY) {
    const P = HOME.pending, at = i => KB.items[i];
    HOME.pending = null;
    KBC.bought = (P.hands || []).map(at).filter(Boolean); KBC.bag = !!P.bag && KBC.bought.length > 0;
    HOME.table = (P.table || []).map(at).filter(Boolean); HOME.fridge = (P.fridge || []).map(at).filter(Boolean);
    kbBoughtRedraw(); homeRedraw();
  }
  // the fridge door swings open while things go in or out, then shuts
  const fd = R201.things && R201.things.fridge;
  if (fd) {
    if (HOME.doorT > 0) HOME.doorT -= 1 / 60;   // (≈ one frame)
    const want = HOME.doorT > 0 ? 1.5 : 0;
    if (Math.abs(HOME.door - want) > .001) {
      const was = HOME.door; HOME.door += (want - HOME.door) * .15;
      if (Math.abs(HOME.door - want) < .01) HOME.door = want;
      if (was === 0 || (HOME.door === 0 && was > 0)) sfxClip();
      fd.rotation.y = HOME.door;
      if (HOME.fg) HOME.fg.visible = HOME.door > .4;
    }
  }
  homeCur = homeAction();
  const v = homeCur && VERBS[homeCur], en = lang === 'en';
  const label = v ? `<kbd>P</kbd><span class="v"><b>${paperRuby(v.r)}</b><small>${en ? `<span class="ro">${v.ro} · </span>${v.en}` : v.zh}</small></span>` : '';
  if (label !== homeLabel) { homeLabel = label; homeBtn.innerHTML = label; }
  homeBtn.style.display = label ? 'block' : 'none';
})();

// the save (3693): items by their place in the store's list (KB.items is built the same every time)
function homeSave() {
  const ix = a => a.map(it => KB.items.indexOf(it)).filter(i => i >= 0);
  if (HOME.pending) return HOME.pending;
  return { hands: ix(KBC.bought), bag: !!KBC.bag, table: ix(HOME.table), fridge: ix(HOME.fridge) };
}
function homeLoad(h) { if (h && typeof h === 'object') HOME.pending = h; }
if (params.has('debug')) Object.assign(window, { HOME, homeAction, homeDo, homeIsCold, homeSave, homeLoad, homeRedraw, kbBoughtRedraw, R201 });
