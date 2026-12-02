// ================================================================ street traffic: a few cars driving slowly along the road
// Japan drives on the left: cars heading -z (away from the start view) keep to x < 0, cars heading +z to x > 0.
// A small pool of cars (car(), 170) is built once and reused. Each lane sends a car now and then, never many at once.
// Cars stop for you if you stand in their lane, keep their distance from the car ahead, and make the
// required full stop (一時停止) before the 踏切 at z = -132. Cars pass the bike man (36899) wide, or
// follow him until the road is clear. A car you keep waiting honks once (プップー),
// and after 5 s steers smoothly out around you (if the road beside you is clear), passes and pulls back into its lane.
// Active cars live in `movers`, so 320 blocks you from walking through them.
const TRAFFIC = {
  speed: [3, 6.5],          // m/s, about 11–23 km/h: each car picks its own pace on a quiet back street
  every: [35, 70],          // seconds between cars in one lane
  perLane: 1,               // at most this many cars in a lane at once
  laneX: 1.3,               // lane center, clear of the cars parked at x ±2.95
  ends: [110, -328],        // where cars appear and leave (the road runs Z_NEAR 112 … Z_FAR -330)
  xingStop: { '-1': -124.6, '1': -139.6 },   // car centers at the stop line before the crossing, per direction
  bypassAfter: 5,           // seconds stuck behind you before a car goes around
  pool: [], lanes: [],
};

function buildTraffic() {
  const looks = [['#F2F2EE', 'kei'], ['#3A6EA5', 'sedan'], ['#E9C46A', 'kei'], ['#8A9098', 'truck']];
  for (const [color, type] of looks) {
    const g = car(0, 0, color, 0, type); g.visible = false;
    TRAFFIC.pool.push({ g, half: CAR_TYPES[type].L / 2, W: CAR_TYPES[type].W });
  }
  for (const dir of [-1, 1]) TRAFFIC.lanes.push({ dir, x: dir * TRAFFIC.laneX, timer: 4 + Math.random() * 20 });
}

const trafficRange = ([a, b]) => a + Math.random() * (b - a);

function spawnCar(lane) {
  const free = TRAFFIC.pool.filter(c => !c.g.visible);
  if (!free.length) return false;
  const z0 = lane.dir < 0 ? TRAFFIC.ends[0] : TRAFFIC.ends[1];
  if (Math.abs(player.pos.z - z0) < 70) return false;                                   // don't pop in where you can see it
  if (movers.some(m => m.dir === lane.dir && Math.abs(m.g.position.z - z0) < 20)) return false;
  const c = free[Math.floor(Math.random() * free.length)], sp = trafficRange(TRAFFIC.speed);
  Object.assign(c, { dir: lane.dir, speed: sp, v: sp, crossed: false, wait: 0, blocked: 0, honked: false, laneX: lane.x, toX: lane.x, ang: 0, phase: null, obst: null });
  c.g.position.set(lane.x, 0, z0); c.g.rotation.y = carBase(c); c.g.visible = true;
  movers.push(c);
  return true;
}

// others on the road that cars must not hit: { x, z, r } read live (the bike man registers himself, 36899)
const roadUsers = [];
// is a moving car within dz along and dx across of (x, z)? (the bike man asks before a U-turn or a swerve)
function trafficNear(x, z, dz, dx) { return movers.some(m => Math.abs(m.g.position.z - z) < dz && Math.abs(m.g.position.x - x) < dx); }

// ---- steering. Each car has a heading `ang` (radians off straight ahead, + toward +x) that turns smoothly toward a
// lane position `toX`; it only moves sideways by rolling forward along that heading, so it never slides.
const carBase = m => m.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
function carHeading(m) { return [Math.sin(m.ang), m.dir * Math.cos(m.ang)]; }

// would car m, rolling `look` meters further along its heading, touch a circle of radius r at (x, z)?
function carHits(m, x, z, r, look) {
  const p = m.g.position, [hx, hz] = carHeading(m);
  for (const s of [0, look * .5, look]) {
    const dx = x - (p.x + hx * s), dz = z - (p.z + hz * s);
    if (Math.abs(dx * hx + dz * hz) < m.half + r && Math.abs(dx * hz - dz * hx) < m.W / 2 + r) return true;
  }
  return false;
}

// is the road clear for car m driving at x from its position to `len` meters on (parked cars, poles, cones…)?
function laneClear(m, x, len) {
  const p = m.g.position, hw = m.W / 2 + .12;
  if (Math.abs(x) + hw > ROAD - .3) return false;                           // too close to the curb (room for the swing)
  for (let s = 0; s <= len; s += 1) {
    const z = p.z + m.dir * s, xs = s < 5 ? p.x + (x - p.x) * s / 5 : x;  // the swing out first, then straight
    for (const b of colliders) if (b.max.y > .3 && b.min.y < 1.6 && xs + hw > b.min.x && xs - hw < b.max.x && z + .8 > b.min.z && z - .8 < b.max.z) return false;
  }
  return true;
}

// a car coming the other way within `far` meters ahead of m
function oncoming(m, far) {
  return movers.some(o => o.dir !== m.dir && (o.g.position.z - m.g.position.z) * m.dir > -8 && (o.g.position.z - m.g.position.z) * m.dir < far);
}

// pick a line around you: wide if there is room, squeezing closer (never closer than the brake check allows) past a
// parked car; toward the middle of the road first, then the other side. null if no line is clear: it keeps waiting.
function bypassSide(m) {
  const past = (player.pos.z - m.g.position.z) * m.dir + m.half + 8;
  for (const d of [2.4, 2.1, 1.8, m.W / 2 + .8]) for (const side of [-m.dir, m.dir]) {
    const x = player.pos.x + side * d;
    if (laneClear(m, x, past)) return x;
  }
  return null;
}

function updateTraffic(dt) {
  dt = Math.min(dt, .1);
  for (const lane of TRAFFIC.lanes) {
    if ((lane.timer -= dt) > 0) continue;
    const inLane = movers.filter(m => m.dir === lane.dir).length;
    lane.timer = inLane < TRAFFIC.perLane && spawnCar(lane) ? trafficRange(TRAFFIC.every) : 3;   // blocked: try again shortly
  }
  for (let i = movers.length - 1; i >= 0; i--) {
    const m = movers[i], p = m.g.position, ahead = (player.pos.z - p.z) * m.dir;
    let target = m.speed, hard = false;
    // you, standing in the lane ahead: slow down and stop 3.5 m short (room to swing out around you later)
    const inWay = !m.phase && ahead > 0 && Math.abs(player.pos.x - p.x) < m.W / 2 + .9;
    if (inWay) target = Math.min(target, Math.max(0, (ahead - m.half - 3.5) * .8));
    // stuck behind you: one honk (プップー) after a second, then after 5 s go around if the way is clear
    if (inWay && ahead < m.half + 8 && m.v < .5) {
      m.blocked += dt;
      if (m.blocked > 1 && !m.honked) { m.honked = true; carHonk(Math.hypot(player.pos.x - p.x, ahead)); }
      if (m.blocked > TRAFFIC.bypassAfter && !oncoming(m, 70)) {
        const x = bypassSide(m);
        if (x !== null) { m.toX = x; m.phase = 'out'; m.obst = player.pos; }
      }
    } else m.blocked = 0;
    // someone on the road ahead in (or close to) this lane, like the bike man: pass wide, toward the middle, when the
    // road is clear; otherwise follow behind at a distance
    if (!m.phase) for (const u of roadUsers) {
      const ua = (u.z - p.z) * m.dir;
      if (ua <= 0 || ua > 25 || Math.abs(u.x - p.x) > m.W / 2 + u.r + 1) continue;
      const x = u.x - Math.sign(u.x || m.laneX) * (m.W / 2 + u.r + .7);
      if (!oncoming(m, 60) && laneClear(m, x, ua + m.half + 8)) { m.toX = x; m.phase = 'out'; m.obst = u; break; }
      target = Math.min(target, Math.max(0, (ua - m.half - u.r - 3) * .8));
    }
    // going around: ease out (just creeping, round you), pass (briskly, round you), then pull back into the lane
    const oAhead = m.phase ? (m.obst.z - p.z) * m.dir : 0, forYou = m.obst === player.pos;
    if (m.phase === 'out') { target = forYou ? 1.5 : Math.min(m.speed, 4); if (Math.abs(p.x - m.toX) < .35) m.phase = 'pass'; }
    if (m.phase === 'pass') { target = forYou ? Math.max(m.speed, 6.5) : m.speed; if (oAhead < -(m.half + 2.5)) { m.phase = 'back'; m.toX = m.laneX; } }
    if (m.phase === 'back' && Math.abs(p.x - m.laneX) < .03 && Math.abs(m.ang) < .01) m.phase = null;
    // never drive into you: if you are in the path it is about to cover, brake hard (whatever it was doing)
    if (carHits(m, player.pos.x, player.pos.z, .7, .8 + m.v * .6)) { target = 0; hard = true; }
    for (const u of roadUsers) if (carHits(m, u.x, u.z, u.r + .3, .8 + m.v * .6)) { target = 0; hard = true; }   // nor into him
    // nor into another car: the car ahead in the lane keeps its distance; anything else in the path (an oncoming car
    // that meets one going around you) makes it stop. A car that is going around has the right of way.
    for (const o of movers) if (o !== m) {
      if (o.dir === m.dir && !m.phase) {
        const gap = (o.g.position.z - p.z) * m.dir;
        if (gap > 0) target = Math.min(target, Math.max(0, (gap - m.half - o.half - 3) * .8));
      } else if (!m.phase || o.dir === m.dir) {
        const [hx, hz] = carHeading(o), op = o.g.position, look = 1.5 + m.v * .8;
        if ([-1, 0, 1].some(k => carHits(m, op.x + hx * o.half * k, op.z + hz * o.half * k, o.W / 2 + .2, look))) { target = 0; hard = true; }
      }
    }
    // 一時停止 before the railroad crossing: stop, wait two seconds, then go on
    if (!m.crossed) {
      const d = (TRAFFIC.xingStop[m.dir] - p.z) * m.dir;
      if (d < -1) m.crossed = true;                                    // already past it (e.g. spawned beyond)
      else {
        target = Math.min(target, Math.max(0, d * .9));
        if (d < .4 && m.v < .3 && (m.wait += dt) > 2) m.crossed = true;
      }
    }
    m.v += (target - m.v) * Math.min(1, dt * (hard ? 7 : target < m.v ? 3 : 1.2));   // brake harder than it pulls away
    // steer: aim the heading so the sideways speed is ~1.2 × the distance still to go (eases in and out), at most ~37°,
    // and turn smoothly toward it; like a real car it can only turn as fast as it rolls (no turning on the spot)
    const want = Math.max(-.65, Math.min(.65, Math.atan((m.toX - p.x) * 1.2 / Math.max(m.v, 1.5)))), turn = m.v * .45 * dt;
    m.ang += Math.max(-turn, Math.min(turn, (want - m.ang) * Math.min(1, dt * 3)));
    const [hx, hz] = carHeading(m);
    p.x += hx * m.v * dt; p.z += hz * m.v * dt;
    m.g.rotation.y = carBase(m) + m.dir * m.ang;
    if ((m.dir < 0 && p.z < TRAFFIC.ends[1]) || (m.dir > 0 && p.z > TRAFFIC.ends[0])) { m.g.visible = false; movers.splice(i, 1); }
  }
}

// プップー: a Japanese car horn is two notes a third apart (about 420 and 520 Hz), buzzy, filtered. Two short beeps,
// quieter the farther you are. Web Audio through the shared output (sfxAC, 3690).
function carHonk(dist = 4) {
  try {
    const ac = sfxAC(), vol = .09 / Math.max(1, dist / 4);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(sfx.out);
    for (const [at, len] of [[0, .16], [.26, .32]]) {
      const t = ac.currentTime + .02 + at, g = ac.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.setValueAtTime(vol, t + len - .03); g.gain.linearRampToValueAtTime(0, t + len);
      g.connect(lp);
      for (const f of [420, 523]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * (1 + (Math.random() - .5) * .004); o.connect(g); o.start(t); o.stop(t + len + .02); }
    }
  } catch (e) {}
}
