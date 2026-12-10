// ================================================================ light pool (fewer lights in every shader)
// three.js puts every light in the scene into every lit material's shader. The town has 32 point lights (school,
// station, café, ramen shop, konbini, rooms, and the 8 night lights), so every shader carried all 32, all the time, even
// in daylight: the first frame took about 18 s to prepare, and every frame sent all 32 lights again for each material.
// Now the lamps stay as they are, as plain objects whose brightness is still set by their own code (280, 3692 and the
// night lights in 370), and a fixed pool of POOL real lights copies the lamps nearest to you. The rooms you are in are
// lit as before; a room far away, seen through a window, may get less light. POOL = 32 brings back the old lighting.
const POOL = 12;
const lamps = [], pool = [];
let chosen = [], poolTimer = 0;
function lightPool() {
  scene.traverse(o => { if (o.isPointLight) lamps.push(o); });
  for (const l of lamps) { l.getWorldPosition(l.position); l.parent.remove(l); }   // out of the shaders, still updated by their own code
  for (let i = 0; i < Math.min(POOL, lamps.length); i++) { const l = new THREE.PointLight(0xffffff, 0); scene.add(l); pool.push(l); }
}
function stepLightPool(dt) {
  if (!pool.length) return;
  if ((poolTimer -= dt) <= 0) {                  // choose the nearest lamps four times a second, so they don't flicker
    poolTimer = .25;
    const reach = l => Math.max(0, l.position.distanceTo(camera.position) - (l.distance || 1e9));
    chosen = lamps.filter(l => l.intensity > 0).sort((a, b) => reach(a) - reach(b)).slice(0, pool.length);
  }
  pool.forEach((p, i) => { const l = chosen[i];   // copy every frame, so a light switched on or off follows at once
    if (!l || l.intensity <= 0) { p.intensity = 0; return; }
    p.position.copy(l.position); p.color.copy(l.color); p.intensity = l.intensity; p.distance = l.distance; p.decay = l.decay; });
}
