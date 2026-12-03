// ================================================================ coplanar faces (no z-fighting)
// Two faces that lie in the same plane, overlap and face the same way flicker in stripes (z-fighting): a slab's end flush
// with a wall, a frame flush with a facade, two kerbs at the same height. Rather than hunting each one by hand, this pass
// runs once after buildStreet() and before mergeStatic() (370) and moves meshes a few mm apart:
//   - in each plane the biggest face stays, smaller overlapping ones step away by EPS (more if they overlap each other too);
//   - a mesh deep along the normal (> 1 m: a slab or wall running through the surface) steps behind the plane, so the
//     big surface covers it; otherwise it is a detail on the surface (frame, sign, trim) and steps out in front.
// Takes about 1 s at startup. With ?debug it logs how many pairs it found; ?debug&zscan scans again and logs what is left.
const COPLANAR_EPS = .005, COPLANAR_TOL = .004;

// a test for "is this point inside a solid box": faces pressed against another solid can't be seen, so they never flicker
function boxSolids(meshes) {
  const grid = new Map(), C = 4, inv = new Map(), bb = new THREE.Box3();
  for (const o of meshes) {
    if (o.geometry.type !== 'BoxGeometry') continue;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m.transparent || m.visible === false) continue;
    bb.setFromObject(o);
    if ((bb.max.x - bb.min.x) * (bb.max.z - bb.min.z) / (C * C) > 400) continue;     // the ground and the like: never in front of a face
    inv.set(o, new THREE.Matrix4().copy(o.matrixWorld).invert());
    for (let x = Math.floor(bb.min.x / C); x <= Math.floor(bb.max.x / C); x++) for (let z = Math.floor(bb.min.z / C); z <= Math.floor(bb.max.z / C); z++) { const k = x + ',' + z; (grid.get(k) || grid.set(k, []).get(k)).push(o); }
  }
  const q = new THREE.Vector3();
  return pt => (grid.get(Math.floor(pt.x / C) + ',' + Math.floor(pt.z / C)) || []).some(o => {
    q.copy(pt).applyMatrix4(inv.get(o)); const g = o.geometry.parameters;
    return Math.abs(q.x) < g.width / 2 && Math.abs(q.y) < g.height / 2 && Math.abs(q.z) < g.depth / 2;
  });
}

// every pair of different-looking, same-facing, overlapping coplanar faces among `meshes` that can be seen
function coplanarPairs(meshes) {
  const V = THREE.Vector3, tris = [], inSolid = boxSolids(meshes), probe = new V();
  meshes.forEach((o, id) => {
    const g = o.geometry, pos = g.attributes.position, idx = g.index, M = o.matrixWorld;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const total = idx ? idx.count : pos.count;
    const groups = g.groups.length ? g.groups : [{ start: 0, count: total, materialIndex: 0 }];
    const gt = g.type;
    if (/Sphere|Torus|Lathe|Tube|Capsule|Icosa|Dodeca|Octa|Tetra/.test(gt)) return;   // round: never flush with a flat face
    for (const gr of groups) {
      if (gt === 'CylinderGeometry' && gr === groups[0] && groups.length > 1) continue;   // a cylinder's side (its caps are flat)
      const mat = mats[gr.materialIndex] || mats[0];
      if (!mat || mat.visible === false || mat.polygonOffset || (mat.transparent && !mat.depthWrite) || mat.colorWrite === false) continue;
      const look = (mat.color ? mat.color.getHexString() : '') + '|' + (mat.map ? mat.map.uuid : '') + '|' + (mat.emissiveMap ? mat.emissiveMap.uuid : '');
      for (let i = gr.start, end = Math.min(gr.start + gr.count, total); i + 2 < end; i += 3) {
        const p = [0, 1, 2].map(k => new V().fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(M));
        const n = new V().subVectors(p[1], p[0]).cross(new V().subVectors(p[2], p[0]));
        const a = n.length(); if (a < 1e-5) continue; n.divideScalar(a);
        if (n.y < -.9 && p[0].y < .2) continue;                      // undersides on the ground: never seen
        tris.push({ n, d: n.dot(p[0]), p, id, look, area: a / 2 });
      }
    }
  });
  const nk = n => `${Math.round(n.x * 50)},${Math.round(n.y * 50)},${Math.round(n.z * 50)}`;
  const B = new Map();
  for (const t of tris) { const k = nk(t.n) + '|' + Math.round(t.d / (COPLANAR_TOL * 2)); (B.get(k) || B.set(k, []).get(k)).push(t); }
  // 2D triangles shrunk by 2 cm so faces that only touch along an edge don't count
  const shrink = P => { const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3; return P.map(([x, y]) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1, s = Math.max(0, l - .02) / l; return [cx + dx * s, cy + dy * s]; }); };
  const sep = (A, C) => { for (const P of [A, C]) for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3], nx = b[1] - a[1], ny = a[0] - b[0]; let a0 = 1e9, a1 = -1e9, c0 = 1e9, c1 = -1e9; for (const q of A) { const v = q[0] * nx + q[1] * ny; a0 = Math.min(a0, v); a1 = Math.max(a1, v); } for (const q of C) { const v = q[0] * nx + q[1] * ny; c0 = Math.min(c0, v); c1 = Math.max(c1, v); } if (a1 <= c0 + 1e-7 || c1 <= a0 + 1e-7) return true; } return false; };
  const pairs = new Map();
  for (const [k, list] of B) {
    const [nks, dk] = k.split('|'), cand = list.concat(B.get(nks + '|' + (+dk + 1)) || []);
    if (cand.length < 2 || cand.every(t => t.look === cand[0].look)) continue;   // one look only: nothing can flicker
    const n0 = list[0].n, u = new V(1, 0, 0); if (Math.abs(n0.x) > .9) u.set(0, 1, 0); u.cross(n0).normalize(); const w = new V().crossVectors(n0, u);
    const P = cand.map(t => shrink(t.p.map(q => [q.dot(u), q.dot(w)])));
    const G = new Map();
    cand.forEach((t, i) => { const xs = P[i].map(q => q[0]), ys = P[i].map(q => q[1]); const x0 = Math.floor(Math.min(...xs)), x1 = Math.floor(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.floor(Math.max(...ys)); if ((x1 - x0 + 1) * (y1 - y0 + 1) > 4000) return; for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) { const c = gx * 65536 + gy; (G.get(c) || G.set(c, []).get(c)).push(i); } });
    for (const cell of G.values()) for (let a = 0; a < cell.length; a++) for (let b = a + 1; b < cell.length; b++) {
      const i = cell[a], j = cell[b], A = cand[i], C = cand[j];
      if (A.id === C.id || A.look === C.look || Math.abs(A.d - C.d) > COPLANAR_TOL) continue;
      const pk = Math.min(A.id, C.id) + ':' + Math.max(A.id, C.id) + ':' + nks;
      if (pairs.has(pk) || sep(P[i], P[j])) continue;
      const sm = A.area < C.area ? A : C;                                  // just in front of the smaller face: inside a solid?
      if (inSolid(probe.copy(sm.p[0]).add(sm.p[1]).add(sm.p[2]).divideScalar(3).addScaledVector(n0, .01))) continue;
      pairs.set(pk, { a: A.id, b: C.id, n: n0, d: A.d, dA: A.d, dB: C.d, at: A.p[0], plane: k });
    }
  }
  // the area each mesh has in each plane, to tell the small face from the big one
  const area = new Map();
  for (const t of tris) { const k = t.id + '|' + nk(t.n) + '|' + Math.round(t.d / (COPLANAR_TOL * 2)); area.set(k, (area.get(k) || 0) + t.area); }
  const faceArea = (id, n, d) => (area.get(id + '|' + nk(n) + '|' + Math.round(d / (COPLANAR_TOL * 2))) || 0) + (area.get(id + '|' + nk(n) + '|' + (Math.round(d / (COPLANAR_TOL * 2)) + 1)) || 0) + (area.get(id + '|' + nk(n) + '|' + (Math.round(d / (COPLANAR_TOL * 2)) - 1)) || 0);
  return [...pairs.values()].map(p => Object.assign(p, { areaA: faceArea(p.a, p.n, p.d), areaB: faceArea(p.b, p.n, p.d) }));
}

// how far a mesh reaches along a world direction
function meshDepthAlong(o, n) {
  const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox; let lo = 1e9, hi = -1e9;
  for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(o.matrixWorld).dot(n); lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return hi - lo;
}

function fixCoplanar() {
  const t0 = performance.now(), meshes = [];
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry?.attributes.position) return;   // tappable (dynamic) meshes too: 5 mm never matters
    for (let p = o.parent; p; p = p.parent) if (p === train) return;
    if ((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) > 600) return;   // trees, people, round things: not flat panels
    meshes.push(o);
  });
  // one plane at a time: the faces in it that overlap get layers, biggest first, each the lowest layer none of its
  // overlapping neighbours already has. Layer 0 stays; a detail comes out k * EPS, a deep mesh goes k * EPS behind.
  // A mesh moves once per axis (a second move along x would undo the first); one that already moved along this axis,
  // for its other side, keeps the layer that move gave it here, and its neighbours step around it.
  const pairs = coplanarPairs(meshes), planes = new Map(), shift = new Map();   // shift: mesh -> world offset so far
  for (const p of pairs) {
    const P = planes.get(p.plane) || planes.set(p.plane, { n: p.n, area: new Map(), nb: new Map(), d: new Map() }).get(p.plane);
    P.d.set(p.a, p.dA); P.d.set(p.b, p.dB);
    P.area.set(p.a, Math.max(P.area.get(p.a) || 0, p.areaA)); P.area.set(p.b, Math.max(P.area.get(p.b) || 0, p.areaB));
    for (const [x, y] of [[p.a, p.b], [p.b, p.a]]) (P.nb.get(x) || P.nb.set(x, []).get(x)).push(y);
  }
  const done = new Set();
  let moved = 0;
  for (const P of planes.values()) {
    const level = new Map(), axis = [P.n.x, P.n.y, P.n.z].map(v => Math.round(Math.abs(v) * 10)).join();   // +x and -x are one axis
    const order = [...P.area.keys()].sort((a, b) => P.area.get(b) - P.area.get(a)), ref = P.d.get(order[0]);
    for (const id of order) {
      const o = meshes[id], off = P.d.get(id) - ref + (shift.get(o)?.dot(P.n) || 0);   // where its face is now, from the biggest
      if (done.has(o.uuid + axis)) { level.set(id, Math.round(off / COPLANAR_EPS)); continue; }
      const sgn = meshDepthAlong(o, P.n) > 1 ? -1 : 1, used = new Set((P.nb.get(id) || []).filter(j => level.has(j)).map(j => level.get(j)));
      let k = 0; while (used.has(k * sgn)) k++;
      level.set(id, k * sgn);
      if (Math.abs(k * sgn * COPLANAR_EPS - off) < 1e-5) continue;
      const dir = P.n.clone().multiplyScalar(k * sgn * COPLANAR_EPS - off);
      shift.set(o, (shift.get(o) || new THREE.Vector3()).add(dir));
      if (o.parent) dir.applyMatrix3(new THREE.Matrix3().setFromMatrix4(o.parent.matrixWorld).invert());   // world offset -> parent space
      o.position.add(dir); o.updateMatrixWorld(true);
      done.add(o.uuid + axis); moved++;
    }
  }
  // a few are left where two planes pulled one mesh two ways, or a move made a new pair: look again and step one face of
  // each pair still flush one more EPS (round 0 the whole scene, then only the meshes that were in a pair)
  const inPair = [...new Set(pairs.flatMap(p => [meshes[p.a], meshes[p.b]]))];
  for (let round = 0; round < 3; round++) {
    scene.updateMatrixWorld(true);
    const set = round ? inPair : meshes, left = coplanarPairs(set), stepped = new Set();   // first round: everything (moves can make new pairs)
    for (const p of left) {
      const o = set[p.areaA <= p.areaB ? p.a : p.b], axis = [p.n.x, p.n.y, p.n.z].map(v => Math.round(Math.abs(v) * 10)).join();
      if (stepped.has(o)) continue;
      stepped.add(o); moved++;
      if (done.has(o.uuid + axis) && o.geometry.type === 'BoxGeometry' && meshDepthAlong(o, p.n) > .5) {
        // moved along this axis already and flush again: pinned at both ends (a wall between two slabs). Shorten it by
        // 2 EPS along that axis instead, so both ends go behind what they touch.
        const loc = p.n.clone().applyMatrix3(new THREE.Matrix3().setFromMatrix4(o.matrixWorld).invert()), a = Math.abs(loc.x) > Math.abs(loc.y) ? (Math.abs(loc.x) > Math.abs(loc.z) ? 'x' : 'z') : (Math.abs(loc.y) > Math.abs(loc.z) ? 'y' : 'z');
        const ext = meshDepthAlong(o, p.n); o.scale[a] *= (ext - 2 * COPLANAR_EPS) / ext;
        o.updateMatrixWorld(true); continue;
      }
      done.add(o.uuid + axis);
      const dir = p.n.clone().multiplyScalar(meshDepthAlong(o, p.n) > 1 ? -COPLANAR_EPS : COPLANAR_EPS);
      if (o.parent) dir.applyMatrix3(new THREE.Matrix3().setFromMatrix4(o.parent.matrixWorld).invert());
      o.position.add(dir); o.updateMatrixWorld(true);
    }
    if (!left.length) break;
  }
  if (params.has('debug')) {
    console.log(`[coplanar] ${pairs.length} pairs, ${moved} meshes moved, ${Math.round(performance.now() - t0)} ms`);
    // ?debug&zscan: scan again after the fix; what is left goes to window._coplanarLeft (a, b index _coplanarMeshes)
    if (params.has('zscan')) { scene.updateMatrixWorld(true); const left = coplanarPairs(meshes); window._coplanarLeft = left; window._coplanarMeshes = meshes; console.log(`[coplanar] left after the fix: ${left.length}`); }
  }
}
