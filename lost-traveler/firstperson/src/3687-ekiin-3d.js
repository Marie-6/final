// ---------------------------------------------------------------- 駅員さん in 3D, inside みなと駅's 窓口 office
// Until you've met her she stands at the window, waiting for you. After that she works at her desk at the back of the
// office (210-build-the-station.js), checking the small screen. Ask at the window (3686) and she comes to the glass,
// looks at you, talks, bows and points; when the talk ends she goes back to her desk.
// She glances up when you walk past the window.
const EKIIN3D = makePerson3d({
  skin: '#F6D7BF', hair: '#2A211C', hairStyle: 'bob', bun: true, shirt: '#EEF1F3', vest: '#1D2B4A', tie: '#7DB83A',
  pants: '#1D2B4A', shoes: '#1E2024', hat: '#1D2B4A', lanyard: '#7DB83A',
});
people3d.ekiin = EKIIN3D;
scene.add(EKIIN3D.root);
{
  const P = EKIIN3D, FL = .15, DESK = [9.75, -89.4, Math.PI / 2], WIN = [9.3, -87.6, -Math.PI / 2];
  P.root.position.set(WIN[0], FL, WIN[1]); P.root.rotation.y = WIN[2];
  const S = { here: true, backIn: 0, line: null, act: null, still: 0 };
  people3dStage.push(dt => {
    const T = talking && talking.script.who === 'ekiin' ? talking : null;
    if ((T || !talkMet.has('ekiin')) && !S.here) { S.here = true; S.backIn = 0; P.goTo(WIN[0], WIN[1], WIN[2]); }
    if (!T && talkMet.has('ekiin') && S.here) {
      S.here = false; S.backIn = .9; S.line = null; S.act = null; P.face = '';
      if (S.marked) { S.marked = false; setTimeout(() => { goalEl.classList.remove('moved'); void goalEl.offsetWidth; goalEl.classList.add('moved'); }, 400); }
    }
    if (S.backIn > 0 && (S.backIn -= dt) <= 0) P.goTo(DESK[0], DESK[1], DESK[2]);
    if (T && T.line !== S.line) {
      S.line = T.line;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; S.act = T.line.act || null; }
      else if (by === 'me') P.face = '';
      if (T.line.mark) S.marked = true;   // "a mark on your map": the goal sign flashes once the talk ends (it's hidden while you talk)
    }
    // gestures wait until she stands at the window facing you, so she never bows sideways while walking over
    const arrived = !P.path.length && P.target && Math.hypot(P.target.x - P.root.position.x, P.target.y - P.root.position.z) < .03;
    S.still = arrived ? (S.still || 0) + dt : 0;
    if (S.act && S.still > .35) { P.act(S.act); S.act = null; }
    P.speaking = talkMouth(T);   // 365
    const near = Math.hypot(player.pos.x - WIN[0], player.pos.z - WIN[1]) < 4 && player.pos.x < 8.6;
    P.update(dt, T || near ? camera.position : null);
    if (T) people3dFrame(P, FL + 1.84, 7.75, -87.6, dt);   // your view turns to her at the window
  });
}
