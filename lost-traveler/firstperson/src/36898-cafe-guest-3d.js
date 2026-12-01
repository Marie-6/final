// ---------------------------------------------------------------- けんた in 3D, at カフェ みなと's window counter
// He stands at the window ledge (160-cafe.js) between two stools, his coffee on the ledge, looking out at the street.
// When you come near he looks at you; press E to talk (36897-talk-cafe-guest.js): he turns to you, nods and waves.
const GUEST3D = makePerson3d({
  skin: '#EBC7A6', hair: '#2B211C', shirt: '#5F7D9C', pants: '#C9B79C', shoes: '#3A322C', scale: 1.0,
});
people3d.guest = GUEST3D;
scene.add(GUEST3D.root);
GUEST3D.root.visible = false;   // until the café is built
{
  const P = GUEST3D, fl = .15, S = { placed: false, home: null, line: null, act: null, still: 0 };
  people3dStage.push(dt => {
    if (!S.placed) {
      if (!cafeDoor.reg) return;
      const fx = cafeDoor.x, z = cafeDoor.z + 1.2 + 1.25;   // between the first two stools past the door (the stools sit 1.1 m apart from door + .7)
      S.home = [fx + 1.0, z, -Math.PI / 2];   // facing the glass
      P.root.position.set(S.home[0], fl, z); P.root.rotation.y = S.home[2]; P.goTo(...S.home); P.root.visible = true;
      // his coffee on the ledge in front of him: a white mug with a handle
      const white = std('#F6F3EE', { roughness: .35 });
      cyl(.042, .04, .1, white, fx + .4, 1.13, z + .05, 16);
      cyl(.036, .036, .005, std('#3A2116'), fx + .4, 1.178, z + .05, 16, undefined, false);
      const h = mesh(new THREE.TorusGeometry(.025, .007, 8, 14, Math.PI), white, fx + .4, 1.13, z + .095); h.rotation.set(0, Math.PI / 2, -Math.PI / 2);
      addTalkSpot(S.home[0] + .55, z, 1.6, 'hanasu', GUEST_TALK);   // a step in from him, so he wins over the stools beside him
      S.placed = true;
    }
    const H = S.home, T = talking && talking.script.who === 'guest' ? talking : null;
    if (T && !S.line) P.goTo(H[0], H[1], Math.atan2(player.pos.x - H[0], player.pos.z - H[1]));   // he turns to you
    if (T && T.line !== S.line) {
      S.line = T.line; S.still = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    if (!T && S.line) { S.line = null; S.act = null; P.face = ''; P.goTo(...H); }   // back to the window
    P.speaking = talkMouth(T);   // 365
    const near = player.pos.x > cafeDoor.x && Math.hypot(player.pos.x - H[0], player.pos.z - H[1]) < 4;
    P.update(dt, T || near ? camera.position : null);
    if (T) people3dFrame(P, fl + 1.62, H[0] + 1.35, H[1], dt);   // you stand in the café, a step in from the window
  });
}
