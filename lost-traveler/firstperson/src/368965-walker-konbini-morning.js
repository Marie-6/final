// ---------------------------------------------------------------- the passer-by's morning: shopping at みなとマート
// In the morning (あさ) the おばあさん (36896-walker-3d.js) is in the konbini (179) with a red basket on her arm, going
// from shelf to shelf: onigiri, bread, cup noodles, the drinks fridges, snacks, everyday goods. You can talk to her there
// as anywhere (36895-talk-walker.js), from inside the shop. After five minutes she takes her basket to the register,
// pays the clerk (36987), bows, walks out through the automatic door and up the konbini's side of the street to its far
// end, and is gone for the day. At noon and at night she strolls the café side as before; the next morning she's back
// in the shop. ?walkerShop=30 shortens her shopping to 30 seconds (for testing).
{
  const P = WALKER3D, S = P.S, K = KONBINI;
  const SHOP_S = +params.get('walkerShop') || 300, F = .16, CORR_BACK = 8.1, CORR_FRONT = 1.8;
  const R = { mode: 'stroll', tod: null, t: 0, phase: '', i: 0, dwell: 0, pt: 0, nod: 0, held: false, west: null };
  const X = d => K.fx - d;
  // the shelves she browses: [depth into the shop, z, facing]; each stands in an aisle, clear of the gondolas (179)
  const stops = () => [
    [4.0, K.zb - 1.55, 0],              // onigiri and sandwiches in the open chilled case
    [6.0, K.dz + 6.3, Math.PI],         // bread
    [4.6, K.dz + 4.2, 0],               // cup noodles
    [8.4, K.dz + 3.3, -Math.PI / 2],    // the drinks fridges along the back wall
    [5.5, K.dz + 2.95, Math.PI],        // snacks
    [5.2, K.dz - .35, Math.PI],         // everyday goods
  ];
  const regSpot = () => [X(3.6), K.za + 3.3, Math.PI];   // in front of the clerk's register, facing him
  // her red basket, on her right arm while she shops, with a milk carton and a bag of bread in it
  const basket = new THREE.Group(); P.hands[0].add(basket); basket.position.set(-.06, -.17, 0); basket.visible = false;
  {
    const red = std('#D8382E', { roughness: .5 }), W = .22, H = .15, L = .32;
    box(W, .015, L, red, 0, -H, 0, basket, false);
    for (const s of [-1, 1]) { box(.012, H, L, red, s * W / 2, -H / 2, 0, basket, false); box(W, H, .012, red, 0, -H / 2, s * L / 2, basket, false); }
    for (const z of [-.05, .05]) box(.012, .02, .012, std('#B02A22'), 0, 0, z, basket, false);   // the handle where her hand holds it
    box(.07, .13, .07, std('#F4F4F0', { roughness: .6 }), -.04, -.08, -.07, basket, false);      // a milk carton
    box(.12, .06, .14, std('#E8C27A', { roughness: .7 }), .03, -.11, .07, basket, false);         // a bag of bread
    basket.traverse(m => { if (m.isMesh) { m.userData.noCollide = true; dynamic.add(m); } });
  }
  P.busyHand = () => basket.visible;   // no waving goodbye with the basket arm: she nods instead (36896)
  const here = () => [P.root.position.x, P.root.position.z];
  // a walk inside the shop: down her aisle to a corridor (the back one by the fridges, or the front one by the window),
  // along it, and up the next aisle; the same aisle: straight there
  const shopWalk = (to, corr) => {
    const [x, z] = here();
    const via = Math.abs(z - to[1]) < .8 ? [] : [[X(corr), z], [X(corr), to[1]]];
    P.goTo(to[0], to[1], to[2], via);
  };
  const goStop = () => { const s = stops()[R.i]; shopWalk([X(s[0]), s[1], s[2]], CORR_BACK); R.phase = 'walk'; };
  const startShop = () => {
    R.mode = 'shop'; R.t = 0; R.i = Math.floor(Math.random() * 6); R.held = false;
    const s = stops()[R.i];
    P.root.position.set(X(s[0]), F, s[1]); P.root.rotation.y = s[2]; P.root.visible = true; P.speed = .6;
    P.goTo(X(s[0]), s[1], s[2]);
    R.phase = 'browse'; R.dwell = 8 + Math.random() * 10; basket.visible = true;
  };
  const toStroll = () => {   // back to her stroll on the café side, from near カフェ みなと (as 36896 places her)
    R.mode = 'stroll'; basket.visible = false; K.guestNear = null;
    const z = cafeDoor.za - 3, at = S.route.reduce((b, p) => Math.abs(p[1] - z) < Math.abs(b[1] - z) ? p : b);
    P.root.position.set(at[0], .15, z); P.root.visible = true; P.speed = .75; S.leg = 1; S.pause = 0; P.walkOn();
  };
  // the sidewalk line on the konbini's side (x about -5): where it runs at z
  const westX = z => { const w = R.west, j = w.findIndex(p => p[1] >= z); if (j <= 0) return w[Math.max(0, j)][0]; const a = w[j - 1], b = w[j]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); };
  const goOut = () => {   // out through the door, onto the sidewalk on the konbini's side, and up the street to its end
    R.mode = 'out'; P.speed = .75;
    R.west = R.west || P.makeRoute(-1);
    const z0 = Math.max(P.root.position.z, K.dz) + 2.5, on = [[westX(z0), z0], ...R.west.filter(p => p[1] > z0 + .2)], last = on[on.length - 1];
    const door = inKonbini(P.root.position.x, P.root.position.z) ? [[X(1.8), K.za + 4.5], [X(1.4), K.dz], [X(-1.0), K.dz]] : [];
    P.goTo(last[0], last[1], null, [...door, ...on.slice(0, -1)]);
  };
  K.guestNear = null;
  const doorNear = () => Math.abs(P.root.position.x - K.fx) < 2.2 && Math.abs(P.root.position.z - K.dz) < 1.6;
  // talk to her from the same side of the konbini's glass as she is
  P.reach = () => R.mode === 'stroll' ? player.pos.x < cafeDoor.x - .2 : inKonbini(player.pos.x, player.pos.z) === inKonbini(P.root.position.x, P.root.position.z);

  P.routine = (dt, arrived, T) => {
    if (!K.fx || !S.placed) return false;
    if (current !== R.tod && !T) {   // the time of day changed (the morning starts, or the day moves on): start over
      const was = R.tod; R.tod = current;
      if (current === 'asa') startShop();
      else if (was !== null && R.mode !== 'stroll') toStroll();
    }
    if (R.mode === 'stroll') return false;
    if (R.mode === 'gone') return true;
    if (R.mode === 'shop' && !(typeof TITLE !== 'undefined' && TITLE.on)) R.t += dt;   // her five minutes start when you're in the game
    if (inKonbini(P.root.position.x, P.root.position.z)) P.root.position.y = F;
    else if (R.mode === 'out') P.root.position.y = .15;
    // a talk stops her (36896); after it, she picks up where she was going
    if (T || S.resume) { R.held = true; return true; }
    if (R.held) {   // the talk turned her to you: go on from where she stands
      R.held = false;
      if (R.mode === 'out') goOut();
      else if (R.phase === 'toReg' || R.phase === 'pay') shopWalk(regSpot(), CORR_FRONT);
      else { const s = stops()[R.i]; shopWalk([X(s[0]), s[1], s[2]], CORR_BACK); }
    }
    if (R.mode === 'shop') {
      if (R.phase === 'walk' && arrived) { R.phase = 'browse'; R.dwell = 12 + Math.random() * 14; R.nod = 3 + Math.random() * 4; }
      else if (R.phase === 'browse') {
        if ((R.nod -= dt) <= 0) { P.act('nod'); R.nod = 99; }   // she finds what she wanted
        if ((R.dwell -= dt) <= 0) {
          if (R.t >= SHOP_S) { R.phase = 'toReg'; const r = regSpot(); shopWalk(r, CORR_FRONT); }
          else { R.i = (R.i + 1 + Math.floor(Math.random() * 2)) % 6; goStop(); }
        }
      } else if (R.phase === 'toReg' && arrived) { R.phase = 'pay'; R.pt = 0; }
      else if (R.phase === 'pay') {
        const t0 = R.pt; R.pt += dt;
        const at = s => t0 < s && R.pt >= s, clerk = people3d.tenin, inside = inKonbini(player.pos.x, player.pos.z);
        if (at(.6)) P.act('offer');                                  // she puts her basket on the counter
        if (at(1.6)) basket.visible = false;
        if (at(5.5)) { P.act('bow'); if (clerk) clerk.act('bow'); if (inside && !talking) cookSay({ ...COOK_LINES.arigato, who: 'tenin' }); }   // paid: ありがとうございました！
        if (R.pt > 7.5) goOut();
      }
      return true;
    }
    if (R.mode === 'out') {
      K.guestNear = doorNear;
      if (arrived) { R.mode = 'gone'; P.root.visible = false; K.guestNear = null; }   // off at the far end of the street, gone for the day
      return true;
    }
    return true;
  };
}
