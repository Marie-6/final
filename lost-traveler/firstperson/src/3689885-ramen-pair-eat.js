// ---------------------------------------------------------------- eating ramen with chopsticks, for a seated person (used by 368989)
// The right hand holds a pair of 割り箸 over the bowl; the left hand rests on the table at the bowl's side. A bite: the
// chopsticks dip into the soup, lift a few noodles (they hang straight down from the tips), the person leans in and brings
// them up to the mouth, slurps them up (the noodles get shorter) and the hand goes back over the bowl.
// Both arms are placed with CAFE_SIP's two-bone IK (3689875), in the upper body's space, so the leaning is free.
//   const rig = ramenEatRig(person, bowl)   ramenBite(rig)   ramenBiting(rig)   ramenEatPose(rig, dt)  ← after person.update
const RAMEN_EAT = (() => {
  const TIP = .2;                                          // from the fist to the chopstick tips
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const MOUTH = V(0, .6, .155);                            // in the upper body's space, with the head bent a little over the bowl
  // key poses: time (s) · where the tips are (from the bowl's rim centre, or from the mouth) · which way the sticks point
  // (fist → tips) · lean of the body · head bent down · how long the noodles hang
  const KEYS = [
    { t: 0, from: 'bowl', at: V(-.02, .05, -.03), dir: V(.3, -.4, .85), lean: 0, head: .04, n: 0 },        // held over the bowl
    { t: .45, from: 'bowl', at: V(0, -.025, 0), dir: V(.25, -.65, .7), lean: .05, head: .14, n: 0 },        // down into the soup
    { t: .95, from: 'bowl', at: V(-.01, .17, -.03), dir: V(.4, -.3, .85), lean: .07, head: .14, n: .15 },   // a few noodles lifted out
    { t: 1.5, from: 'mouth', at: V(-.02, -.09, .14), dir: V(.7, -.1, .4), lean: .12, head: .2, n: .15 },   // up toward the face
    { t: 1.9, from: 'mouth', at: V(0, -.01, .02), dir: V(.75, .15, -.45), lean: .14, head: .2, n: .13 },   // at the mouth
    { t: 2.6, from: 'mouth', at: V(0, -.01, .02), dir: V(.75, .15, -.45), lean: .14, head: .18, n: 0 },    // slurped up
    { t: 3.3, from: 'bowl', at: V(-.02, .05, -.03), dir: V(.3, -.4, .85), lean: 0, head: .04, n: 0 },      // back over the bowl
  ];
  for (const k of KEYS) k.dir.normalize();
  return { TIP, MOUTH, KEYS, LEFT: V(.13, -.05, -.03), LEN: KEYS[KEYS.length - 1].t };
})();
function ramenEatRig(P, bowl) {
  const right = P.hands[0], left = P.hands[1], upper = P.rig.upper;
  const arms = [right, left].map((hand, i) => ({ hand, el: hand.parent, sh: hand.parent.parent, s: i ? 1 : -1 }));
  // the chopsticks, along the hand's z (see 3689875: CAFE_SIP.turn puts the hand's z where we point it)
  const stickM = std('#E6CB98', { roughness: .6 }), noodleM = std('#EFD98C', { roughness: .45 });
  const sticks = new THREE.Group(); right.add(sticks);
  for (const dx of [-.007, .007]) { const s = box(.006, .006, RAMEN_EAT.TIP + .05, stickM, 0, 0, (RAMEN_EAT.TIP - .05) / 2, sticks, false); s.position.x = dx; s.rotation.y = -dx * 1.5; }
  // the noodles at the tips: a few strands hanging down (kept upright in the world whatever the hand does)
  const nood = new THREE.Group(); nood.position.set(0, 0, RAMEN_EAT.TIP); right.add(nood);
  const strand = new THREE.CylinderGeometry(.0025, .0025, 1, 4); strand.translate(0, -.5, 0);
  for (const [x, z] of [[-.006, 0], [.004, .005], [.002, -.006], [-.002, .003]]) { const m = new THREE.Mesh(strand, noodleM); m.position.set(x, 0, z); nood.add(m); }
  nood.visible = false;
  for (const g of [sticks, nood]) g.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; dynamic.add(o); } });
  const B = new THREE.Vector3(); bowl.updateWorldMatrix(true, false); bowl.getWorldPosition(B); B.y += .1;   // the rim's centre
  return { P, arms, upper, neck: P.rig.neck, sticks, nood, B, t: -1, bl: new THREE.Vector3(), T: new THREE.Vector3(), tip: new THREE.Vector3(),
    d: new THREE.Vector3(), x: new THREE.Vector3(), y: new THREE.Vector3(), Qr: new THREE.Quaternion(), Ql: new THREE.Quaternion(), q: new THREE.Quaternion() };
}
const ramenBite = R => { if (R.t < 0) R.t = 0; };
const ramenBiting = R => R.t >= 0;
function ramenEatPose(R, dt) {
  const K = RAMEN_EAT.KEYS;
  let a = K[0], b = a, f = 0;
  if (R.t >= 0) {
    R.t += dt;
    if (R.t >= RAMEN_EAT.LEN) R.t = -1;
    else { let i = 0; while (K[i + 1].t < R.t) i++; a = K[i]; b = K[i + 1]; f = (R.t - a.t) / (b.t - a.t); f = f * f * (3 - 2 * f); }
  }
  const lerp = (u, w) => u + (w - u) * f;
  // lean in first, then find the bowl in the upper body's space
  R.upper.rotation.x += lerp(a.lean, b.lean);
  R.P.root.updateMatrixWorld(true);
  R.bl.copy(R.B); R.upper.worldToLocal(R.bl);
  const from = k => k.from === 'bowl' ? R.bl : RAMEN_EAT.MOUTH;
  R.tip.copy(from(a)).add(a.at); R.T.copy(from(b)).add(b.at); R.tip.lerp(R.T, f);
  R.d.copy(a.dir).lerp(b.dir, f).normalize();
  // the right hand: its z along the chopsticks, its y as close to up as it can be
  R.y.set(0, 1, 0).addScaledVector(R.d, -R.d.y).normalize();
  R.x.crossVectors(R.y, R.d);
  CAFE_SIP.turn(R.Qr, R.x, R.y, R.d);
  R.T.copy(R.tip).addScaledVector(R.d, -RAMEN_EAT.TIP);
  CAFE_SIP.reach(R.arms[0], R.T, R.Qr);
  // the left hand: on the table beside the bowl, steadying it
  R.T.copy(R.bl).add(RAMEN_EAT.LEFT);
  R.Ql.identity();
  CAFE_SIP.reach(R.arms[1], R.T, R.Ql);
  // the head bends over the bowl; the eyes half close while slurping
  if (R.neck) R.neck.rotation.x += lerp(a.head, b.head);
  if (R.t > 1.9 && R.t < 2.5) R.P.blink = .2;
  // the noodles: upright in the world, as long as they hang
  const n = lerp(a.n, b.n);
  R.nood.visible = n > .005;
  if (R.nood.visible) {
    R.P.root.updateMatrixWorld(true);
    R.nood.parent.getWorldQuaternion(R.q); R.nood.quaternion.copy(R.q.invert());
    R.nood.children.forEach((m, i) => { m.scale.y = n * (1 - i * .12); });
  }
}
