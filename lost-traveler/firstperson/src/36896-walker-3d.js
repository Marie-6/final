// ---------------------------------------------------------------- a passer-by in 3D, walking the café-side sidewalk
// She walks the whole street with a canvas tote bag in her left hand: from みなと駅's entrance to the far end of the street,
// stands a moment, and walks back (she starts near カフェ みなと). Press E near her to ask the way
// (36895-talk-walker.js): she stops, turns to you, turns toward みなと駅 (south, -z) to point, then back to you.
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
  const spot = { x: 0, z: 0, reach: 2.2, word: () => 'kiku', act: () => startTalk(WALKER_TALK), when: () => !talking && player.pos.x < cafeDoor.x - .2, y: 0 };
  actions.push(spot);   // like addTalkSpot (365), but it moves with her, and only from the street (not through the café glass)
  const faceYou = () => P.goTo(P.root.position.x, P.root.position.z, Math.atan2(player.pos.x - P.root.position.x, player.pos.z - P.root.position.z));
  const walkOn = () => { const e = S.ends[S.leg]; P.goTo(e[0], e[1], null); };
  // her canvas tote bag, hanging from her left hand (it swings as she walks): natural canvas, two cloth handles
  {
    const canvas = std('#E4D7BC', { roughness: .95 }), bag = new THREE.Group(); P.hands[1].add(bag);
    bag.position.set(0, -.2, 0);
    mesh(new THREE.BoxGeometry(.07, .3, .3), canvas, 0, 0, 0, bag, false);
    mesh(new THREE.BoxGeometry(.074, .07, .2), std('#8FA37A', { roughness: .95 }), 0, -.02, 0, bag, false);   // a printed green band
    for (const z of [-.06, .06]) { const h = mesh(new THREE.TorusGeometry(.09, .012, 6, 14, Math.PI), canvas, 0, .15, 0, bag, false); h.rotation.y = Math.PI / 2; h.position.z = z * .2; h.scale.set(1, 1.25, 1); }
    bag.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });   // moves with her hand: never merged as static (300)
  }
  people3dStage.push(dt => {
    if (!S.placed) {
      if (!cafeDoor.reg) return;
      const x = 4.46;   // the walking line of the café-side sidewalk, clear of the wall lane and the curb lane (070, 310)
      S.ends = [[x, -86], [x, 105]];   // みなと駅's entrance (190) … the far end of the street
      P.root.position.set(x, fl, cafeDoor.za - 3); P.root.visible = true; P.speed = .75;   // she starts by the café, heading up the street
      S.placed = true; walkOn();
    }
    const T = talking && talking.script.who === 'walker' ? talking : null;
    const arrived = !P.path.length && P.target && Math.hypot(P.target.x - P.root.position.x, P.target.y - P.root.position.z) < .03;
    // strolling: walk to one end, stand a moment, turn back
    if (!T && !S.resume) {
      if (arrived && !S.pause) S.pause = 1.6 + Math.random();
      if (S.pause && (S.pause -= dt) <= 0) { S.pause = 0; S.leg = 1 - S.leg; walkOn(); }
    }
    if (S.resume && (S.resume -= dt) <= 0) { S.resume = 0; walkOn(); }
    // the talk: stop and face you; on a point line, turn to the station first, then back to you
    if (T && T.line !== S.line) {
      const first = !S.line;
      S.line = T.line; S.still = 0; S.pause = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') {
        P.face = T.line.face || ''; S.act = T.line.act || null;
        if (T.line.point) { P.goTo(P.root.position.x, P.root.position.z, toStation); S.turnBack = 2.6; }
        else if (first || !S.turnBack) faceYou();
      } else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > (T && T.line.point ? .7 : .35)) { P.act(S.act); S.act = null; }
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
