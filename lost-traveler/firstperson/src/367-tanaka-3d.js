// ---------------------------------------------------------------- 田中先生 in 3D, at the school's 受付 window
// Until you've met him he waits at the window, the frosted glass slid open, and looks at you when you come by.
// After that he sits at his desk in the 職員室 (152-build-teachers-room.js) checking homework: head down, red pen
// moving, a notebook moved from one pile to the other now and then; he looks up when you walk into the room.
// Talk to him at his desk and he stays seated for pronunciation practice (36621).
// Ring the bell (366) and he gets up and walks to the window; the glass slides open and he talks with you: he looks
// at you, blinks, moves his mouth with his voice, smiles, bows at はじめまして, points to the class and waves goodbye.
const TANAKA3D = makePerson3d({
  skin: '#F9DEC8', hair: '#3A2D27', shirt: '#EEF1F3', vest: '#5D6F8F', tie: '#B8544B',
  pants: '#3B3F4C', shoes: '#6E4B33', glasses: true, lanyard: '#3F7F67',
});
people3d.tanaka = TANAKA3D;
scene.add(TANAKA3D.root);
{
  const P = TANAKA3D, FL = SCH.FL, WIN = [-20.6, 12.14, 0], VIA = [-16.95, 11.75], [CX, CZ, CA] = TROOM.chair;
  P.root.position.set(WIN[0], FL, WIN[1]); P.root.rotation.y = WIN[2];
  // a red pen in his right hand, only while he's at his desk
  const pen = cyl(.006, .006, .13, std('#D8433F'), 0, -.03, .03, 6, P.hands[0], false);
  pen.rotation.x = Math.PI / 2 + .5; pen.visible = false; pen.userData.noCollide = true; dynamic.add(pen);
  const S = { goal: 'win', wait: 0, open: 0, line: null, t: 0, nextBook: 8, chair: 0 };
  const dist = (x, z) => Math.hypot(P.root.position.x - x, P.root.position.z - z);
  const stand = () => { if (P.sit) { P.sit = false; P.root.position.y = FL; } };
  people3dStage.push(dt => {
    const T = talking && talking.script.who === 'tanaka' ? talking : null;
    const want = (T && !T.script.atDesk) || !talkMet.has('tanaka') ? 'win' : 'desk';   // atDesk: the pronunciation talk in his chair (36621)
    if (want !== S.goal) {
      S.goal = want; S.line = null;
      P.speed = want === 'win' ? 1.4 : .95;   // called to the window: a brisk walk
      if (want === 'win') { S.wait = 0; stand(); P.goTo(WIN[0], WIN[1], WIN[2], P.root.position.z < 11.6 ? [VIA] : []); }   // up from the desk, around the desks
      else {
        P.face = ''; P.act('nod');
        S.wait = Math.hypot(player.pos.x - CX, player.pos.z - CZ) > 12 ? -1 : .7;   // far away (a save loaded across town): just be there
      }
    }
    if (S.wait === -1) {   // straight to his desk, seated
      S.wait = 0; P.target = null; P.path = []; P.gesture = null; P.sit = true;
      P.root.position.set(CX, FL - .32, CZ); P.root.rotation.y = CA;
    } else if (S.wait > 0 && (S.wait -= dt) <= 0) P.goTo(CX, CZ, CA, [VIA]);
    // reached the chair: sit down
    const atDesk = S.goal === 'desk' && !P.sit && !P.path.length && dist(CX, CZ) < .04;
    if (atDesk) { P.sit = true; P.target = null; P.root.position.set(CX, FL - .32, CZ); P.root.rotation.y = CA; }
    // his chair rolls out when he stands, back in when he sits
    S.chair += ((P.sit ? 0 : .38) - S.chair) * Math.min(1, dt * 4);
    if (TROOM.chairG) TROOM.chairG.position.x = CX + S.chair;
    // the frosted pane slides open while he's at the window
    const atWin = S.goal === 'win' && dist(WIN[0], WIN[1]) < .08;
    S.open += ((atWin ? 1 : 0) - S.open) * Math.min(1, dt * 4);
    if (SCH.pane) SCH.pane.position.x = -20.6 - S.open * .82;
    // each new line: his face and gesture
    if (T && T.line !== S.line) {
      S.line = T.line;
      const by = T.line.by || 'npc';
      if (by === 'npc') { P.face = T.line.face || ''; if (T.line.act) P.act(T.line.act); }
      else if (by === 'me') P.face = '';
    }
    P.speaking = talkMouth(T);   // 365
    // who he looks at: you, when you're at the window or in the teachers' room with him
    const inRoom = player.pos.x > SCH.part && player.pos.x < SCH.fx && player.pos.z > 7.6 && player.pos.z < 12.5 && player.fy < 1;
    const nearWin = Math.hypot(player.pos.x - WIN[0], player.pos.z - WIN[1]) < 4 && player.pos.z > 12.5;
    const looking = T || (atWin && nearWin) || (inRoom && Math.hypot(player.pos.x - CX, player.pos.z - CZ) < 4.5);
    P.update(dt, looking ? camera.position : null);
    // at his desk: checking homework. Head down, the pen moving in little strokes; every so often the notebook in
    // front of him goes onto the checked pile and he takes the next one. When the pile is done it starts over.
    pen.visible = P.sit;
    if (P.sit && !looking) {
      S.t += dt;
      const R = P.rig.arms[0], k = Math.sin(S.t * 1.3) > -.6 ? 1 : 0;   // he writes, pauses, writes
      R.sh.rotation.x += -.12 + Math.sin(S.t * 2.1) * .04;
      R.el.rotation.z += k * Math.sin(S.t * 14) * .1;
      R.hand.rotation.x += k * Math.sin(S.t * 14 + 1) * .15;
      P.rig.neck.rotation.x += .32;
      if ((S.nextBook -= dt) <= 0) {
        S.nextBook = 7 + Math.random() * 5;
        if (!TROOM.todo.length) { TROOM.todo.push(...TROOM.done.reverse()); TROOM.done.length = 0; }
        const b = TROOM.todo.pop();
        b.position.set(TROOM.doneAt[0], FL + .722 + TROOM.done.length * .013, TROOM.doneAt[1]);
        TROOM.done.push(b);
        TROOM.todo.forEach((n, i) => (n.position.y = FL + .722 + i * .013));
        P.act('nod');   // a little nod: that one's fine
      }
    }
    if (T && T.script.atDesk) people3dFrame(P, FL + 1.52, player.pos.x, player.pos.z, dt);   // at his desk: your view turns to him, you stay put
    else if (T) people3dFrame(P, FL + 1.84, -20.75, 13.9, dt);   // at the window: your view turns to him; a polite step back
  });
}
