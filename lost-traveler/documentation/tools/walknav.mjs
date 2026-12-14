// a path-finder for the player, appended to the game.js the test browser receives (like the other read-only handles):
// it uses the game's own floorAt (stairs, escalators, platforms, さくら荘's upstairs) and the same colliders that stop you,
// so a path it finds is one you can walk with W. Doors that open (sliding doors, the toilet) and cars are left out:
// the recorder opens those itself.
//   __walkPath(tx, tz, { fy, box, cell }) → [[x, z, fy], …] from where you stand (the start left out), or null
export const WALKNAV = `
window.__walkPath = (tx, tz, o = {}) => {
  const c = o.cell || .2, R = RADIUS;
  const sx = player.pos.x, sz = player.pos.z, sf = player.fy;
  const pad = o.pad ?? 12;
  const box = o.box || [Math.min(sx, tx) - pad, Math.max(sx, tx) + pad, Math.min(sz, tz) - pad, Math.max(sz, tz) + pad];
  const [x0, x1, z0, z1] = box, nx = Math.ceil((x1 - x0) / c) + 1, nz = Math.ceil((z1 - z0) / c) + 1;
  const near = colliders.filter(b => b.max.x > x0 - 1 && b.min.x < x1 + 1 && b.max.z > z0 - 1 && b.min.z < z1 + 1);
  const hit = (x, z, fy) => { const base = fy < 1 ? 0 : fy; if (fy > 5 && trainBlocked(x, z)) return true;
    for (const b of near) if (b.max.y > base + .35 && b.min.y < base + 1.7 && x > b.min.x - R && x < b.max.x + R && z > b.min.z - R && z < b.max.z + R) return true; return false; };
  const key = (i, j, f) => i + ',' + j + ',' + Math.round(f * 20);
  const X = i => x0 + i * c, Z = j => z0 + j * c;
  const si = Math.round((sx - x0) / c), sj = Math.round((sz - z0) / c);
  const tf = o.fy;
  const tol = o.tol ?? .45, goal = (i, j, f) => Math.hypot(X(i) - tx, Z(j) - tz) < Math.max(c * .8, tol) && (tf == null || Math.abs(f - tf) < .5);
  // A*: a small binary heap
  const H = [], push = n => { H.push(n); let k = H.length - 1; while (k) { const q = (k - 1) >> 1; if (H[q].f <= H[k].f) break; [H[q], H[k]] = [H[k], H[q]]; k = q; } };
  const pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < H.length && H[a].f < H[m].f) m = a; if (b < H.length && H[b].f < H[m].f) m = b; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; k = m; } } return t; };
  const hd = (i, j, f) => Math.hypot(X(i) - tx, Z(j) - tz) + (tf == null ? 0 : Math.abs(f - tf) * 2);
  const seen = new Map();
  // start where you stand, and (if you're tucked against a counter or a chair after a talk or a seat) from free spots close by
  for (let di = -4; di <= 4; di++) for (let dj = -4; dj <= 4; dj++) { const i = si + di, j = sj + dj, g = Math.hypot(di, dj) * c; if (g > .8) continue;
    const fy = di || dj ? floorAt(X(i), Z(j), sf) : sf; if (fy === null || ((di || dj) && hit(X(i), Z(j), fy))) continue;
    const k = key(i, j, fy); if (seen.has(k)) continue; seen.set(k, g); push({ i, j, fy, g, f: g + hd(i, j, fy), prev: null }); }
  let end = null, n = 0;
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (H.length && n++ < 600000) {
    const cur = pop();
    if (goal(cur.i, cur.j, cur.fy)) { end = cur; break; }
    for (const [di, dj] of D) {
      const i = cur.i + di, j = cur.j + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
      const fy = floorAt(X(i), Z(j), cur.fy); if (fy === null || hit(X(i), Z(j), fy)) continue;
      if (di && dj) { const fa = floorAt(X(cur.i + di), Z(cur.j), cur.fy), fb = floorAt(X(cur.i), Z(cur.j + dj), cur.fy); if (fa === null || fb === null || hit(X(cur.i + di), Z(cur.j), fa) || hit(X(cur.i), Z(cur.j + dj), fb)) continue; }
      const g = cur.g + (di && dj ? 1.414 : 1) * c, k = key(i, j, fy);
      if (seen.has(k) && seen.get(k) <= g) continue; seen.set(k, g);
      push({ i, j, fy, g, f: g + hd(i, j, fy), prev: cur });
    }
  }
  if (!end) { if (o.debug) { let best = null; for (const [k] of seen) { const [i, j, f] = k.split(',').map(Number); const d = Math.hypot(X(i) - tx, Z(j) - tz); if (!best || d < best.d) best = { x: X(i), z: Z(j), f: f / 20, d }; } return { none: true, explored: seen.size, best }; } return null; }
  const pts = []; for (let q = end; q; q = q.prev) pts.unshift([X(q.i), Z(q.j), q.fy]);
  pts.unshift([sx, sz, sf]); { const e = pts[pts.length - 1], tf2 = floorAt(tx, tz, e[2]); if (tf2 !== null && !hit(tx, tz, tf2)) pts[pts.length - 1] = [tx, tz, tf2]; }
  // cut corners where a straight walk stays on a floor, clear of everything, on one level (with a little margin)
  const clear = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / .08)); let f = a[2];
    for (let s = 1; s <= k; s++) { const x = a[0] + (b[0] - a[0]) * s / k, z = a[1] + (b[1] - a[1]) * s / k; const nf = floorAt(x, z, f); if (nf === null || hit(x, z, nf)) return false;
      for (const [ox, oz] of [[.1, 0], [-.1, 0], [0, .1], [0, -.1]]) { const ff = floorAt(x + ox, z + oz, nf); if (ff === null || hit(x + ox, z + oz, ff)) return false; } f = nf; }
    return Math.abs(f - b[2]) < .05; };
  const out = []; let a = pts[0], i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !clear(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
  // drop points in the middle of a straight run
  const red = [out[0]]; for (let k = 1; k < out.length; k++) { const a = red.length > 1 ? red[red.length - 2] : [sx, sz, sf], b = red[red.length - 1], q = out[k];
    const cr = (b[0] - a[0]) * (q[1] - b[1]) - (b[1] - a[1]) * (q[0] - b[0]); if (red.length && Math.abs(cr) < 1e-6 && Math.abs(b[2] - q[2]) < .01 && Math.abs(a[2] - b[2]) < .01) red[red.length - 1] = q; else red.push(q); }
  return red.map(p => [+p[0].toFixed(2), +p[1].toFixed(2), +p[2].toFixed(2)]);
};`;
