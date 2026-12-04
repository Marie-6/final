// ---------------------------------------------------------------- みなとマート: picking up products
// Look at any product in the konbini (shelves, fridges, the chilled case, the ice-cream freezer, magazines, fruit) and press E
// to take it: 取る. You can carry two in your hands; for a third the toast tells you to fetch a かご (a basket) from the stack
// by the door. With a basket you can carry up to twelve, and whatever was in your hands goes into it. Look at the empty spot
// a product came from and E puts it back: 戻す. An empty basket goes back on the stack the same way.
// The products are listed by 1785-konbini-goods.js (KB.items); taking one squeezes its vertices in the merged shelf mesh to a
// point, putting it back restores them. What you carry is drawn in front of the camera: in your hands, or in the basket.
// (Paying at the register comes with the clerk; for now the goods simply stay with you.)
const KBC = { hands: [], basket: null, aim: null, frame: -1, view: null, ray: new THREE.Ray(), max: 12 };
Object.assign(VERBS, {
  toru: { r: [['取', 'と'], ['る', '']], ro: 'toru', en: 'Pick up', zh: '拿起' },
  modosu: { r: [['戻', 'もど'], ['す', '']], ro: 'modosu', en: 'Put it back', zh: '放回去' },
  kagoMotsu: { r: [['かご', ''], ['を', ''], ['持', 'も'], ['つ', '']], ro: 'kago o motsu', en: 'Take a basket', zh: '拿购物篮' },
  kagoModosu: { r: [['かご', ''], ['を', ''], ['戻', 'もど'], ['す', '']], ro: 'kago o modosu', en: 'Put the basket back', zh: '把篮子放回去' },
});
let kbFrameNo = 0;
(function kbCount() { kbFrameNo++; requestAnimationFrame(kbCount); })();   // the aim is worked out at most once a frame
const kbCarried = it => KBC.hands.includes(it) || (KBC.basket || []).includes(it);

// a product's box in the world, worked out once from its shapes (flat cards and magazines get a little thickness)
function kbItemBox(it) {
  if (it.box) return it.box;
  const b = it.box = new THREE.Box3();
  for (const p of it.parts) { p.g.computeBoundingBox(); b.union(p.g.boundingBox); }
  const s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  b.expandByVector(new THREE.Vector3(Math.max(0, .03 - s.x) / 2, 0, Math.max(0, .03 - s.z) / 2));
  it.c = c; it.size = Math.max(s.x, s.y, s.z);
  return b;
}
// hide a product on the shelf (squeeze its vertices onto its first one) or show it again
function kbShow(it, on) {
  for (const p of it.parts) {
    if (!p.mesh) continue;
    const a = p.mesh.geometry.attributes.position, arr = a.array, i0 = p.start * 3, i1 = (p.start + p.count) * 3;
    if (!on) { p.saved = p.saved || arr.slice(i0, i1); for (let i = i0; i < i1; i += 3) { arr[i] = arr[i0]; arr[i + 1] = arr[i0 + 1]; arr[i + 2] = arr[i0 + 2]; } }
    else if (p.saved) arr.set(p.saved, i0);
    a.needsUpdate = true;
  }
  it.hidden = !on;
}
// the product under the centre of the view, within arm's reach (once a frame): a product on the shelf, or the empty spot of one you carry
function kbAim() {
  const f = kbFrameNo;
  if (f === KBC.frame) return KBC.aim;
  KBC.frame = f; KBC.aim = null;
  if (!KONBINI.fx || !inKonbini(player.pos.x, player.pos.z) || seated || seatAnim || actAnim) return null;
  camera.updateMatrixWorld();
  const o = camera.getWorldPosition(new THREE.Vector3()), d = camera.getWorldDirection(new THREE.Vector3()), hit = new THREE.Vector3();
  KBC.ray.set(o, d);
  // products still on the shelf come first (the one behind an empty spot can still be taken); an empty spot you
  // took something from is only aimed at when there's nothing left behind it
  let best = 1.9, bestGap = 1.9, gap = null;
  for (const it of KB.items) {
    const b = kbItemBox(it);
    if (Math.abs(it.c.x - o.x) > 2 || Math.abs(it.c.z - o.z) > 2) continue;
    if (it.hidden && !kbCarried(it)) continue;
    if (it.gate && !it.gate()) continue;                       // behind a closed fridge door
    if (it.ry !== null && (o.x - it.c.x) * Math.sin(it.ry) + (o.z - it.c.z) * Math.cos(it.ry) < 0) continue;   // its front faces away: the other side of the shelf
    if (!KBC.ray.intersectBox(b, hit)) continue;
    const dist = hit.distanceTo(o);
    if (it.hidden) { if (dist < bestGap) { bestGap = dist; gap = it; } }
    else if (dist < best) { best = dist; KBC.aim = it; }
  }
  // you take from the front of a facing, whichever pack in it you look at; an empty spot means the facing's next pack,
  // and only when the facing is empty is it 戻す (put back)
  if (KBC.aim) KBC.aim = kbFront(KBC.aim);
  if (gap && (!KBC.aim || best - bestGap > .3)) KBC.aim = kbFront(gap) || gap;
  return KBC.aim;
}

// the frontmost product still on the shelf in the same facing as it (same shelf, same side, same spot along the shelf)
function kbFront(it) {
  if (it.ry === null) return it.hidden ? null : it;
  const ry = it.ry, lx = Math.cos(ry), lz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
  let front = null, fd = -1;
  for (const o of KB.items) {
    if (o.hidden || !o.c || o.ry !== ry || Math.abs(o.c.y - it.c.y) > .03) continue;
    const dx = o.c.x - it.c.x, dz = o.c.z - it.c.z, ahead = dx * nx + dz * nz;
    if (Math.abs(dx * lx + dz * lz) < .02 && Math.abs(ahead) < .6 && ahead > fd - 1 && (front === null || ahead > fd)) { fd = ahead; front = o; }
  }
  return front;
}
// what you carry, in front of the camera: one product in each hand, or the red basket with everything in it
function kbModel(it, size) {
  kbItemBox(it);
  const inner = new THREE.Group(), outer = new THREE.Group();
  for (const p of it.parts) inner.add(new THREE.Mesh(p.g.clone().translate(-it.c.x, -it.c.y, -it.c.z), p.mat.userData.front || p.mat));
  inner.rotation.y = -(it.ry || 0);                                   // its front toward you
  outer.add(inner); outer.scale.setScalar(Math.min(1.3, size / it.size));
  return outer;
}
function kbBasketModel() {
  const g = new THREE.Group(), red = std('#D8382E', { roughness: .5 }), W = .3, D = .2, H = .12;
  mesh(new THREE.BoxGeometry(W, .01, D), red, 0, 0, 0, g, false);
  for (const [x, z, w, d] of [[0, D / 2, W, .01], [0, -D / 2, W, .01], [W / 2, 0, .01, D], [-W / 2, 0, .01, D]]) mesh(new THREE.BoxGeometry(w, H, d), red, x, H / 2, z, g, false);
  mesh(new THREE.TorusGeometry(.07, .006, 6, 16, Math.PI), std('#3A3E46', { roughness: .5 }), 0, H, 0, g, false);   // the handle
  return g;
}
function kbRedraw() {
  if (!camera.parent) scene.add(camera);
  if (KBC.view) { camera.remove(KBC.view); KBC.view.traverse(o => { if (o.isMesh && o.geometry !== undefined && o.userData.own !== false) o.geometry.dispose(); }); }
  const v = KBC.view = new THREE.Group(); camera.add(v);
  KBC.hands.forEach((it, i) => { const m = kbModel(it, .1); m.position.set(i ? -.24 : .24, -.22, -.5); m.rotation.set(.2, i ? .25 : -.25, 0); v.add(m); });
  if (KBC.basket) {
    const b = kbBasketModel(); b.position.set(-.16, -.36, -.5); b.rotation.set(.55, .25, 0); v.add(b);
    KBC.basket.forEach((it, i) => { const m = kbModel(it, .075); m.position.set(-.1 + (i % 4) * .065, .045 + Math.floor(i / 8) * .05, -.05 + Math.floor(i / 4) % 2 * .09); b.add(m); });
  }
}
const kbSay = (ja, en, zh) => toast(`${ja}<small style="opacity:.8;font-weight:500"> · ${lang === 'en' ? en : zh}</small>`, 2400);

function kbTake(it) {
  if (KBC.basket) {
    if (KBC.basket.length >= KBC.max) return kbSay('かごがいっぱい', 'Your basket is full', '篮子满了');
    KBC.basket.push(it);
  } else if (KBC.hands.length >= 2) {
    sfxTone(330, 0, .12, .05);
    return kbSay('<ruby>手<rt>て</rt></ruby>がいっぱい！ かごを <ruby>持<rt>も</rt></ruby>ってきてね', 'Your hands are full! Grab a shopping basket (かご) by the door', '手拿不下了！去门口拿个购物篮（かご）吧');
  } else KBC.hands.push(it);
  kbShow(it, false); sfxCloth(0, .16, .35);
  kbSay(`${it.name}を <ruby>取<rt>と</rt></ruby>った`, KBC.basket ? `Into the basket (${KBC.basket.length}/${KBC.max})` : `Picked up (${KBC.hands.length}/2 in your hands)`, KBC.basket ? `放进篮子（${KBC.basket.length}/${KBC.max}）` : `拿起来了（手上 ${KBC.hands.length}/2）`);
  kbRedraw();
}
function kbPutBack(it) {
  for (const list of [KBC.hands, KBC.basket || []]) { const i = list.indexOf(it); if (i >= 0) list.splice(i, 1); }
  kbShow(it, true); sfxCloth(0, .12, .25);
  kbSay(`${it.name}を <ruby>戻<rt>もど</rt></ruby>した`, 'Put back', '放回去了');
  kbRedraw();
}
// E on a product: take it, or put it back where it came from
const kbAct = { x: 0, z: 0, reach: 2.4, y: 0,
  when() { const it = kbAim(); if (!it) return false; kbItemBox(it); this.x = it.c.x; this.z = it.c.z; return true; },
  word() { const it = KBC.aim, v = VERBS[it.hidden ? 'modosu' : 'toru'];
    if (!it.hidden) { v.en = `Pick up · ${it.name}`; v.zh = `拿起 · ${it.name}`; }
    return it.hidden ? 'modosu' : 'toru'; },
  act() { const it = KBC.aim; if (it) it.hidden ? kbPutBack(it) : kbTake(it); } };
actions.push(kbAct);
// the fridge doors: 開ける to open one, 閉める to close it (they also close by themselves when you walk off: 179 konbiniTick)
const kbDoorNear = () => { if (!KONBINI.fridge.length || !inKonbini(player.pos.x, player.pos.z)) return null;
  let best = null, bd = .75; for (const d of KONBINI.fridge) { const dd = Math.abs(player.pos.z - d.z); if (Math.abs(player.pos.x - d.x) < 1.2 && dd < bd) { bd = dd; best = d; } } return best; };
actions.push({ x: 0, z: 0, reach: 1.4, y: 0, door: null,
  when() { const d = this.door = kbDoorNear(); if (!d) return false; this.x = d.x; this.z = d.z; return !(d.target && kbAim()); },
  word() { return this.door.target ? 'shimeru' : 'akeru'; },
  act() { const d = this.door; d.target = d.target ? 0 : 1; sfxTone(d.target ? 220 : 160, 0, .09, .05); sfxHiss(0, .25, d.target ? .05 : .02, { f: 900, q: .7 }); } });
// the basket stack by the door: take a basket (what's in your hands goes in), or put an empty one back
actions.push({ x: 0, z: 0, reach: 1.3, y: 0,
  when() { if (!KONBINI.kago) return false; this.x = KONBINI.kago.x; this.z = KONBINI.kago.z; return !kbAim() && (!KBC.basket || !KBC.basket.length); },
  word: () => KBC.basket ? 'kagoModosu' : 'kagoMotsu',
  act() {
    if (KBC.basket) { KBC.basket = null; kbSay('かごを <ruby>戻<rt>もど</rt></ruby>した', 'Basket put back', '把篮子放回去了'); }
    else { KBC.basket = KBC.hands.splice(0); kbSay('かごを <ruby>持<rt>も</rt></ruby>った', `Basket in hand: carry up to ${KBC.max}`, `拿了篮子：最多能装 ${KBC.max} 件`); }
    sfxCloth(0, .2, .4); kbRedraw();
  } });
if (params.has('debug')) Object.assign(window, { KBC, KB, kbAim, KONBINI });
