// ---------------------------------------------------------------- a passer-by in 3D, strolling past カフェ みなと
// She walks slowly up and down a stretch of the café-side sidewalk, pausing at each end. Press E near her to ask the way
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
  const P = WALKER3D, S = { placed: false, ends: null, leg: 0, pause: 0, line: null, act: null, still: 0, turnBack: 0, resume: 0 };
  const fl = .15, toStation = Math.PI;   // the station is down the street toward -z
  const spot = { x: 0, z: 0, reach: 2.2, word: () => 'kiku', act: () => startTalk(WALKER_TALK), when: () => !talking && player.pos.x < cafeDoor.x - .2, y: 0 };
  actions.push(spot);   // like addTalkSpot (365), but it moves with her, and only from the street (not through the café glass)
  const faceYou = () => P.goTo(P.root.position.x, P.root.position.z, Math.atan2(player.pos.x - P.root.position.x, player.pos.z - P.root.position.z));
  const walkOn = () => { const e = S.ends[S.leg]; P.goTo(e[0], e[1], null); };
  people3dStage.push(dt => {
    if (!S.placed) {
      if (!cafeDoor.reg) return;
      const x = cafeDoor.x - 1.05;   // the wall side of the sidewalk, in front of the café
      S.ends = [[x, cafeDoor.za - 4], [x, cafeDoor.za + 3.5]];
      P.root.position.set(x, fl, S.ends[0][1] + 2); P.root.visible = true; P.speed = .7;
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
    if (T) people3dFrame(P, fl + 1.45, P.root.position.x - 1.0, P.root.position.z - 1.1, dt);   // you stand toward the road and the station, so her pointing arm reaches out past you
  });
}
