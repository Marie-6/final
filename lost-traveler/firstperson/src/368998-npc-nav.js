// ---------------------------------------------------------------- walking people round things: a grid path-finder over the colliders
// For people who walk somewhere indoors (or on a stretch of sidewalk) without going through shelves, counters or walls.
// It reads the same boxes that stop you (320 colliders, only what is at body height), marks a grid of standing spots in a
// rectangle as free or not (keeping a body's width, r, from everything), and finds the shortest way over it (A*, 8
// directions), then cuts the corners wherever the straight line stays clear, so people walk in a few natural legs.
//   const nav = navGrid({ x0, x1, z0, z1, cell, r })   (built the first time it's used: the colliders exist by then)
//   nav.path([x, z], [x, z], avoid)  → [[x, z], …] to walk (the start left out), or null; avoid: [{ x, z, r }] (people in the way)
//   nav.snap(x, z)                    → the nearest free spot to (x, z)
//   nav.free(x, z, avoid)             → can someone stand here?
function navGrid(o) {
  const c = o.cell || .12, R = o.r ?? .3, nx = Math.ceil((o.x1 - o.x0) / c) + 1, nz = Math.ceil((o.z1 - o.z0) / c) + 1;
  let grid = null;
  const build = () => {
    grid = new Uint8Array(nx * nz);
    const list = colliders.filter(b => b.max.y > .35 && b.min.y < 1.7 && b.max.x > o.x0 - R && b.min.x < o.x1 + R && b.max.z > o.z0 - R && b.min.z < o.z1 + R);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = o.x0 + i * c, z = o.z0 + j * c;
      grid[i + j * nx] = list.some(b => x > b.min.x - R && x < b.max.x + R && z > b.min.z - R && z < b.max.z + R) ? 0 : 1;
    }
  };
  const ix = x => Math.round((x - o.x0) / c), iz = z => Math.round((z - o.z0) / c);
  const cellFree = (i, j, avoid) => {
    if (i < 0 || j < 0 || i >= nx || j >= nz || !grid[i + j * nx]) return false;
    if (avoid) { const x = o.x0 + i * c, z = o.z0 + j * c; for (const a of avoid) if (Math.hypot(x - a.x, z - a.z) < a.r) return false; }
    return true;
  };
  const free = (x, z, avoid) => { if (!grid) build(); return cellFree(ix(x), iz(z), avoid); };
  // the nearest free cell, looking outward ring by ring (up to about a metre)
  const snapIJ = (i0, j0, avoid) => {
    for (let k = 0; k <= Math.ceil(1 / c); k++) {
      let best = null, bd = 1e9;
      for (let i = i0 - k; i <= i0 + k; i++) for (let j = j0 - k; j <= j0 + k; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== k || !cellFree(i, j, avoid)) continue;
        const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd) { bd = d; best = [i, j]; }
      }
      if (best) return best;
    }
    return null;
  };
  const snap = (x, z, avoid) => { if (!grid) build(); const s = snapIJ(ix(x), iz(z), avoid); return s ? [o.x0 + s[0] * c, o.z0 + s[1] * c] : [x, z]; };
  // a straight line from a to b stays on free cells (checked every half cell)
  const sees = (a, b, avoid) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (c * .5));
    for (let k = 1; k < n; k++) { const f = k / n; if (!cellFree(ix(a[0] + (b[0] - a[0]) * f), iz(a[1] + (b[1] - a[1]) * f), avoid)) return false; }
    return true;
  };
  const path = (from, to, avoid = []) => {
    if (!grid) build();
    const s = snapIJ(ix(from[0]), iz(from[1]), null), g = snapIJ(ix(to[0]), iz(to[1]), avoid);
    if (!s || !g) return null;
    const N = nx * nz, gs = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), shut = new Uint8Array(N);
    const S = s[0] + s[1] * nx, G = g[0] + g[1] * nx, h = k => Math.hypot(k % nx - g[0], ((k / nx) | 0) - g[1]);
    const heap = [[h(S), S]]; gs[S] = 0;
    const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
    const pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; const v = k => (k === i ? e : heap[k])[0]; if (l < heap.length && heap[l][0] < v(m)) m = l; if (r < heap.length && heap[r][0] < v(m)) m = r; if (m === i) break; heap[i] = heap[m]; i = m; } heap[i] = e; } return top; };
    const nearAvoid = avoid.length ? avoid : null;
    while (heap.length) {
      const [, k] = pop(); if (shut[k]) continue; shut[k] = 1;
      if (k === G) break;
      const i = k % nx, j = (k / nx) | 0;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const a = i + di, b = j + dj;
        // (the start may be a little inside someone's avoid circle: you can always walk away from it)
        if (!cellFree(a, b, k === S ? null : nearAvoid) || (di && dj && (!cellFree(i + di, j, null) || !cellFree(i, j + dj, null)))) continue;   // no cutting a corner
        const n = a + b * nx, gn = gs[k] + (di && dj ? Math.SQRT2 : 1);
        if (gn < gs[n]) { gs[n] = gn; came[n] = k; push([gn + h(n), n]); }
      }
    }
    if (came[G] < 0 && G !== S) return null;
    const cells = []; for (let k = G; k !== S && k >= 0; k = came[k]) cells.push([o.x0 + (k % nx) * c, o.z0 + ((k / nx) | 0) * c]);
    cells.reverse();
    // string-pulling: from each point, on to the farthest one still in a straight line of sight
    const out = []; let at = from;
    for (let i = 0; i < cells.length;) {
      let j = cells.length - 1; while (j > i && !sees(at, cells[j], nearAvoid)) j--;
      out.push(cells[j]); at = cells[j]; i = j + 1;
    }
    if (!out.length) out.push([o.x0 + g[0] * c, o.z0 + g[1] * c]);
    if (cellFree(ix(to[0]), iz(to[1]), nearAvoid)) out[out.length - 1] = [to[0], to[1]];   // end exactly there when it's free (not on the grid's nearest cell)
    return out;
  };
  return { path, snap, free, sees: (a, b, avoid) => { if (!grid) build(); return sees(a, b, avoid); } };
}
