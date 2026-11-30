// ---------------------------------------------------------------- room 201: what happens when you use things (3692 calls these)
// Short first-person moments played with playAnim (350): you stay put, the view moves, hands and props appear.
//   r201Wash(tap)  look down at the tap, water runs, your hands rub under it        (kitchen sink, 洗面所 basin)
//   r201Kettle()   the kettle heats, steams and whistles, then you hold a mug of tea  (E again: drink it)
//   r201Flush()    look down, the toilet flushes
//   r201Bath()     sink into the tub: the view drops, steam fills the screen, a sigh
//   r201Lie()      lie down on the bed and look at the ceiling for a moment
const r201Skin = std('#F2C9A8', { roughness: .7, depthTest: false }), r201Sleeve = std('#3B5A8A', { roughness: .9, depthTest: false });   // drawn over everything: at a basin your hands would sink into the counter
const r201Ease = k => k * k * (3 - 2 * k), r201Seg = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
function r201Hands() {   // two hands in front of the camera, palms down
  if (!camera.parent) scene.add(camera);
  const g = new THREE.Group(); camera.add(g);
  const hand = s => {
    const h = new THREE.Group(); h.position.set(s * .07, 0, 0); g.add(h);
    mesh(rboxGeo(.075, .03, .1, .012), r201Skin, 0, 0, 0, h, false);
    for (let i = 0; i < 4; i++) mesh(rboxGeo(.014, .014, .055, .006), r201Skin, s * (-.026 + i * .017), -.002, -.07, h, false);
    mesh(rboxGeo(.014, .014, .045, .006), r201Skin, -s * .045, -.004, -.02, h, false).rotation.y = s * .7;   // thumb
    mesh(rboxGeo(.085, .06, .12, .02), r201Sleeve, 0, .005, .11, h, false);
    return h;
  };
  const H = { g, l: hand(-1), r: hand(1) }; g.traverse(o => { if (o.isMesh) o.renderOrder = 999; });
  return H;
}
function r201Look(k, pA, pB, a, b) { player.pitch = pA + (pB - pA) * r201Ease(r201Seg(k, a, b)); }
function r201Wash(tap) {
  if (!tap || actAnim) return;
  sfxTap();
  const water = mesh(new THREE.CylinderGeometry(.007, .009, .26, 8), new THREE.MeshStandardMaterial({ color: '#CDEBF7', transparent: true, opacity: .7, roughness: .05 }), tap.x, tap.y - .13, tap.z, scene, false);
  water.visible = false;
  const H = r201Hands(), p0 = player.pitch;
  playAnim(3.0, k => {
    r201Look(k, p0, -.55, 0, .15); if (k > .85) r201Look(k, -.55, p0, .85, 1);
    water.visible = k > .1 && k < .88; water.scale.x = water.scale.z = 1 + Math.sin(k * 90) * .15;
    const up = r201Ease(r201Seg(k, .05, .2)) * (1 - r201Ease(r201Seg(k, .82, .95))), rub = Math.sin(k * 38) * .025;
    H.g.position.set(0, -.4 + up * .26, -.36);
    H.l.position.set(-.06 + rub, 0, Math.cos(k * 38) * .01); H.r.position.set(.06 - rub, .012, -Math.cos(k * 38) * .01);
    H.l.rotation.z = .25; H.r.rotation.z = -.25;
  }, () => {
    camera.remove(H.g); scene.remove(water);
    r201Say('手を あらいました。', 'You washed your hands.', '你洗了手。');
  });
}
// steam puffs rising from a point for a while
function r201Steam(x, y, z, secs = 2.5) {
  const puffs = [], m = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .5, depthWrite: false });
  for (let i = 0; i < 10; i++) { const p = mesh(new THREE.SphereGeometry(.03, 8, 6), m.clone(), x, y, z, scene, false); p.userData.d = i / 10; puffs.push(p); }
  let t = 0, last = performance.now();
  (function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    for (const p of puffs) { const k = ((t * .6 + p.userData.d) % 1); p.position.set(x + Math.sin(k * 6 + p.userData.d * 9) * .03, y + k * .35, z); p.scale.setScalar(1 + k * 2.5); p.material.opacity = .45 * (1 - k) * Math.min(1, (secs - t) * 2); }
    if (t < secs) requestAnimationFrame(tick); else for (const p of puffs) scene.remove(p);
  })(last);
}
// something to hold and drink: drink() (350) tilts it up, empties `w`, then toasts `say`
function r201Hold(build, say) {
  if (holding) return;
  if (!camera.parent) scene.add(camera);
  const g = new THREE.Group(); g.position.set(.2, -.22, -.45); camera.add(g);
  const w = build(g);
  holding = { g, w, say };
}
function r201Kettle() {
  if (actAnim) return;
  sfxTap();
  r201Say('お湯を わかしています…', 'Boiling some water…', '正在烧水……');
  setTimeout(() => r201Steam(-13.42, 3.86 + .3, -35.59, 2.2), 1200);
  setTimeout(() => {
    sfxTone(1800, 0, .5, .05);
    r201Say('ピー！ お湯が わきました。お茶を いれました。', 'Beep! The water boiled. You made some tea.', '嘀——水开了。你泡了茶。');
    r201Hold(g => {
      lathe([[0, 0], [.035, 0], [.042, .09], [.044, .095]], std('#E9E2D0', { roughness: .35, side: THREE.DoubleSide }), 0, -.05, 0, g, 18);
      mesh(new THREE.TorusGeometry(.025, .006, 6, 12), std('#E9E2D0'), .048, -.005, 0, g, false);
      const tea = mesh(new THREE.CylinderGeometry(.039, .039, .004, 18), std('#B8892E', { roughness: .1 }), 0, .03, 0, g, false);
      return tea;
    }, lang === 'en' ? 'あったかい… · attakai · Nice and warm…' : 'あったかい… · 好暖和……');
  }, 3400);
}
function r201Flush() {
  if (actAnim) return;
  sfxFlush();
  const p0 = player.pitch;
  playAnim(1.8, k => { r201Look(k, p0, -.6, 0, .2); if (k > .75) r201Look(k, -.6, p0, .75, 1); }, () => {});
}
const r201SteamEl = (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;background:radial-gradient(ellipse at 50% 60%,rgba(255,255,255,.75),rgba(240,246,250,.55) 60%,rgba(230,238,244,.35))';
  document.body.appendChild(el); return el;
})();
function r201Bath() {
  if (actAnim) return;
  sfxTap();
  const p0 = player.pitch, e0 = eyeY;
  playAnim(4.5, k => {
    const down = r201Ease(r201Seg(k, 0, .25)) * (1 - r201Ease(r201Seg(k, .82, 1)));
    eyeY = e0 + (.75 - e0) * down; player.pitch = p0 + (.15 - p0) * down;
    r201SteamEl.style.opacity = (.85 * r201Ease(r201Seg(k, .15, .4)) * (1 - r201Ease(r201Seg(k, .75, .95)))).toFixed(3);
  }, () => { eyeY = e0; player.pitch = p0; r201SteamEl.style.opacity = 0; });
  setTimeout(() => r201Say('ああ、きもちいい…', 'Ahh, that feels good…', '啊，真舒服……'), 1300);
}
function r201Lie() {
  if (actAnim) return;
  const b = ROOM201.bed; if (!b) return;
  // onto the bed on your back: head by the pillows (−x end), feet toward the room (+x), looking up at the ceiling
  const a = player.pos.clone(), lie = new THREE.Vector3(-17.3, 0, b.z), p0 = player.pitch, e0 = eyeY, y0 = player.yaw, y1 = angleTo(y0, -Math.PI / 2);
  playAnim(4.2, k => {
    const m = r201Ease(r201Seg(k, 0, .3)) * (1 - r201Ease(r201Seg(k, .78, 1)));
    player.pos.lerpVectors(a, lie, m);
    eyeY = e0 + (.68 - e0) * m; player.yaw = y0 + (y1 - y0) * m; player.pitch = p0 + (1.35 - p0) * m;
  }, () => { player.pos.copy(a); eyeY = e0; player.pitch = p0; player.yaw = y0; });
  setTimeout(() => r201Say('まだ ねむくないです。', "You're not sleepy yet.", '还不困。'), 1800);
}
