// ---------------------------------------------------------------- a passer-by in 3D, walking the café-side sidewalk
// She walks the whole street with a canvas tote bag in her left hand: from みなと駅's entrance to the far end of the street,
// stands a moment, and walks back (she starts near カフェ みなと). Press E near her for a chat
// (36895-talk-walker.js): she stops and turns to you (a line with point: true would turn her toward みなと駅, -z, first).
// When the talk ends she bows and goes on with her walk. Her talk spot follows her along the sidewalk.
const WALKER3D = makePerson3d({
  skin: '#F1D2BC', hair: '#B9B6B0', hairStyle: 'bob', bun: true, glasses: true, glassesColor: '#8A6A5A',
  shirt: '#B98A9E', pants: '#5A5560', shoes: '#4A3A32', scale: .88,
});
people3d.walker = WALKER3D;
scene.add(WALKER3D.root);
WALKER3D.root.visible = false;   // until the café is built
{
  const P = WALKER3D, S = { placed: false, ends: null, leg: 1, pause: 0, line: null, act: null, still: 0, turnBack: 0, resume: 0, on: false, view: null };
  const fl = .15, toStation = Math.PI;   // the station is down the street toward -z
  const spot = { x: 0, z: 0, reach: 2.2, word: () => 'hanasu', act: () => startTalk(walkerTalk()), when: () => !talking && P.root.visible && (P.reach ? P.reach() : player.pos.x < cafeDoor.x - .2), y: 0 };   // P.reach: her morning in the konbini (368965)
  actions.push(spot);   // like addTalkSpot (365), but it moves with her, and only from the street (not through the café glass)
  const faceYou = () => P.goTo(P.root.position.x, P.root.position.z, Math.atan2(player.pos.x - P.root.position.x, player.pos.z - P.root.position.z));
  // her route: the open pavement on the building side (x = 5.0), drifting gently toward the curb (down to x = 4.46) a couple
  // of metres before anything in the way (bikes, crates, vending machines) and back after it. Worked out once from the
  // street's colliders (320), as points every half metre from みなと駅's entrance (z -86) to the far end of the street (z 105).
  const Z0 = -86, Z1 = 105, STEP = .5, XS = [5.0, 4.88, 4.76, 4.64, 4.55, 4.46];
  const clear = (x, z) => !colliders.some(b => b.max.y > .3 && b.min.y < 1.6 && x > b.min.x - .24 && x < b.max.x + .24 && z > b.min.z - .3 && z < b.max.z + .3);
  // s = -1: the same line on the other side of the street (the konbini's side, x -5.0)
  const makeRoute = (s = 1) => {
    const zs = [], xs = [];
    for (let z = Z0; z <= Z1; z += STEP) { zs.push(z); xs.push(XS.find(x => clear(s * x, z)) ?? XS[XS.length - 1]); }
    // ease the sideways moves: at most 6 cm per half metre walked, so she starts drifting out before an obstacle
    for (let i = 1; i < xs.length; i++) xs[i] = Math.min(xs[i], xs[i - 1] + .06);
    for (let i = xs.length - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] + .06);
    // keep only the corners (where the line bends), plus both ends
    return zs.map((z, i) => [s * xs[i], z]).filter((p, i, a) => i === 0 || i === a.length - 1 || Math.abs((a[i + 1][0] - p[0]) - (p[0] - a[i - 1][0])) > .001);
  };
  // walk on to the end she's heading for (leg 1: up the street, leg 0: back to the station), from wherever she is now
  const walkOn = () => {
    const z = P.root.position.z, pts = S.leg ? S.route.filter(p => p[1] > z + .2) : S.route.filter(p => p[1] < z - .2).reverse();
    if (!pts.length) return;
    const last = pts[pts.length - 1]; P.goTo(last[0], last[1], null, pts.slice(0, -1));
  };
  // her canvas tote bag, hanging from her left hand (it swings as she walks): natural canvas, two cloth handles
  {
    const canvas = std('#E4D7BC', { roughness: .95 }), bag = new THREE.Group(); P.hands[1].add(bag);
    bag.position.set(0, -.2, 0);
    mesh(new THREE.BoxGeometry(.07, .3, .3), canvas, 0, 0, 0, bag, false);
    mesh(new THREE.BoxGeometry(.074, .07, .2), std('#8FA37A', { roughness: .95 }), 0, -.02, 0, bag, false);   // a printed green band
    for (const z of [-.06, .06]) { const h = mesh(new THREE.TorusGeometry(.09, .012, 6, 14, Math.PI), canvas, 0, .15, 0, bag, false); h.rotation.y = Math.PI / 2; h.position.z = z * .2; h.scale.set(1, 1.25, 1); }
    bag.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });   // moves with her hand: never merged as static (300)
  }
  Object.assign(P, { S, makeRoute, walkOn });   // for her morning routine (368965)
  people3dStage.push(dt => {
    if (!S.placed) {
      if (!cafeDoor.reg) return;
      S.route = makeRoute();
      const z = cafeDoor.za - 3, at = S.route.reduce((b, p) => Math.abs(p[1] - z) < Math.abs(b[1] - z) ? p : b);
      P.root.position.set(at[0], fl, z); P.root.visible = true; P.speed = .75;   // she starts by the café, heading up the street
      S.placed = true; walkOn();
    }
    const T = talking && talking.script.who === 'walker' ? talking : null;
    const arrived = !P.path.length && P.target && Math.hypot(P.target.x - P.root.position.x, P.target.y - P.root.position.z) < .03;
    const busy = P.routine && P.routine(dt, arrived, T);   // her morning in the konbini (368965) drives her instead of the stroll
    // strolling: walk to one end, stand a moment, turn back
    if (!T && !S.resume && !busy) {
      if (arrived && !S.pause) S.pause = 1.6 + Math.random();
      if (S.pause && (S.pause -= dt) <= 0) { S.pause = 0; S.leg = 1 - S.leg; walkOn(); }
    }
    if (S.resume && (S.resume -= dt) <= 0) { S.resume = 0; if (!busy) walkOn(); }
    // the talk: stop and face you; on a point line, turn to the station first, then back to you
    if (T && T.line !== S.line) {
      const first = !S.line;
      S.line = T.line; S.still = 0; S.pause = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') {
        P.face = T.line.face || ''; S.act = T.line.act || null;
        if (T.line.give) setTimeout(() => { if (talking === T) holdKbFood(T.line.give); }, 1100);   // she hands you something (a 肉まん) as her hands come forward (36987)
        if (T.line.point) { P.goTo(P.root.position.x, P.root.position.z, toStation); S.turnBack = 2.6; }
        else if (first || !S.turnBack) faceYou();
      } else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > (T && T.line.point ? .7 : .35)) { P.act(S.act === 'wave' && P.busyHand && P.busyHand() ? 'nod' : S.act); S.act = null; }   // busyHand: the basket on her waving arm (368965)
    if (S.turnBack && (S.turnBack -= dt) <= 0) { S.turnBack = 0; if (T) faceYou(); }
    if (!T && S.line) { S.line = null; S.act = null; S.turnBack = 0; P.face = ''; S.resume = 1.6; }   // her bow plays out, then she walks on
    spot.x = P.root.position.x; spot.z = P.root.position.z;
    P.speaking = talkMouth(T);   // 365
    const near = Math.hypot(player.pos.x - P.root.position.x, player.pos.z - P.root.position.z) < 3.5;
    P.update(dt, T || near ? camera.position : null);
    // you stay where you are (even behind her): she turns round to you, and your view turns gently to her in one eased move
    if (T && !S.on) {
      S.on = true; S.pause = 0; faceYou();   // she stops and turns round to you straight away
      const ex = P.root.position.x - player.pos.x, ez = P.root.position.z - player.pos.z, yaw = Math.atan2(-ex, -ez);
      S.view = { t: 0, y0: player.yaw, dy: Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw)), p0: player.pitch, dp: Math.atan2(fl + 1.25 - camera.position.y, Math.hypot(ex, ez)) - player.pitch };
    }
    if (!T) S.on = false, S.view = null;
    if (T && S.view) {
      const V = S.view; V.t = Math.min(1, V.t + dt / 1.0); const e = V.t * V.t * (3 - 2 * V.t);
      player.yaw = V.y0 + V.dy * e; player.pitch = V.p0 + V.dp * e;
      if (V.t >= 1) S.view = null;
    }
  });
}
