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
  const S = { line: null, act: null, still: 0, chairTaken: false, stepOut: 0 };
  addTalkSpot(dx - .25, dz + .1, 1.7, 'hanasu', CLASSMATE_TALK);   // from in front of her desk or the aisle beside it
  // you talk standing in front of her desk, looking down at her across her notebook. The gap between her desk and the
  // chair in front is barely wider than you, so when the talk ends you step back out into the aisle
  const front = [dx, dz + .57], aisle = [dx - 1.0, dz + .57];
  people3dStage.push(dt => {
    if (!S.chairTaken) {   // her chair is taken, so you can't sit in it (the school's seats exist once the street is built)
      const i = seats.findIndex(s => Math.hypot(s.x - dx, s.z - cz) < .2);
      if (i >= 0) { seats.splice(i, 1); S.chairTaken = true; }
    }
    const T = talking && talking.script.who === 'classmate' ? talking : null;
    if (T && T.line !== S.line) {
      S.line = T.line; S.still = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    if (!T && S.line) { S.line = null; S.act = null; P.face = ''; S.stepOut = .9; }
    if (S.stepOut > 0 && !talking) {
      S.stepOut -= dt; const k = Math.min(1, dt * 4);
      player.pos.x += (aisle[0] - player.pos.x) * k; player.pos.z += (aisle[1] - player.pos.z) * k;
    }
    P.speaking = talkMouth(T);   // 365
    // she looks up at you when you're close; otherwise she reads her notebook
    const near = Math.hypot(player.pos.x - dx, player.pos.z - cz) < 2.6 && Math.abs(player.fy - fl) < 1.5;
    P.update(dt, T || near ? camera.position : notes);
    if (T) {   // you walk round to the front of her desk and look down at her across her notebook, with her in the middle of your view
      const k = Math.min(1, dt * 3), vx = dx - camera.position.x, vz = cz + .15 - camera.position.z;
      const yaw = Math.atan2(-vx, -vz), pitch = Math.atan2(fl + .95 - camera.position.y, Math.hypot(vx, vz));
      player.yaw += Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw)) * k;
      player.pitch += (pitch - player.pitch) * k;
      player.pos.x += (front[0] - player.pos.x) * k; player.pos.z += (front[1] - player.pos.z) * k;
    }
  });
}
