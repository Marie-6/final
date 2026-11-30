// ---------------------------------------------------------------- the doors of room 201 (2593-build-my-room.js)
// The entrance (201, from the corridor), the bathroom side (おふろ) and the bedroom (しんしつ), then the トイレ and 浴室 doors (2595). E by a door, on either side,
// opens or closes it. While a door is open you can walk through it (room201Y checks door.open).
function room201Door(d) { d.target = 1 - d.target; sfxHinge(); }
for (let i = 0; i < 5; i++) {
  const spots = i === 0 ? [[-9.45, -33.75, 2.85], [-10.6, -33.95, 2.85]] : null;   // the entrance spots are known before the room is built
  const add = (x, z, y) => addAction(x, z, 1.0, () => ROOM201.doors[i] && ROOM201.doors[i].target ? 'shimeru' : 'akeru', () => room201Door(ROOM201.doors[i]), () => !talking && !!ROOM201.doors[i], y);
  if (spots) spots.forEach(s => add(...s));
  else setTimeout(function wait() { const d = ROOM201.doors[i]; if (!d) return setTimeout(wait, 500); d.spots.forEach(s => add(...s)); }, 0);
}
let room201Last = 0;
(function room201Tick(t) {
  requestAnimationFrame(room201Tick);
  const dt = Math.min(.05, (t - room201Last) / 1000 || 0); room201Last = t;
  for (const d of ROOM201.doors) { d.open += (d.target - d.open) * Math.min(1, dt * 4); if (d.slide) d.g.position.x = d.hx + d.slide * d.w * d.open; else d.g.rotation.y = d.open * 1.55; }
})(0);
