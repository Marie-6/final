// ---------------------------------------------------------------- さき and りょう drinking their coffee (used by 368988)
// A cup and saucer for a seated person, and a careful sip instead of the stock 'sip' gesture (315): the left hand holds the
// saucer in the lap, the right hand holds the cup by its handle, resting on the saucer. To drink, the cup is lifted to just
// in front of the lips (never into the face), tipped, held while the eyes close, tipped back and set down on the saucer.
// Both arms are placed with a small two-bone IK, so the hands go exactly where the cup and saucer need them.
//   const rig = cafeSipRig(person, { rest, onTable })   cafeSip(rig)   cafeSipping(rig)   cafeSipPose(rig, dt)  ← after person.update
//   rest: where the cup rests, in the upper body's space (default: on the saucer in the lap) · onTable: the saucer stays on a
//   table under it (held still by the upper body; the left arm is left alone) instead of in the left hand.
//   rig.cup, rig.saucer: the two groups (hide them to put a set-down copy on the table instead)
const CAFE_SIP = (() => {
  const L1 = .25, L2 = .24;                      // upper arm, forearm (shoulder → elbow → hand, 315)
  const v = new THREE.Vector3(), h = new THREE.Vector3(), e = new THREE.Vector3(), d = new THREE.Vector3(), t = new THREE.Vector3();
  const q = new THREE.Quaternion(), qt = new THREE.Quaternion(), qp = new THREE.Quaternion(), qe = new THREE.Quaternion(), m = new THREE.Matrix4();
  const X = new THREE.Vector3(1, 0, 0);
  // put arm A's hand at T (in the upper body's space), its elbow out to the side and a little down, the hand turned to Qh
  function reach(A, T, Qh) {
    v.copy(T).sub(A.sh.position); const dist = THREE.MathUtils.clamp(v.length(), .03, L1 + L2 - .002); v.normalize();
    const bend = Math.PI - Math.acos(THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1));
    A.el.rotation.set(-bend, 0, 0);
    h.set(0, -L1 - L2 * Math.cos(-bend), -L2 * Math.sin(-bend)).normalize();
    q.setFromUnitVectors(h, v);
    e.set(0, -1, 0).applyQuaternion(q); e.addScaledVector(v, -e.dot(v));                       // where the elbow is now…
    d.set(A.s * .75, -1, -.1).normalize(); d.addScaledVector(v, -d.dot(v));                    // …and where it should be
    if (e.lengthSq() > 1e-8 && d.lengthSq() > 1e-8) { e.normalize(); d.normalize(); qt.setFromAxisAngle(v, Math.atan2(t.crossVectors(e, d).dot(v), e.dot(d))); q.premultiply(qt); }
    A.sh.quaternion.copy(q);
    qp.copy(q).multiply(A.el.quaternion).invert();                                            // the hand: its parents' turn undone
    A.hand.quaternion.copy(qp).multiply(Qh);
  }
  // a hand's turn from its axes in upper-body space (x, y, z → columns)
  const turn = (out, x, y, z) => out.setFromRotationMatrix(m.makeBasis(x, y, z));
  return { reach, turn, X };
})();
function cafeSipRig(P, o = {}) {
  const white = std('#F6F3EE', { roughness: .35 }), coffee = std('#3A2116');
  const right = P.hands[0], left = P.hands[1], upper = right.parent.parent.parent;
  const arms = [right, left].map((hand, i) => ({ hand, el: hand.parent, sh: hand.parent.parent, s: i ? 1 : -1 }));
  const neck = upper.children.find(c => c.isGroup && Math.abs(c.position.y - .58) < 1e-4);
  // the cup, held by its handle: in the right hand's space its axis is z and the handle points at the hand (+y)
  const cup = new THREE.Group(); cup.position.set(0, -.075, 0); cup.rotation.x = Math.PI / 2; right.add(cup);
  mesh(new THREE.CylinderGeometry(.036, .03, .08, 20), white, 0, 0, 0, cup, false);
  mesh(new THREE.TorusGeometry(.036, .004, 6, 20), white, 0, .04, 0, cup, false).rotation.x = Math.PI / 2;   // rounded rim
  mesh(new THREE.CylinderGeometry(.032, .032, .003, 20), coffee, 0, .028, 0, cup, false);                 // the coffee
  const hd = mesh(new THREE.TorusGeometry(.017, .005, 6, 12, Math.PI), white, 0, .002, -.036, cup, false); hd.rotation.set(0, Math.PI / 2, -Math.PI / 2);
  // the saucer, on the palm of the left hand
  const rest = o.rest || [.02, .29, .28], saucer = new THREE.Group();
  if (o.onTable) { saucer.position.set(rest[0], rest[1] - .045, rest[2]); upper.add(saucer); } else { saucer.position.set(0, .058, 0); left.add(saucer); }
  mesh(new THREE.CylinderGeometry(.068, .045, .01, 24), white, 0, 0, 0, saucer, false);
  mesh(new THREE.TorusGeometry(.066, .003, 5, 24), white, 0, .005, 0, saucer, false).rotation.x = Math.PI / 2;
  for (const g of [cup, saucer]) g.traverse(o => { if (o.isMesh) { o.userData.noCollide = true; dynamic.add(o); } });   // they move: never merged (300)
  return { P, arms, neck, cup, saucer, rest, onTable: !!o.onTable, t: -1, k: 0, Qr: new THREE.Quaternion(), Ql: new THREE.Quaternion(), T: new THREE.Vector3(), up: new THREE.Vector3(), out: new THREE.Vector3(), y: new THREE.Vector3(), x: new THREE.Vector3() };
}
// the sip, as key poses: time (s) · cup centre in the upper body's space · how far it is tipped toward the mouth · head tilt
const CAFE_SIP_KEYS = [
  { t: 0, c: 'rest', tip: 0, head: 0 },                 // resting on the saucer
  { t: .35, c: 'lift', tip: 0, head: 0 },               // lifted off the saucer
  { t: 1.15, c: [.0, .56, .25], tip: .15, head: .06 },  // up in front of the chin (a glance down at it)
  { t: 1.65, c: [.0, .6, .215], tip: .65, head: -.04 }, // at the lips, tipped
  { t: 2.45, c: [.0, .61, .215], tip: .85, head: -.1 }, // drinking: tipped a little more, head back a touch
  { t: 2.95, c: [.0, .57, .245], tip: .2, head: .02 },  // tipped back, away from the mouth
  { t: 3.85, c: 'lift', tip: 0, head: 0 },             // down over the saucer
  { t: 4.15, c: 'rest', tip: 0, head: 0 },             // set down
];
const CAFE_SIP_LEN = CAFE_SIP_KEYS[CAFE_SIP_KEYS.length - 1].t;
const cafeSip = R => { if (R.t < 0) R.t = 0; };
const cafeSipping = R => R.t >= 0;
function cafeSipPose(R, dt) {
  let a = CAFE_SIP_KEYS[0], b = a, f = 0;
  if (R.t >= 0) {
    R.t += dt;
    if (R.t >= CAFE_SIP_LEN) { R.t = -1; R.after = 1.4; }
    else {
      let i = 0; while (CAFE_SIP_KEYS[i + 1].t < R.t) i++;
      a = CAFE_SIP_KEYS[i]; b = CAFE_SIP_KEYS[i + 1]; f = (R.t - a.t) / (b.t - a.t); f = f * f * (3 - 2 * f);
    }
  }
  const lerp = (u, w) => u + (w - u) * f, rs = R.rest;
  const at = c => c === 'rest' ? rs : c === 'lift' ? [rs[0] - .01, rs[1] + .04, rs[2]] : c, ca = at(a.c), cb = at(b.c);
  const tip = lerp(a.tip, b.tip), cx = lerp(ca[0], cb[0]), cy = lerp(ca[1], cb[1]), cz = lerp(ca[2], cb[2]);
  // the cup: upright, or its top tipped back toward the mouth; the hand is beside it on the outside, holding the handle
  R.up.set(0, Math.cos(tip), -Math.sin(tip));
  R.y.set(-1, 0, .25).normalize(); R.y.addScaledVector(R.up, -R.y.dot(R.up)).normalize();
  R.x.crossVectors(R.y, R.up);
  CAFE_SIP.turn(R.Qr, R.x, R.y, R.up);
  R.T.set(cx, cy, cz).addScaledVector(R.y, .075);
  CAFE_SIP.reach(R.arms[0], R.T, R.Qr);
  // the saucer: level in the left hand, under where the cup rests (it rises a little while the cup is away)
  if (!R.onTable) {
    const away = R.t >= 0 ? Math.min(1, Math.min(R.t, CAFE_SIP_LEN - R.t) / .6) : 0;
    R.Ql.identity();
    R.T.set(rs[0], rs[1] - .04 - .005 - .058 + away * .03, rs[2] - away * .02);
    CAFE_SIP.reach(R.arms[1], R.T, R.Ql);
  }
  // the head tips with the cup, and the eyes close while drinking
  if (R.neck) R.neck.rotation.x += lerp(a.head, b.head);
  if (R.t > 1.6 && R.t < 2.8) R.P.blink = .2;
  if (R.after > 0) {   // a small contented smile after (unless their face is already showing something)
    if (!R.P.face) { R.P.face = 'smile'; R.smiled = true; }
    if ((R.after -= dt) <= 0 && R.smiled) { R.smiled = false; if (R.P.face === 'smile') R.P.face = ''; }
  }
}
