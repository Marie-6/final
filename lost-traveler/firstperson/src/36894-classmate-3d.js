// ---------------------------------------------------------------- ミンジュ in 3D, studying at her desk in the 初級クラス
// She sits at the window-side desk in the middle row (150-build-the-school.js), facing the board, her notebook open,
// reading over her notes. When you come near she looks up at you; press E in the aisle beside her to talk
// (36893-talk-classmate.js): she stays seated, turns her head to you, waves, nods and bows from her chair.
const CLASSMATE3D = makePerson3d({
  skin: '#F6D9C4', hair: '#2A1E1A', hairStyle: 'bob', lashes: true, lips: '#C26A6A',
  shirt: '#7FA3C8', pants: '#3A4560', shoes: '#EDE8E0', scale: .9,
});
people3d.classmate = CLASSMATE3D;
scene.add(CLASSMATE3D.root);
{
  const P = CLASSMATE3D, fl = SCH.FL, dx = -16.8, dz = 21.35, cz = dz - .5;   // her desk, and her chair behind it
  P.sit = true;
  P.root.position.set(dx, fl - .32 * .9, cz + .02); P.root.rotation.y = 0;   // facing the board (+z)
  // an open notebook and a pencil on her desk
  const top = fl + .73, notes = new THREE.Vector3(dx, top, dz - .05);
  box(.36, .008, .25, std('#FBFAF5', { roughness: .8 }), dx, top + .004, dz - .08, scene, false);
  box(.004, .01, .25, std('#C9C2B4'), dx, top + .006, dz - .08, scene, false);   // the spine
  for (let k = 0; k < 6; k++) box(.13, .002, .004, std('#9FB4CF'), dx - .09, top + .009, dz - .16 + k * .035, scene, false);   // her lines of notes
  const pen = cyl(.005, .005, .15, std('#E9C46A'), dx + .11, top + .01, dz - .1, 6, scene, false); pen.rotation.set(Math.PI / 2, 0, .5);
  const S = { line: null, act: null, still: 0, chairTaken: false, route: [] };
  addTalkSpot(dx - .25, dz + .1, 1.7, 'hanasu', CLASSMATE_TALK);   // from in front of her desk or the aisle beside it
  // you talk standing in front of her desk, looking down at her across her notebook. The gap between her desk and the
  // chair in front is barely wider than you, so when the talk ends you step back out into the aisle
  const front = [dx, dz + .57], aisleX = dx - 1.0, windowX = dx + .9;
  const WALK = 1.3, TURN = 1.4;   // an unhurried walk (m/s), and how fast your view can turn (rad/s), like turning your head
  // walk along the route a step at a time, with footsteps and the step bob, the same as walking yourself (370, 3695)
  const walkRoute = dt => {
    const to = S.route[0]; if (!to) return false;
    const ex = to[0] - player.pos.x, ez = to[1] - player.pos.z, d = Math.hypot(ex, ez), step = Math.min(d, WALK * dt);
    if (d > .01) { player.pos.x += ex / d * step; player.pos.z += ez / d * step; player.bob += dt * WALK * 2.2; footstepTick(false); }
    if (d - step < .01) S.route.shift();
    return true;
  };
  // ease toward an angle, never faster than TURN
  const turn = (cur, want, dt, wrap) => {
    let e = want - cur; if (wrap) e = Math.atan2(Math.sin(e), Math.cos(e));
    return cur + Math.sign(e) * Math.min(Math.abs(e) * Math.min(1, dt * 2.5), TURN * dt);
  };
  people3dStage.push(dt => {
    if (!S.chairTaken) {   // her chair is taken, so you can't sit in it (the school's seats exist once the street is built)
      const i = seats.findIndex(s => Math.hypot(s.x - dx, s.z - cz) < .2);
      if (i >= 0) { seats.splice(i, 1); S.chairTaken = true; }
    }
    const T = talking && talking.script.who === 'classmate' ? talking : null;
    // the talk starts: walk round to the front of her desk by the nearer aisle (down the aisle, then a step across)
    if (T && !S.line) {
      const ax = player.pos.x > dx ? windowX : aisleX, inFront = Math.abs(player.pos.z - front[1]) < .3 && Math.abs(player.pos.x - dx) < 1.2;
      S.route = inFront ? [front] : [[ax, player.pos.z], [ax, front[1]], front].filter(p => Math.hypot(p[0] - player.pos.x, p[1] - player.pos.z) > .05);
    }
    if (T && T.line !== S.line) {
      S.line = T.line; S.still = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    // the talk ends: the gap in front of her desk is barely wider than you, so step back out into the aisle
    if (!T && S.line) { S.line = null; S.act = null; P.face = ''; S.route = [[aisleX, front[1]]]; }
    if (!talking && S.route.length) walkRoute(dt);
    P.speaking = talkMouth(T);   // 365
    // she looks up at you when you're close; otherwise she reads her notebook
    const near = Math.hypot(player.pos.x - dx, player.pos.z - cz) < 2.6 && Math.abs(player.fy - fl) < 1.5;
    P.update(dt, T || near ? camera.position : notes);
    if (T) {   // walk to the front of her desk, your eyes turning to her as you go; there you look down at her across her notebook
      const walking = walkRoute(dt);
      const vx = dx - player.pos.x, vz = cz + .15 - player.pos.z;
      player.yaw = turn(player.yaw, Math.atan2(-vx, -vz), dt, true);
      player.pitch = turn(player.pitch, walking ? -.25 : Math.atan2(fl + .95 - camera.position.y, Math.hypot(vx, vz)), dt);   // look ahead while walking, down at her once there
    }
  });
}
