// ================================================================ share identical textures and materials (fewer draw calls)
// mergeStatic (300) joins meshes that use the SAME material object. Many signs, posters, walls and shelves are drawn more
// than once with exactly the same picture, and std() makes a new material whenever it gets a texture, so those copies
// could not merge and each one cost a draw call (twice: once for the picture, once for the sun's shadow).
// Runs once, right before mergeStatic: canvases with identical pixels count as one texture, materials with identical
// settings become one material, and small pictures share texture sheets (see below), so the meshes that would be
// merged anyway can merge together. Nothing changes on screen.
// Left alone (same rules as mergeStatic, plus things that change while you play): meshes in `dynamic`, multi-material
// meshes, the train, materials in `glows` and `blinkers`, materials with clipping or their own shader code, and anything
// marked userData.keep = true. If you redraw a texture or change a material later in the game, mark it keep.
function shareMaterials() {
  const t0 = performance.now();
  const kept = new Set([...glows.map(g => g.mat), ...blinkers]);
  if (CTRY.hillMat) kept.add(CTRY.hillMat);                                                       // 3696 clips it on the title screen
  for (const rm of Object.values(R201.rooms || {})) for (const m of rm.glow || []) kept.add(m);   // 3692 turns room 201's lamps on and off
  for (const k in TT) TT[k].tex.userData.keep = true;                                             // 3696 redraws the title pictures
  const SLOTS = ['map', 'emissiveMap', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'aoMap', 'lightMap', 'displacementMap'];
  const TYPES = new Set(['MeshStandardMaterial', 'MeshBasicMaterial', 'MeshLambertMaterial', 'MeshPhongMaterial']);
  const keep = x => x && x.userData && x.userData.keep;
  const mergeable = o => o.isMesh && !dynamic.has(o) && !Array.isArray(o.material) && o.parent !== train;   // same test as mergeStatic
  const shareable = m => TYPES.has(m.type) && !kept.has(m) && !keep(m) && !m.clippingPlanes && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile;
  const split = splitMultiMaterial();
  const meshes = [];
  scene.traverse(o => { if (mergeable(o) && shareable(o.material)) meshes.push(o); });
  // Objects under 3 cm (eyes, buttons, pens, small labels) stop casting sun shadows: one pixel of the sun's shadow map
  // is about 2 cm, so their shadows were invisible, but each still cost a draw call every frame.
  let tiny = 0; const ws = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || !o.castShadow) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.getWorldScale(ws);
    if (o.geometry.boundingSphere.radius * Math.max(ws.x, ws.y, ws.z) < .03) { o.castShadow = false; tiny++; }
  });

  // ---- textures: one id per distinct picture (same pixels and same settings)
  const texId = new Map();
  const texParams = t => [t.wrapS, t.wrapT, t.repeat.x, t.repeat.y, t.offset.x, t.offset.y, t.rotation, t.center.x, t.center.y, t.colorSpace, t.anisotropy, t.flipY,
    t.magFilter, t.minFilter, t.generateMipmaps, t.format, t.type, t.premultiplyAlpha, t.matrixAutoUpdate].join(',');
  const pixels = im => im.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, im.width, im.height).data;
  const hash = d => { let a = 2166136261, b = 0; const u = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2); for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 16777619); b = (b + u[i] * (i + 1)) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const byPixels = new Map();   // canvas -> id, so clones of one canvas are read once
  for (const o of meshes) for (const s of SLOTS) {
    const t = o.material[s]; if (!t || texId.has(t)) continue;
    const im = t.image;
    if (keep(t) || t.isVideoTexture || !im) texId.set(t, t.uuid);
    else if (!(im instanceof HTMLCanvasElement)) texId.set(t, (im.src || im.uuid || t.uuid) + '|' + texParams(t));   // a loaded picture: same file, same settings
    else {
      if (!byPixels.has(im)) byPixels.set(im, im.width + 'x' + im.height + '|' + hash(pixels(im)));
      texId.set(t, byPixels.get(im) + '|' + texParams(t));
    }
  }

  // ---- materials: one per distinct set of settings
  const hex = c => (c && c.isColor ? c.getHexString() : '');
  const keyParts = m => [m.type, m.name, hex(m.color), hex(m.emissive), m.emissiveIntensity, m.roughness, m.metalness, m.opacity, m.transparent, m.alphaTest,
    m.side, m.shadowSide, m.depthWrite, m.depthTest, m.colorWrite, m.vertexColors, m.flatShading, m.fog, m.toneMapped, m.wireframe, m.blending, m.alphaToCoverage,
    m.dithering, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.envMapIntensity, m.aoMapIntensity, m.lightMapIntensity, m.bumpScale,
    m.displacementScale, m.displacementBias, m.normalScale ? m.normalScale.x + ',' + m.normalScale.y : '', m.reflectivity, m.shininess, hex(m.specular),
    m.visible, JSON.stringify(m.userData), JSON.stringify(m.defines || {}), m.envMap ? m.envMap.uuid : '', ...SLOTS.map(s => (m[s] ? texId.get(m[s]) : ''))];
  const matKey = m => keyParts(m).join('|');
  const byKey = new Map(), before = new Set(meshes.map(o => o.material));
  let switched = 0;
  for (const o of meshes) {
    const k = matKey(o.material);
    if (!byKey.has(k)) byKey.set(k, o.material);
    else if (byKey.get(k) !== o.material) { o.material = byKey.get(k); switched++; }
  }
  // ---- small pictures onto shared sheets (a texture atlas)
  // Signs, posters, labels and packages that differ ONLY in their picture still cost one draw call each. Pictures up to
  // 512 px that are not tiled are copied, pixel for pixel, onto 2048 px sheets; each mesh's UVs are moved to its spot on
  // the sheet, so meshes with the same settings share one material per sheet and mergeStatic can join them. Each picture
  // gets a 4 px border made of its own edge pixels, so far-away (mipmapped) pictures don't pick up their neighbours.
  const SHEET = 2048, PAD = 4, MAXPIC = 512;
  const glowing = m => m.emissive && m.emissive.getHex() !== 0 && m.emissiveIntensity > 0;
  const onlyMap = m => m.map && SLOTS.every(s => s === 'map' || !m[s]) && !glowing(m);
  const flat = t => t.image instanceof HTMLCanvasElement && !keep(t) && t.wrapS === THREE.ClampToEdgeWrapping && t.wrapT === THREE.ClampToEdgeWrapping &&
    t.repeat.x === 1 && t.repeat.y === 1 && t.offset.x === 0 && t.offset.y === 0 && t.rotation === 0 && t.image.width <= MAXPIC && t.image.height <= MAXPIC;
  const inUnit = g => { const uv = g.attributes.uv; if (!uv) return false; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); if (u < -1e-4 || u > 1.0001 || v < -1e-4 || v > 1.0001) return false; } return true; };
  const sheetGroups = new Map();   // same settings except the picture -> meshes
  for (const o of meshes) {
    const m = o.material;
    if (!onlyMap(m) || !flat(m.map) || !inUnit(o.geometry)) continue;
    const k = matKey(m).split(texId.get(m.map)).join('#') + '|' + texParams(m.map);
    (sheetGroups.get(k) || sheetGroups.set(k, []).get(k)).push(o);
  }
  const at = { groups: 0, pictures: 0, sheets: 0, meshes: 0 };
  for (const list of sheetGroups.values()) {
    const pics = new Map();
    for (const o of list) { const id = texId.get(o.material.map); if (!pics.has(id)) pics.set(id, { id, t: o.material.map, w: o.material.map.image.width, h: o.material.map.image.height }); }
    if (pics.size < 4) continue;   // not worth a sheet
    // shelf packing: tallest pictures first, left to right, a new row when the row is full, a new sheet when the sheet is full
    const sorted = [...pics.values()].sort((a, b) => b.h - a.h || b.w - a.w), sheets = [];
    let sh = null;
    for (const p of sorted) {
      const w = p.w + 2 * PAD, h = p.h + 2 * PAD;
      if (sh && sh.x + w > SHEET) { sh.x = 0; sh.y += sh.row; sh.row = 0; }
      if (!sh || sh.y + h > SHEET) { sh = { x: 0, y: 0, row: 0, pics: [] }; sheets.push(sh); }
      Object.assign(p, { sheet: sh, x: sh.x + PAD, y: sh.y + PAD }); sh.pics.push(p);
      sh.x += w; sh.row = Math.max(sh.row, h);
    }
    const rep = list[0].material, first = rep.map;
    for (const s of sheets) {
      s.W = SHEET; s.H = Math.min(SHEET, Math.ceil((s.y + s.row) / 16) * 16);   // the last sheet is only as tall as it needs to be
      const c = document.createElement('canvas'); c.width = s.W; c.height = s.H;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      for (const p of s.pics) {
        const im = p.t.image, x = p.x, y = p.y, w = p.w, h = p.h;
        g.drawImage(im, x, y);
        g.drawImage(im, 0, 0, w, 1, x, y - PAD, w, PAD); g.drawImage(im, 0, h - 1, w, 1, x, y + h, w, PAD);
        g.drawImage(im, 0, 0, 1, h, x - PAD, y, PAD, h); g.drawImage(im, w - 1, 0, 1, h, x + w, y, PAD, h);
        g.drawImage(im, 0, 0, 1, 1, x - PAD, y - PAD, PAD, PAD); g.drawImage(im, w - 1, 0, 1, 1, x + w, y - PAD, PAD, PAD);
        g.drawImage(im, 0, h - 1, 1, 1, x - PAD, y + h, PAD, PAD); g.drawImage(im, w - 1, h - 1, 1, 1, x + w, y + h, PAD, PAD);
      }
      const tex = new THREE.CanvasTexture(c);
      for (const k of ['colorSpace', 'anisotropy', 'flipY', 'magFilter', 'minFilter', 'generateMipmaps', 'premultiplyAlpha']) tex[k] = first[k];
      s.mat = rep.clone(); s.mat.map = tex;
      at.sheets++;
    }
    for (const o of list) {   // mergeStatic moves the UVs (prepMerged, below): it copies the shape anyway
      const p = pics.get(texId.get(o.material.map)), sh = p.sheet;
      o.userData.atlas = { x: p.x, y: p.y, w: p.w, h: p.h, W: sh.W, H: sh.H, flipY: o.material.map.flipY };
      o.material = sh.mat; at.meshes++;
    }
    at.groups++; at.pictures += pics.size;
  }

  // ---- plain colours: the colour moves into the mesh (vertex colours), so one material serves every colour
  // Most buildings, props and furniture have no picture, only a colour, and nearly every shade was its own material. Meshes
  // whose settings match except for the colour now share one white material with vertexColors on, and each mesh carries
  // its own colour in its vertices. The shader multiplies by the same numbers, so the pixels are the same.
  const plain = new Map();
  for (const o of meshes) {
    const m = o.material;
    if (SLOTS.some(s => m[s]) || m.vertexColors || o.geometry.attributes.color || !m.color) continue;
    const p = keyParts(m); p[2] = '#';
    const k = p.join('|');
    (plain.get(k) || plain.set(k, []).get(k)).push(o);
  }
  const vc = { groups: 0, meshes: 0 };
  for (const list of plain.values()) {
    if (new Set(list.map(o => o.material)).size < 2) continue;   // already one material
    const shared = list[0].material.clone(); shared.color.set(0xffffff); shared.vertexColors = true;
    for (const o of list) { o.userData.vc = o.material.color.clone(); o.material = shared; vc.meshes++; }   // prepMerged writes it into the vertices
    vc.groups++;
  }

  const texBefore = new Set(), texAfter = new Set(), matsAfter = new Set(meshes.map(o => o.material));
  for (const m of before) for (const s of SLOTS) if (m[s]) texBefore.add(m[s]);
  for (const m of matsAfter) for (const s of SLOTS) if (m[s]) texAfter.add(m[s]);
  const r = { meshes: meshes.length, switched, materials: [before.size, matsAfter.size], textures: [texBefore.size, texAfter.size], atlas: at, vertexColours: vc, tinyShadowsOff: tiny, splitMultiMaterial: split, ms: Math.round(performance.now() - t0) };
  if (params.has('debug')) console.log('shareMaterials', r);
  return r;
}

// Called by mergeStatic (300) on its own copy of each shape, just before merging: moves the UVs onto the picture's
// spot on its sheet, and writes the mesh's colour into its vertices.
function prepMerged(o, g) {
  const A = o.userData.atlas, uv = g.attributes.uv;
  if (A && uv) for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    uv.setXY(i, (A.x + u * A.w) / A.W, A.flipY ? 1 - (A.y + (1 - v) * A.h) / A.H : (A.y + v * A.h) / A.H);
  }
  const c = o.userData.vc;
  if (c) {
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  }
}

// A mesh with a list of materials (say a box with a different picture on each face) can't be merged by mergeStatic, so
// each one cost a draw call per face group, plus its shadow. Static ones are split into one mesh per material, with the
// same shape, place and settings; then they merge like everything else. Moving or tappable meshes (dynamic) are left alone.
function splitMultiMaterial() {
  const list = [];
  scene.traverse(o => { if (o.isMesh && Array.isArray(o.material) && !dynamic.has(o) && o.parent !== train && o.geometry.groups.length) list.push(o); });
  let parts = 0;
  for (const o of list) {
    const geo = o.geometry, idx = geo.index;
    for (const gr of geo.groups) {
      const mat = o.material[gr.materialIndex]; if (!mat || !gr.count) continue;
      let g;
      if (idx) {   // the same vertices, only this group's triangles
        g = new THREE.BufferGeometry();
        for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k]);
        const end = Math.min(gr.start + gr.count, idx.count);
        g.setIndex(new THREE.BufferAttribute(idx.array.slice(gr.start, end), 1));
      } else {
        g = new THREE.BufferGeometry();
        const end = Math.min(gr.start + gr.count, geo.attributes.position.count);
        for (const k of Object.keys(geo.attributes)) { const a = geo.attributes[k]; g.setAttribute(k, new THREE.BufferAttribute(a.array.slice(gr.start * a.itemSize, end * a.itemSize), a.itemSize, a.normalized)); }
      }
      const m = new THREE.Mesh(g, mat);
      m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale);
      Object.assign(m, { castShadow: o.castShadow, receiveShadow: o.receiveShadow, visible: o.visible, renderOrder: o.renderOrder, name: o.name, frustumCulled: o.frustumCulled });
      m.userData = { ...o.userData };
      o.parent.add(m); parts++;
    }
    o.parent.remove(o);
  }
  return { meshes: list.length, parts };
}
