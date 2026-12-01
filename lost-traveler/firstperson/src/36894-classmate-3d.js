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
  const S = { line: null, act: null, still: 0, chairTaken: false, move: null, on: false };
  addTalkSpot(dx - .25, dz + .1, 1.7, 'hanasu', CLASSMATE_TALK);   // from in front of her desk or the aisle beside it
  // you talk standing in front of her desk, looking down at her across her notebook. Getting there is one slow, eased glide
  // (position and view together, no bobbing). The gap in front of her desk is barely wider than you, so when the talk ends
  // you glide back out into the aisle the same way.
  const front = [dx, dz + .57], aisle = [dx - 1.0, dz + .57];
  const glide = (x, z, yaw, pitch, dur) => {
    const a = Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw));
    S.move = { t: 0, dur, x0: player.pos.x, z0: player.pos.z, x, z, y0: player.yaw, dy: yaw == null ? 0 : a, p0: player.pitch, dp: pitch == null ? 0 : pitch - player.pitch };
  };
  const glideStep = dt => {
    const M = S.move; if (!M) return;
    M.t = Math.min(1, M.t + dt / M.dur); const e = M.t * M.t * (3 - 2 * M.t);   // ease in and out
    player.pos.x = M.x0 + (M.x - M.x0) * e; player.pos.z = M.z0 + (M.z - M.z0) * e;
    player.yaw = M.y0 + M.dy * e; player.pitch = M.p0 + M.dp * e;
    if (M.t >= 1) S.move = null;
  };
  people3dStage.push(dt => {
    if (!S.chairTaken) {   // her chair is taken, so you can't sit in it (the school's seats exist once the street is built)
      const i = seats.findIndex(s => Math.hypot(s.x - dx, s.z - cz) < .2);
      if (i >= 0) { seats.splice(i, 1); S.chairTaken = true; }
    }
    const T = talking && talking.script.who === 'classmate' ? talking : null;
    // the talk starts: glide to the front of her desk, turning to look down at her
    if (T && !S.on) S.on = true, glide(front[0], front[1], Math.atan2(front[0] - dx, front[1] - cz - .15), Math.atan2(fl + .95 - camera.position.y, front[1] - cz - .15), 1.4);
    if (T && T.line !== S.line) {
      S.line = T.line; S.still = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    // the talk ends: the gap in front of her desk is barely wider than you, so step back out into the aisle
    if (!T && S.on) { S.on = false; S.line = null; S.act = null; P.face = ''; glide(aisle[0], aisle[1], null, null, .9); }
    if (!talking || T) glideStep(dt);
    P.speaking = talkMouth(T);   // 365
    // she looks up at you when you're close; otherwise she reads her notebook
    const near = Math.hypot(player.pos.x - dx, player.pos.z - cz) < 2.6 && Math.abs(player.fy - fl) < 1.5;
    P.update(dt, T || near ? camera.position : notes);
  });
}
