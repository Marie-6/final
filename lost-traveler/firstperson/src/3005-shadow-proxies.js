// ================================================================ shadow proxies (the sun's shadow pass in a few draw calls)
// Every frame the sun's shadow map is drawn again from everything that casts a shadow within 45 m of you, one draw call
// per mesh, even inside the café. A shadow map only stores depth: colours, pictures and materials don't matter. So after
// mergeStatic (300), the static meshes that cast shadows are copied, as bare shapes, into a few "proxy" meshes per 40 m
// of street. The proxies cast the shadows and the originals stop casting. A proxy draws nothing in the normal picture:
// just before three.js would draw it there, it sets its draw range to nothing, and puts it back right after. (A layer
// would not work: three.js's shadow pass checks the main camera's layers, not the shadow camera's.) The shadows
// are made from exactly the same shapes, so they look the same; they just cost a handful of draw calls instead of
// hundreds. Moving things (people, cars, doors, the train) and cut-out shapes (leaves, grilles, cut-out signs) still
// cast for themselves, because their shadows move or follow the picture.
function shadowProxies() {
  const t0 = performance.now(), groups = new Map();
  for (const o of scene.children) {
    if (!o.isMesh || o.userData.noAO === undefined || !o.castShadow) continue;   // mergeStatic's own meshes: static by construction
    const m = o.material;
    if (m.alphaTest > 0 || m.alphaMap || (m.transparent && m.map)) continue;         // cut-outs: the picture shapes the shadow
    const pos = o.geometry.attributes.position;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const chunk = Math.floor(o.geometry.boundingSphere.center.z / 40);
    const k = m.side + '|' + m.shadowSide + '|' + chunk;   // three draws a shadow from the side the material says
    if (!groups.has(k)) groups.set(k, { side: m.side, shadowSide: m.shadowSide, parts: [] });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', pos);   // shares the vertex data, nothing is copied yet
    groups.get(k).parts.push(g);
    o.castShadow = false;
  }
  let n = 0, tris = 0;
  for (const { side, shadowSide, parts } of groups.values()) {
    const geo = mergeGeometries(parts, false); if (!geo) continue;
    const proxy = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side, shadowSide, colorWrite: false, depthWrite: false }));
    proxy.castShadow = true; proxy.receiveShadow = false;
    proxy.onBeforeRender = () => { geo.drawRange.count = -1; };       // the normal picture: nothing to draw
    proxy.onAfterRender = () => { geo.drawRange.count = Infinity; };  // the sun's shadow pass (drawn first): the whole shape
    proxy.matrixAutoUpdate = false;
    scene.add(proxy); n++; tris += geo.attributes.position.count / 3;
  }
  const r = { proxies: n, triangles: Math.round(tris), ms: Math.round(performance.now() - t0) };
  if (params.has('debug')) console.log('shadowProxies', r);
  return r;
}
