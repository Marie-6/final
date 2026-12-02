// ---------------------------------------------------------------- けんた in 3D, having a coffee at カフェ みなと
// He sits at the table for two in the middle of the café (160-cafe.js), his coffee on its saucer in front of him, taking a
// careful sip now and then (3689875-cafe-pair-sip.js). When you come near he looks up at you; press E to talk (36897-talk-cafe-guest.js): you stay where you are,
// your view turns gently to him, and he turns sideways in his chair to face you. Afterwards he goes back to his coffee.
const GUEST3D = makePerson3d({
  skin: '#EBC7A6', hair: '#2B211C', shirt: '#5F7D9C', pants: '#C9B79C', shoes: '#3A322C', scale: 1.0,
});
people3d.guest = GUEST3D;
scene.add(GUEST3D.root);
GUEST3D.root.visible = false;   // until the café is built
{
  const P = GUEST3D, S = { placed: false, x: 0, z: 0, line: null, act: null, still: 0, on: false, sipIn: 3, move: null, rig: null };
  const face0 = Math.PI / 2;   // facing the table (+x)
  P.sit = true;
  // your view turns gently to him (you don't move): one eased turn
  const turnView = (yaw, pitch, dur) => {
    S.move = { t: 0, dur, y0: player.yaw, dy: Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw)), p0: player.pitch, dp: pitch - player.pitch };
  };
  people3dStage.push(dt => {
    if (!S.placed) {
      if (!cafeDoor.reg) return;
      // the table for two behind the register queue: table at (fx + 4.0, za + 5.2), chairs .7 m either side (160-cafe.js)
      S.x = cafeDoor.x + 4.0 - .7; S.z = cafeDoor.za + 5.2;
      P.root.position.set(S.x + .03, .645 + .02 - .82, S.z); P.root.rotation.y = face0; P.root.visible = true;   // hips on the seat (.645)
      // his chair is taken, and so is the one across from him (you wouldn't sit down at a stranger's little table),
      // so E near his table always means talking to him
      for (const cx of [S.x, S.x + 1.4]) { const i = seats.findIndex(s => Math.hypot(s.x - cx, s.z - S.z) < .2); if (i >= 0) seats.splice(i, 1); }
      // his cup and saucer, resting on the table in front of him; he lifts the cup for a careful sip (3689875).
      // In his upper body's space: a little to his right, over the table (its top is at .945, its near edge .25 m ahead)
      S.rig = cafeSipRig(P, { rest: [-.06, .945 + .05 - (P.root.position.y + .82), .38], onTable: true });
      if (window.cafePairSip) cafePairSip.rigs.kenta = S.rig;   // ?debug (368988)
      // a set-down copy, still on the table while you talk (he turns toward you then, and his hands wave and nod)
      const down = new THREE.Group(), c = S.rig.cup.clone(), sc = S.rig.saucer.clone();
      c.rotation.set(0, Math.PI, 0); c.position.set(0, .045, 0); sc.position.set(0, 0, 0); down.add(c, sc);
      down.position.set(S.x + .03 + .38, .945 + .005, S.z + .06); down.visible = false; scene.add(down);
      down.traverse(m => { if (m.isMesh) dynamic.add(m); });
      S.down = down;
      addTalkSpot(S.x + .4, S.z, 1.9, 'hanasu', GUEST_TALK);   // a little toward the table, so you can talk from around it
      S.placed = true;
    }
    const T = talking && talking.script.who === 'guest' ? talking : null;
    if (T && !S.on) {
      const ex = player.pos.x - S.x, ez = player.pos.z - S.z;
      S.on = true; turnView(Math.atan2(ex, ez), Math.atan2(1.15 - camera.position.y, Math.hypot(ex, ez)), 1.0);
    }
    if (!T && S.on) { S.on = false; S.line = null; S.act = null; P.face = ''; S.move = null; S.sipIn = 2.5; }
    if (T && T.line !== S.line) {
      S.line = T.line; S.still = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    // a sip of coffee every few seconds, when he isn't talking with you
    if (!T && !cafeSipping(S.rig) && (S.sipIn -= dt) <= 0) { cafeSip(S.rig); S.sipIn = 6 + Math.random() * 5; }
    if (T && cafeSipping(S.rig)) S.rig.t = -1;   // you spoke to him: the cup is back down on the table
    // while you talk he turns sideways in his chair toward you (at most a quarter turn), then back to the table
    const want = T ? face0 + THREE.MathUtils.clamp(Math.atan2(Math.sin(Math.atan2(player.pos.x - S.x, player.pos.z - S.z) - face0), Math.cos(Math.atan2(player.pos.x - S.x, player.pos.z - S.z) - face0)), -1.6, 1.6) : face0;
    P.root.rotation.y += (want - P.root.rotation.y) * Math.min(1, dt * 3);
    P.speaking = talkMouth(T);   // 365
    const near = player.pos.x > cafeDoor.x && Math.hypot(player.pos.x - S.x, player.pos.z - S.z) < 3.5;
    P.update(dt, cafeSipping(S.rig) ? null : T || near ? camera.position : null);
    // cup and saucer with him (resting, or the sip), or the set-down copy on the table while you talk
    S.rig.cup.visible = S.rig.saucer.visible = !T; S.down.visible = !!T;
    if (!T) cafeSipPose(S.rig, dt);
    if (T && S.move) {
      const M = S.move; M.t = Math.min(1, M.t + dt / M.dur); const e = M.t * M.t * (3 - 2 * M.t);
      player.yaw = M.y0 + M.dy * e; player.pitch = M.p0 + M.dp * e;
      if (M.t >= 1) S.move = null;
    }
  });
}
