// ---------------------------------------------------------------- ディエゴ in 3D, half asleep at his desk in the 初級クラス
// He sits at the middle desk of the back row (150-build-the-school.js), facing the board, his homework open
// and a can of coffee beside it. When you come near he looks up at you; press E near him to talk
// (368946-talk-student.js): he stays seated, turns in his chair toward you, waves and nods.
const STUDENT3D = makePerson3d({
  skin: '#D9A77F', hair: '#2B1D16', shirt: '#C2703D', pants: '#3B3F47', shoes: '#F1EEE8', scale: .96,
});
people3d.student = STUDENT3D;
scene.add(STUDENT3D.root);
{
  const P = STUDENT3D, fl = SCH.FL, dx = -20.7, dz = 19.75, cz = dz - .5;   // his desk, and his chair behind it
  P.sit = true;
  P.root.position.set(dx, fl - .32 * .96, cz + .02); P.root.rotation.y = 0;   // facing the board (+z)
  // his homework sheet, a pencil and a can of coffee on the desk
  const top = fl + .73, notes = new THREE.Vector3(dx, top, dz - .05);
  const hw = new THREE.Group(); scene.add(hw);   // put away at lunchtime, when the two お弁当 come out
  box(.21, .004, .3, std('#FBFAF5', { roughness: .85 }), dx - .04, top + .002, dz - .08, hw, false);
  for (let k = 0; k < 4; k++) box(.12, .002, .004, std('#8D8D96'), dx - .06, top + .005, dz - .19 + k * .035, hw, false);   // half the answers
  // lunch (329 'lunch'): his お弁当 and yours, side by side on his desk; yours goes into your hands when he offers it
  const his = studentBento(scene), yours = studentBento(scene);
  his.g.position.set(dx + .02, top, dz - .1); yours.g.position.set(dx - .22, top, dz - .02); yours.g.rotation.y = .3;
  // and a chair pulled up into the aisle beside him, facing him: 'douzo' (368946) sits you down on it
  const chairX = dx + .95, chairZ = dz - .3, guestChair = new THREE.Group(); scene.add(guestChair);
  guestChair.position.set(chairX, fl, chairZ); guestChair.rotation.y = -Math.PI / 2;   // its back on the aisle side
  { const wood = std('#C9A57A', { roughness: .55 }), steel = std('#8E959E', { roughness: .4, metalness: .6 });   // like the classroom's (150)
    box(.4, .025, .38, wood, 0, .42, 0, guestChair); box(.38, .2, .02, wood, 0, .72, -.2, guestChair);
    for (const sx of [-.18, .18]) { box(.022, .42, .022, steel, sx, .21, .17, guestChair); box(.022, .82, .022, steel, sx, .41, -.18, guestChair); } }
  const lunchSeat = { x: chairX, z: chairZ, ry: -Math.PI / 2, yaw: Math.PI / 2, eye: 1.12, y: fl, noClass: true };   // not in `seats`: only he sits you here · noClass: no lesson starts (362)
  for (const o of [hw, his.g, yours.g, guestChair]) o.traverse(m => { if (m.isMesh) dynamic.add(m); });   // they come and go: never merged (300)
  const pen = cyl(.005, .005, .15, std('#3D7A5A'), dx + .09, top + .01, dz - .02, 6, scene, false); pen.rotation.set(Math.PI / 2, 0, -.6);
  cyl(.033, .033, .12, std('#3A2A22', { roughness: .35, metalness: .5 }), dx + .2, top + .06, dz + .08, 14, scene, false);   // the coffee can
  cyl(.034, .034, .03, std('#E9DFC9', { roughness: .4, metalness: .3 }), dx + .2, top + .08, dz + .08, 14, scene, false);   // its label band
  const S = { line: null, act: null, still: 0, chairTaken: false, move: null, on: false, given: false, giveIn: 0, sitIn: 0, mine: null, chat2: false, chat2In: 0, eatT: 0 };
  // ---- how he eats: his お弁当 in his left hand in front of him, chopsticks in his right, from the box up to his mouth.
  // Both hands are placed by the café couple's two-bone arm IK (3689875 CAFE_SIP.reach), in his upper body's space
  // (x: his left, y: up, z: forward; the mouth is at about (0, .62, .14)), after P.update has set the stock pose.
  const [armR, armL] = P.rig.arms;   // 315: arms[0] is his right arm (-x side)
  const hashi = new THREE.Group(); armR.hand.add(hashi); hashi.visible = false;   // they point along the hand's +z, 20 cm
  for (const x of [-.006, .006]) { const c = cyl(.002, .0035, .2, std('#B8875A', { roughness: .5 }), x, 0, .1, 6, hashi, false); c.rotation.x = Math.PI / 2; }
  hashi.traverse(m => { if (m.isMesh) dynamic.add(m); });
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const BOX_HAND = v3(.08, .25, .3);   // his left hand, holding the box in front of his chest
  const EAT_KEYS = [   // a bite: time (s) · chopstick tips · the way they point · head bent down
    { t: 0, tip: v3(.07, .34, .3), dir: v3(.25, -.6, .76), head: .18 },     // resting in the box
    { t: .45, tip: v3(.07, .315, .3), dir: v3(.25, -.6, .76), head: .26 },   // picking some up
    { t: .8, tip: v3(.07, .35, .3), dir: v3(.25, -.6, .76), head: .2 },
    { t: 1.4, tip: v3(.03, .58, .34), dir: v3(.05, .95, .3), head: .05 },    // lifted, the sticks turning toward him
    { t: 1.9, tip: v3(0, .625, .16), dir: v3(0, .35, -.94), head: .02 },     // into his mouth (the bite: a piece gets smaller)
    { t: 2.4, tip: v3(0, .62, .2), dir: v3(0, .3, -.95), head: 0 },
    { t: 3.1, tip: v3(.03, .58, .34), dir: v3(.05, .95, .3), head: .05 },
    { t: 3.7, tip: v3(.07, .34, .3), dir: v3(.25, -.6, .76), head: .18 },    // back in the box, chewing
  ];
  const EAT_LEN = EAT_KEYS[EAT_KEYS.length - 1].t, Z = v3(0, 0, 1);
  const E = { t: -1, bit: false, tip: v3(0, 0, 0), dir: v3(0, 0, 1), hand: v3(0, 0, 0), Q: new THREE.Quaternion(), Ql: new THREE.Quaternion() };
  function eatPose(dt) {
    let a = EAT_KEYS[0], b = a, f = 0;
    if (E.t >= 0) {
      E.t += dt;
      if (E.t >= EAT_LEN) E.t = -1, E.bit = false;
      else { let i = 0; while (EAT_KEYS[i + 1].t < E.t) i++; a = EAT_KEYS[i]; b = EAT_KEYS[i + 1]; f = (E.t - a.t) / (b.t - a.t); f = f * f * (3 - 2 * f); }
      if (E.t > 1.9 && !E.bit) {   // the bite: one piece of his お弁当 gets smaller
        E.bit = true; const k = his.pieces.find(([p]) => p.visible);
        if (k) { k.left = (k.left ?? k[1]) - 1; k[0].scale.setScalar(Math.max(.001, k.left / k[1])); if (k.left <= 0) k[0].visible = false; }
      }
    }
    E.tip.lerpVectors(a.tip, b.tip, f); E.dir.lerpVectors(a.dir, b.dir, f).normalize();
    E.hand.copy(E.tip).addScaledVector(E.dir, -.2); E.Q.setFromUnitVectors(Z, E.dir);
    CAFE_SIP.reach(armR, E.hand, E.Q);
    CAFE_SIP.reach(armL, BOX_HAND, E.Ql);
    P.rig.neck.rotation.x += a.head + (b.head - a.head) * f;
  }
  // talk from the aisle beside him or in front of his desk; the greeting follows the time of day (studentTalk, 368946)
  // at lunchtime (329 'lunch', only if you said いいですね) it's the lunch talk instead
  // (once he's given you yours, it's the second half: how is it?)
  const lunchTalk = () => { if (!S.given) return STUDENT_LUNCH; S.chat2 = true; return STUDENT_LUNCH_EAT; };
  addAction(dx + .25, dz + .1, 1.7, () => 'hanasu', () => startTalk(goalStep === goalAt('lunch') ? lunchTalk() : studentTalk()), () => !talking && !konbiniNightOn(), 0);
  // you talk from wherever you are: you don't move, your view just turns gently to him
  const turn = (yaw, pitch, dur) => {
    const a = Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw));
    S.move = { t: 0, dur, y0: player.yaw, dy: a, p0: player.pitch, dp: pitch - player.pitch };
  };
  const turnStep = dt => {
    const M = S.move; if (!M) return;
    M.t = Math.min(1, M.t + dt / M.dur); const e = M.t * M.t * (3 - 2 * M.t);   // ease in and out
    player.yaw = M.y0 + M.dy * e; player.pitch = M.p0 + M.dp * e;
    if (M.t >= 1) S.move = null;
  };
  // seated beside him with your お弁当: E eats (360 toggleSeat), instead of standing up; when it's gone, E stands
  seatedActs.push({ when: () => seated && seated.seat === lunchSeat && holding && holding.food === 'bento', word: () => 'taberu', act: () => holding.eat() });
  people3dStage.push(dt => {
    if (!S.chairTaken) {   // his chair is taken, so you can't sit in it (the school's seats exist once the street is built)
      const i = seats.findIndex(s => Math.hypot(s.x - dx, s.z - cz) < .2);
      if (i >= 0) { seats.splice(i, 1); S.chairTaken = true; }
    }
    const T = talking && talking.script.who === 'student' ? talking : null;
    if (T && !S.on) {
      const ex = player.pos.x - dx, ez = player.pos.z - cz;
      S.on = true; turn(Math.atan2(ex, ez), Math.atan2(fl + 1.0 - camera.position.y, Math.hypot(ex, ez)), 1.0);
    }
    if (T && T.line !== S.line) {
      S.line = T.line; S.still = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
      if (T.line.id === 'yatta') talkMet.add('student:lunch');   // you said いいですね: lunch after the café (368946 studentLunchOn)
      if (T.line.sit) S.sitIn = .6, S.sat = true;   // you said yes: he pulls the chair up and you sit down beside him (below)
      if (T.script.lunch && T.line.goal === 'tanakaRoom' && S.chat2) talkMet.add('student:ate');   // lunch together, done: next time he talks about yakitori (368946)
      if (T.line.give && !S.given) S.giveIn = 1.1;   // he hands you your お弁当 as his hands come forward (below)
    }
    S.still += dt;
    if (S.giveIn > 0 && (S.giveIn -= dt) <= 0) { S.given = true; S.mine = holdStudentBento(); }
    if (S.sitIn > 0 && (S.sitIn -= dt) <= 0 && !seated && !seatAnim) sitDown(lunchSeat);
    // seated beside him (or standing by him), the talk pauses so you can eat (E); after your first bite he asks how it is
    const mySeat = seated && seated.seat === lunchSeat;
    const dist = Math.hypot(player.pos.x - dx, player.pos.z - cz);
    const myBites = S.mine ? S.mine.bites.reduce((n, b) => n + b.per - b.left, 0) : 0;
    if ((mySeat || dist < 2.6) && S.given && !S.chat2 && !talking && !actAnim && goalStep === goalAt('lunch') && (myBites >= 1 || holding !== S.mine)) {
      if ((S.chat2In += dt) > .8) { S.chat2 = true; startTalk(STUDENT_LUNCH_EAT); }
    } else S.chat2In = 0;
    if (S.given && !S.done && current === 'yoru') S.done = true;   // by night the lunch things are long gone
    if (S.given && !S.done && goalStep > goalAt('lunch') && !T && !(seated && seated.seat === lunchSeat) && dist > 6) S.done = true;   // you've walked off: lunch is over
    const lunch = goalStep === goalAt('lunch') || !!(T && T.script.lunch) || (S.given && !S.done);   // it stays while you're still at the table
    hw.visible = !lunch; his.g.visible = lunch; guestChair.visible = lunch && !!S.sat && current !== 'yoru';   // the chair only if you said you'd sit with him
    yours.g.visible = lunch && !S.given;   // once yours is in your hands, only his is left
    // after he gives you yours, he eats his: the box in his left hand, a bite now and then while he isn't talking
    const eating = lunch && S.given && (his.pieces.some(([p]) => p.visible) || E.t >= 0);
    if (eating !== hashi.visible) {
      hashi.visible = eating;
      if (eating) { armL.hand.add(his.g); his.g.position.set(-.01, .05, .02); his.g.rotation.set(0, 0, 0); his.g.scale.setScalar(.85); }
      else { scene.add(his.g); his.g.position.set(dx + .02, top, dz - .1); his.g.rotation.set(0, 0, 0); his.g.scale.setScalar(1); }   // the empty box, back on the desk
    }
    if (konbiniNightOn()) return;   // at night he's at みなとマート with やまださん (368999 places him and runs his pose)
    if (eating && E.t < 0 && !P.speaking && (S.eatT += dt) > 2.2) { S.eatT = 0; E.t = 0; }
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    if (!T && S.on) { S.on = false; S.line = null; S.act = null; P.face = ''; S.move = null; }
    if (T) turnStep(dt);
    // while you talk he turns sideways in his chair toward you (at most a quarter turn), then back to his homework
    const withYou = T || (seated && seated.seat === lunchSeat);   // sitting with him: he stays turned to you
    const want = withYou ? THREE.MathUtils.clamp(Math.atan2(player.pos.x - dx, player.pos.z - cz), -1.6, 1.6) : 0;
    P.root.rotation.y += (want - P.root.rotation.y) * Math.min(1, dt * 3);
    P.speaking = talkMouth(T);   // 365
    const near = Math.hypot(player.pos.x - dx, player.pos.z - cz) < 2.6 && Math.abs(player.fy - fl) < 1.5;
    P.update(dt, T || near ? camera.position : notes);
    if (eating) eatPose(dt);   // after the stock pose: his hands on the box and the chopsticks
  });
}
// ---- an お弁当 from みなとマート: a black tray, rice with a pickled plum, karaage, a slice of tamagoyaki and lettuce.
// pieces: the parts you eat (rice, karaage, egg), each made smaller a bite at a time
function studentBento(parent) {
  const g = new THREE.Group(); parent.add(g);
  const M = (c, o = {}) => std(c, { roughness: .6, ...o });
  box(.2, .028, .15, M('#17171A', { roughness: .35 }), 0, .014, 0, g, false);   // the tray
  box(.204, .006, .154, M('#C23B2E', { roughness: .4 }), 0, .025, 0, g, false);   // its red rim
  const rice = new THREE.Group(); rice.position.set(-.048, .03, 0); g.add(rice);
  box(.09, .014, .13, M('#F6F3EA', { roughness: .9 }), 0, 0, 0, rice, false);
  mesh(new THREE.SphereGeometry(.011, 10, 8), M('#B3263A', { roughness: .5 }), 0, .009, 0, rice, false);   // the 梅干し
  box(.085, .008, .06, M('#78B84A', { roughness: .7 }), .05, .03, -.03, g, false);   // lettuce
  const kara = new THREE.Group(); kara.position.set(.05, .04, -.03); g.add(kara);
  for (const [x, z] of [[-.02, -.008], [.004, .012], [.026, -.01]]) mesh(new THREE.SphereGeometry(.016, 10, 8), M('#B8722E', { roughness: .85 }), x, 0, z, kara, false);
  const egg = new THREE.Group(); egg.position.set(.05, .036, .04); g.add(egg);
  box(.07, .018, .035, M('#F2C230', { roughness: .6 }), 0, 0, 0, egg, false);
  return { g, pieces: [[rice, 3], [kara, 2], [egg, 1]] };
}
// your お弁当 in your hands, low in front of you, and your chopsticks coming in from the right. E (350 drink → H.eat, or 360
// seatedActs when you sit beside him): the chopsticks dip in, pick up a bite (rice, karaage, egg), bring it up to your
// mouth and go back down; the box stays in your hand. The last bite puts it all away with ごちそうさまでした.
const MY_HASHI_REST = new THREE.Vector3(.13, -.1, .12), MY_HASHI_MOUTH = new THREE.Vector3(.12, -.12, .05);   // where the hand is, from the tips
function holdStudentBento() {
  if (holding) camera.remove(holding.g);
  if (!camera.parent) scene.add(camera);
  const G = new THREE.Group(); camera.add(G);
  const B = studentBento(G); B.g.position.set(.1, -.22, -.4); B.g.rotation.set(.8, -.2, 0); B.g.scale.setScalar(.6);   // low, tipped toward you: clearly in your hands
  const hs = new THREE.Group(); G.add(hs);   // your chopsticks: from the hand (the group's origin) along +z to the tips
  for (const x of [-.005, .005]) { const c = cyl(.0015, .003, .2, std('#C0392B', { roughness: .4 }), x, 0, .1, 6, hs, false); c.rotation.x = Math.PI / 2; }
  const bit = mesh(new THREE.SphereGeometry(.009, 10, 8), std('#F6F3EA', { roughness: .8 }), 0, 0, 0, G, false); bit.visible = false;   // the bite on the tips
  const H = { g: G, food: 'bento', box: B.g, hs, bit, bites: B.pieces.map(([p, per]) => ({ p, left: per, per })), tip: new THREE.Vector3(), from: new THREE.Vector3() };
  H.eat = () => myBentoBite(H);
  myHashiAt(H, myHashiRest(H), MY_HASHI_REST);
  toast(`お弁当 · ${lang === 'en' ? 'E: 食べる (taberu) · eat' : 'E：食べる · 吃'}`, 2200);
  return holding = H;
}
// the next bite's spot in the box, as seen from the camera (just above the food)
function myHashiRest(H) {
  const b = H.bites.find(x => x.left > 0) || H.bites[0];
  H.box.updateMatrix(); return b.p.position.clone().add(new THREE.Vector3(0, .015, 0)).applyMatrix4(H.box.matrix);
}
// put the chopsticks with their tips at `tip` and the hand `off` away from them
function myHashiAt(H, tip, off) {
  const hand = tip.clone().add(off), d = tip.clone().sub(hand), len = d.length();
  H.hs.position.copy(hand); H.hs.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()); H.hs.scale.set(1, 1, len / .2);
  H.bit.position.copy(tip); H.tip.copy(tip);
}
function myBentoBite(H) {
  const b = H.bites.find(x => x.left > 0); if (!b || actAnim) return;
  const food = myHashiRest(H), dip = food.clone().add(new THREE.Vector3(0, -.012, 0)), mouth = new THREE.Vector3(0, -.075, -.17);
  const off = new THREE.Vector3(), tip = new THREE.Vector3(), ease = k => k * k * (3 - 2 * k);
  H.bit.material.color.set({ 3: '#F6F3EA', 2: '#B8722E', 1: '#F2C230' }[b.per]);   // rice, karaage, egg
  let picked = false, eaten = false;
  playAnim(1.5, k => {
    if (k < .25) { const f = ease(k / .25); tip.lerpVectors(food, dip, f); off.copy(MY_HASHI_REST); }                // into the box
    else if (k < .35) { tip.copy(dip); off.copy(MY_HASHI_REST); }                                                   // pick it up
    else if (k < .7) { const f = ease((k - .35) / .35); tip.lerpVectors(dip, mouth, f); off.lerpVectors(MY_HASHI_REST, MY_HASHI_MOUTH, f); }   // up to your mouth
    else if (k < .8) { tip.copy(mouth); off.copy(MY_HASHI_MOUTH); }
    else { const f = ease((k - .8) / .2); tip.lerpVectors(mouth, myHashiRest(H), f); off.lerpVectors(MY_HASHI_MOUTH, MY_HASHI_REST, f); }   // back down
    if (k > .3 && !picked) { picked = true; b.left--; b.p.scale.setScalar(Math.max(.001, b.left / b.per)); if (!b.left) b.p.visible = false; H.bit.visible = true; }
    if (k > .75 && !eaten) { eaten = true; H.bit.visible = false; if (typeof sfxHiss === 'function') { sfxLevel('gate'); sfxHiss(0, .06, .05); sfxHiss(.12, .05, .04); } }
    myHashiAt(H, tip, off);
  }, () => {
    if (H.bites.some(x => x.left > 0)) return;
    camera.remove(H.g); if (holding === H) holding = null; dinnerEaten();   // 36990 (only counts at dinner time)
    toast(lang === 'en' ? 'ごちそうさまでした！ · gochisōsama deshita · That was good!' : 'ごちそうさまでした！ · 我吃好了', 2200);
  });
}
// ---- testing: ?debug&title=0&jump=lunch puts you beside him at lunchtime and opens the lunch talk (jump=student: the first chat)
if (params.has('debug') && /^(lunch|student)$/.test(params.get('jump') || '')) (function jumpToStudent() {
  if (document.getElementById('loading') || document.body.classList.contains('title') || document.body.classList.contains('intro')) return setTimeout(jumpToStudent, 300);
  const lunch = params.get('jump') === 'lunch';
  if (lunch) { talkMet.add('student'); talkMet.add('student:lunch'); goalReach(goalAt('lunch')); }
  if (!params.get('t')) setTime(lunch ? 'hiru' : 'asa');
  seated = null; eyeY = 1.62;
  const x = -19.65, z = 20.25, fl = SCH.FL;   // the aisle beside his desk (clear of the lunch chair)
  player.pos.set(x, 0, z); player.fy = fl; frame.fy = fl;
  player.yaw = Math.atan2(x + 20.7, z - 19.25); player.pitch = -.15;
  setTimeout(() => startTalk(lunch ? STUDENT_LUNCH : studentTalk()), 600);
})();
