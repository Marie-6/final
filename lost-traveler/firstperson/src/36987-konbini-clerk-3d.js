// ---------------------------------------------------------------- the clerk in 3D, behind みなとマート's register (the store: 179)
// He stands by the second register, between the hot-snack warmer and the 肉まん steamer, in the store's uniform: a green
// shirt with the three stripes across the chest and a name badge. Walk in and he calls いらっしゃいませ！ (the ramen cook's
// caption, 36985). Press E at the register to talk (36986-konbini-clerk-talk.js): he walks to the warmer or the steamer for
// your order, comes back, and hands it over. E eats it, a bite at a time, the way the coffee is drunk (350 drink → H.eat).
const CLERK3D = makePerson3d({ skin: '#F0CBA8', hair: '#2B2420', shirt: '#4FA673', pants: '#2E3138', shoes: '#22252B', scale: 1.0 });
{ const U = CLERK3D.rig.upper, add = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .6 })); m.position.set(x, y, z); U.add(m); m.userData.noCollide = true; dynamic.add(m); return m; };
  STORE_BRANDS[0].stripes.forEach((c, i) => {   // the store's three stripes round the chest, flattened like the torso
    const r = add(new THREE.TorusGeometry(.186, .009, 6, 36), c, 0, .34 - i * .025, 0); r.rotation.x = Math.PI / 2; r.scale.set(1, .7, 1); });
  add(new THREE.BoxGeometry(.07, .03, .006), '#F7F5EE', -.075, .4, .132).rotation.x = -.15;   // the name badge
}
COOK_NAME.tenin = { jp: '{店員|てんいん}さん', en: 'The clerk', zh: '店员' };   // for the welcome caption (36985 cookSay)
people3d.tenin = CLERK3D;
scene.add(CLERK3D.root);
CLERK3D.root.visible = false;   // until the store is built

// ---- what he hands you: the food in its paper, held in front of you. pieces: eaten a bite at a time (per bites each)
function holdKbFood(id, n = 1) {
  if (holding) camera.remove(holding.g);
  if (!camera.parent) scene.add(camera);
  const g = new THREE.Group(); g.position.set(.18, -.19, -.42); camera.add(g);
  const M = (c, o = {}) => std(c, { roughness: .6, ...o }), paper = M('#F4EEDF', { roughness: .9, side: THREE.DoubleSide });
  const pieces = [];
  let per = 3;
  if (id === 'niku') {
    for (let i = 0; i < n; i++) {
      const b = new THREE.Group(); b.position.set((i - (n - 1) / 2) * .075, 0, 0); g.add(b);
      mesh(new THREE.CylinderGeometry(.04, .04, .002, 20), paper, 0, -.002, 0, b, false);
      const bun = mesh(new THREE.SphereGeometry(.038, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#FBF7EE', { roughness: .8 }), 0, 0, 0, b, false); bun.scale.y = .85;
      mesh(new THREE.ConeGeometry(.008, .012, 8), M('#F1EADB'), 0, .034, 0, b, false);   // the twist on top
      pieces.push(b);
    }
  } else if (id === 'karaage' || id === 'takoyaki') {
    per = 1;
    const tako = id === 'takoyaki';
    if (tako) { mesh(new THREE.BoxGeometry(.13, .006, .07), M('#D9C49A', { roughness: .9 }), 0, 0, 0, g, false); }        // the wooden boat
    else mesh(new THREE.BoxGeometry(.07, .06, .05), M('#E8473A'), 0, .02, 0, g, false);   // the paper cup
    const k = tako ? 6 : 5;
    for (let i = 0; i < k; i++) {
      const x = tako ? -.042 + (i % 3) * .042 : -.018 + (i % 3) * .018, z = tako ? (i < 3 ? -.016 : .016) : (i % 2) * .01 - .005, y = tako ? .02 : .055 + Math.floor(i / 3) * .016;
      const ball = mesh(new THREE.SphereGeometry(tako ? .02 : .016, 10, 8), M(tako ? '#C98A3E' : '#B8722E', { roughness: .7 }), x, y, z, g, false);
      if (tako) { ball.scale.y = .85; mesh(new THREE.SphereGeometry(.014, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .25, 1), M('#4A2A1A', { roughness: .3 }), 0, .0185, 0, ball, false); }   // a dab of sauce on top
      pieces.push(ball);
    }
  } else if (id === 'korokke') {
    const p = new THREE.Group(); g.add(p);
    const c = mesh(new THREE.SphereGeometry(.045, 16, 10), M('#C98B3A', { roughness: .85 }), 0, .02, 0, p, false); c.scale.set(1, .4, .75);
    mesh(new THREE.CylinderGeometry(.05, .05, .045, 18, 1, true, Math.PI * .5, Math.PI), paper, 0, .012, 0, g, false);   // the paper sleeve
    pieces.push(p);
  } else if (id === 'furanku') {
    const p = new THREE.Group(); p.rotation.z = .25; g.add(p);
    mesh(new THREE.CapsuleGeometry(.016, .11, 4, 10), M('#B8462E', { roughness: .5 }), 0, .06, 0, p, false);
    mesh(new THREE.CylinderGeometry(.003, .003, .1, 6), M('#E2CFA6'), 0, -.03, 0, g, false).rotation.z = .25;   // the stick
    pieces.push(p);
  } else {   // the burger, in its paper wrap
    const p = new THREE.Group(); g.add(p);
    const top = mesh(new THREE.SphereGeometry(.045, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#D9A04A', { roughness: .6 }), 0, .03, 0, p, false); top.scale.y = .7;
    mesh(new THREE.CylinderGeometry(.046, .046, .012, 18), M('#5A3520'), 0, .022, 0, p, false);
    mesh(new THREE.CylinderGeometry(.048, .048, .004, 18), M('#7CB648'), 0, .03, 0, p, false);
    mesh(new THREE.CylinderGeometry(.044, .042, .016, 18), M('#D9A04A'), 0, .008, 0, p, false);
    mesh(new THREE.CylinderGeometry(.052, .05, .03, 18, 1, true), paper, 0, .01, 0, g, false);
    pieces.push(p);
  }
  const it = KB_HOT.find(h => h.id === id);
  toast(`${it.jp.replace(/\{([^|}]+)\|[^}]+\}/g, '$1')} · ${lang === 'en' ? 'E: 食べる (taberu) · eat' : 'E：食べる · 吃'}`, 2200);
  holding = { g, food: id, eat: () => kbEatBite(), bites: pieces.map(p => ({ p, left: per, per })) };
}
// one bite: up to your mouth, a piece gets smaller (or is gone), back down; the last bite ends it with ごちそうさま
function kbEatBite() {
  const H = holding; if (!H || !H.bites) return;
  const b = H.bites.find(x => x.left > 0); if (!b) return;
  playAnim(.9, k => {
    const up = Math.sin(Math.min(1, k) * Math.PI);
    H.g.position.set(.18 - up * .16, -.19 + up * .12, -.42 + up * .16);
    H.g.rotation.x = up * .4;
    if (k > .45 && !b.bit) { b.bit = true; b.left--; b.p.scale.setScalar(Math.max(.001, b.left / b.per)); if (!b.left) b.p.visible = false;
      if (typeof sfxHiss === 'function') { sfxLevel('gate'); sfxHiss(0, .06, .05); sfxHiss(.12, .05, .04); } }
  }, () => {
    b.bit = false;
    if (H.bites.some(x => x.left > 0)) return;
    camera.remove(H.g); if (holding === H) holding = null; dinnerEaten();   // 36990
    toast(lang === 'en' ? 'ごちそうさまでした！ · gochisōsama deshita · That was good!' : 'ごちそうさまでした！ · 我吃好了', 2200);
  });
}

function placeKonbiniClerk() {
  const K = KONBINI; if (!K.fx) return;
  const X = d => K.fx - d, F = .16;                                    // the floor (179's F)
  const cf = K.za + 2.8, z = K.za + 1.6;                               // the counter's front; the aisle behind it
  const home = [X(3.95), z, 0], cases = { warmer: [X(3.1), z, 0], steamer: [X(5.2), z, 0] };
  const stand = [X(3.95), cf + .6];                                    // where you stand to talk to him (beside the register's screen, so it never hides his face)
  const P = CLERK3D;
  P.root.position.set(home[0], F, home[1]); P.root.rotation.y = 0; P.root.visible = true; P.speed = 1.2;
  // (not while you hold his food: then E eats it). kbClerkScript (36988) adds お会計 when you carry goods
  addAction(stand[0], cf + .3, 1.6, () => 'hanasu', () => startTalk(kbClerkScript), () => !talking && !(holding && holding.food) && !KNIGHT.paying);   // (not while he's serving ディエゴ or やまださん at night: 3689995)
  const S = { line: null, order: 'niku', n: 1, act: null, give: false, fetch: 0, t: 0, inside: false };
  const arrived = () => !P.path.length && Math.hypot(P.target.x - P.root.position.x, P.target.y - P.root.position.z) < .03;
  P.goTo(...home);
  people3dStage.push(dt => {
    const T = talking && talking.script.who === 'tenin' ? talking : null;
    if (T && T.line !== S.line) {
      S.line = T.line;
      const L = T.line, by = L.by || 'npc';
      if (L.order) { S.order = L.order; S.n = L.n || 1; }
      if (L.fetch) { P.goTo(...cases[L.fetch]); S.fetch = 1; }
      if (by === 'npc') { P.face = L.face || ''; S.act = L.act || null; S.give = !!L.give; }
      else if (by === 'me') P.face = '';
    }
    // gestures wait until he is at the register (or at the case), never mid-walk
    if (S.act && arrived() && !S.fetch) {
      P.act(S.act); S.act = null;
      if (S.give) { S.give = false; setTimeout(() => holdKbFood(S.order, S.n), 900); }   // as his hands come forward
    }
    // fetching: walk to the case, reach in with the tongs, walk back, then the talk goes on
    if (S.fetch === 1 && arrived()) { S.fetch = 2; S.t = 0; P.act('offer'); sfxTone(900, .5, .05, .03); }
    else if (S.fetch === 2 && (S.t += dt) > 2.0) { S.fetch = 3; P.goTo(...home); }
    else if (S.fetch === 3 && arrived()) { S.fetch = 0; talkRelease(); }
    if (!T && S.line) { S.line = null; P.face = ''; S.act = null; S.fetch = 0; P.goTo(...home); }
    // walking in: いらっしゃいませ！ from behind the counter
    const inside = inKonbini(player.pos.x, player.pos.z);
    if (inside && !S.inside && !T && !KNIGHT.paying) setTimeout(() => { if (inKonbini(player.pos.x, player.pos.z) && !talking) { cookSay({ ...COOK_LINES.irasshai, who: 'tenin' }); P.act('bow'); } }, 700);
    S.inside = inside;
    P.speaking = talkMouth(T) || (ramenCapSayT > 0 && ramenCapEl.className === 'tenin') || konbiniNightClerkSays();   // 368999: checking out ディエゴ or やまださん at night
    P.update(dt, KNIGHT.paying ? KNIGHT.paying.root.position.clone().setY(F + 1.5) : T || (inside && Math.hypot(player.pos.x - home[0], player.pos.z - home[1]) < 6) ? camera.position : null);
    kbClerkPose(dt);   // scanning your goods at the checkout: his arm reaches for each one (36988)
    if (T) people3dFrame(P, F + 1.58, stand[0], stand[1], dt);
  });
}
