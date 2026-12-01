// ---------------------------------------------------------------- 佐藤さん in 3D, inside room 101 at さくら荘
// He waits in his room behind the manager's door (2598-build-sato-room.js). Knock (3689-talk-sato.js): he walks to
// the 玄関, the door swings open, and only then does he speak (はーい) and talk with you: he looks at you, blinks, moves his mouth with his voice,
// smiles, bows and points upstairs. When the talk ends he bows, the door closes and he goes back inside.
const SATO3D = makePerson3d({
  skin: '#F3D3BA', hair: '#B1ABA4', shirt: '#EEEAE0', vest: '#7B6450', tie: '#56604F',
  pants: '#4A4A50', shoes: '#5A4636', glasses: true, glassesColor: '#6B5A4A', scale: .97,
});
people3d.sato = SATO3D;
scene.add(SATO3D.root);
SATO3D.root.visible = false;   // until room 101 is built
{
  const P = SATO3D, S = { placed: false, here: false, comeIn: 0, closeIn: 0, leaveIn: 0, line: null, act: null, still: 0, opened: false };
  people3dStage.push(dt => {
    const R = SATO_ROOM; if (!R.door) return;
    if (!S.placed) { S.placed = true; P.root.position.set(R.away[0], R.fl, R.away[1]); P.root.rotation.y = R.away[2]; P.root.visible = true; }
    const T = talking && talking.script.who === 'sato' ? talking : null;
    // the knock, then he comes to the door
    if (T && !S.here) { S.here = true; S.comeIn = .9; S.closeIn = S.leaveIn = 0; }   // he hears the knock
    if (S.comeIn > 0 && (S.comeIn -= dt) <= 0) P.goTo(...R.stand);
    const arrived = !P.path.length && P.target && Math.hypot(P.target.x - P.root.position.x, P.target.y - P.root.position.z) < .03;
    if (S.here && !S.opened && arrived && S.comeIn <= 0) { S.opened = true; R.target = 1; sfxHinge(true); }
    // the talk ends: a bow, the door closes, he goes back in
    if (!T && S.here) { S.here = false; S.line = null; S.act = null; P.face = ''; S.comeIn = 0; S.closeIn = S.opened ? 1.0 : .01; }
    if (S.closeIn > 0 && (S.closeIn -= dt) <= 0) { if (S.opened) { R.target = 0; sfxHinge(false); } S.opened = false; S.leaveIn = .7; }
    if (S.leaveIn > 0 && (S.leaveIn -= dt) <= 0) P.goTo(...R.away);
    R.open += (R.target - R.open) * Math.min(1, dt * 3);
    R.door.rotation.y = R.open * 2.0;   // past square, so it swings away from you toward the wall on its hinge side
    if (T && S.opened && R.open > .85 && T.hold) talkRelease();   // the コンコン line waits (365): he speaks once the door is open
    // each new line: his face and gesture (gestures wait until the door is open and he stands facing you)
    if (T && T.line !== S.line) {
      S.line = T.line;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
    }
    S.still = arrived && S.opened ? S.still + dt : 0;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    P.speaking = talkMouth(T);   // 365
    P.update(dt, T || R.open > .2 ? camera.position : null);
    if (T) people3dFrame(P, R.fl + 1.8, R.x + 1.45, R.dz, dt);   // your view turns to the door; a step back, clear of its swing
  });
}
