// ---------------------------------------------------------------- talk portrait: a real head-and-shoulders photo of a 3D speaker
// The dialogue nameplate (365-talk-interaction.js) shows the speaker's own 3D model, not a drawing:
// the first time someone talks, their model is rendered alone (transparent background, the scene's lights)
// from the player's side of their face into a small image, and cached.
//   talkPortraitSnap(who) → data URL, or null if there is no 3D person (or rendering fails)
const talkPortraits = {};
const TALK_SNAP_LAYER = 7, TALK_SNAP_PX = 160;
function talkPortraitSnap(who) {
  if (who in talkPortraits) return talkPortraits[who];
  const P = people3d[who];
  if (!P || !P.root) return null;
  let url = null;
  const lit = [], prevTarget = renderer.getRenderTarget(), prevAlpha = renderer.getClearAlpha(), prevColor = renderer.getClearColor(new THREE.Color());
  const prevTone = renderer.toneMapping;
  try {
    P.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(P.root), h = box.max.y - box.min.y;
    const head = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y - h * .12, (box.min.z + box.max.z) / 2);
    // look from the player's side (people turn their head toward you), level with the face
    const dir = new THREE.Vector3(camera.position.x - head.x, 0, camera.position.z - head.z);
    if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1).applyQuaternion(P.root.getWorldQuaternion(new THREE.Quaternion()));
    dir.normalize();
    const cam = new THREE.PerspectiveCamera(22, 1, .05, 10);
    cam.position.copy(head).addScaledVector(dir, h * .52).add(new THREE.Vector3(0, h * .02, 0));   // head and shoulders
    cam.lookAt(head.x, head.y - h * .035, head.z);
    cam.layers.set(TALK_SNAP_LAYER);
    P.root.traverse(o => o.layers.enable(TALK_SNAP_LAYER));
    scene.traverse(o => { if (o.isLight) { o.layers.enable(TALK_SNAP_LAYER); lit.push(o); } });
    const rt = new THREE.WebGLRenderTarget(TALK_SNAP_PX, TALK_SNAP_PX, { samples: 4 });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear();
    renderer.render(scene, cam);
    scene.background = bg; scene.fog = fog;
    const px = new Uint8Array(TALK_SNAP_PX * TALK_SNAP_PX * 4);
    renderer.readRenderTargetPixels(rt, 0, 0, TALK_SNAP_PX, TALK_SNAP_PX, px);
    rt.dispose();
    const cv = document.createElement('canvas'); cv.width = cv.height = TALK_SNAP_PX;
    const g = cv.getContext('2d'), img = g.createImageData(TALK_SNAP_PX, TALK_SNAP_PX), row = TALK_SNAP_PX * 4;
    for (let y = 0; y < TALK_SNAP_PX; y++) img.data.set(px.subarray((TALK_SNAP_PX - 1 - y) * row, (TALK_SNAP_PX - y) * row), y * row);   // WebGL rows are bottom-up
    g.putImageData(img, 0, 0);
    url = cv.toDataURL('image/png');
  } catch (e) { console.warn('talk portrait', e); }
  finally {
    P.root.traverse(o => o.layers.disable(TALK_SNAP_LAYER));
    for (const l of lit) l.layers.disable(TALK_SNAP_LAYER);
    renderer.setRenderTarget(prevTarget); renderer.setClearColor(prevColor, prevAlpha); renderer.toneMapping = prevTone;
  }
  return (talkPortraits[who] = url);
}
