// ---------------------------------------------------------------- ミンジュ in 3D, by the window at the back of the 初級クラス
// She leans in the back corner (between the cubbies and the back row of desks), looking into the room. When you come near
// she looks at you; press E to talk (36893-talk-classmate.js): she turns to face you, waves, bows and smiles with her lines.
const CLASSMATE3D = makePerson3d({
  skin: '#F6D9C4', hair: '#2A1E1A', hairStyle: 'bob', lashes: true, lips: '#C26A6A',
  shirt: '#7FA3C8', pants: '#3A4560', shoes: '#EDE8E0', scale: .9,
});
people3d.classmate = CLASSMATE3D;
scene.add(CLASSMATE3D.root);
{
  const P = CLASSMATE3D, fl = SCH.FL;
  const home = [-16.2, 18.4, -Math.PI / 2];   // facing into the back aisle, the window behind her
  const S = { line: null, act: null, still: 0 };
  P.root.position.set(home[0], fl, home[1]); P.root.rotation.y = home[2];
  P.goTo(...home);
  addTalkSpot(home[0] - .5, home[1], 1.6, 'hanasu', CLASSMATE_TALK);   // a step out from her, so she wins over the back-row chair when you face her
  people3dStage.push(dt => {
    const T = talking && talking.script.who === 'classmate' ? talking : null;
    const near = Math.hypot(player.pos.x - home[0], player.pos.z - home[1]) < 5 && Math.abs(player.fy - fl) < 1.5;
    if (T && !S.line) P.goTo(home[0], home[1], Math.atan2(player.pos.x - home[0], player.pos.z - home[1]));   // she turns to you
    if (T && T.line !== S.line) {
      S.line = T.line; S.still = 0;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
    }
    S.still += dt;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }   // after she has turned to you
    if (!T && S.line) { S.line = null; S.act = null; P.face = ''; P.goTo(...home); }
    P.speaking = talkMouth(T);   // 365
    P.update(dt, T || near ? camera.position : null);
    if (T) people3dFrame(P, fl + 1.5, -17.45, 18.45, dt);   // you stand in the back aisle, facing her
  });
}
