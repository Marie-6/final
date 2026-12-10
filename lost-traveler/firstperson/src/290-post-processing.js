// ================================================================ post-processing
// The scene is drawn into the composer's own picture, so the canvas's antialias setting never reached it and edges
// were jagged. samples: 4 gives that picture 4x MSAA, which smooths the edges (020 turns the unused canvas setting off).
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio(), { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));

// (ambient occlusion off: it can't see cut-out leaf shapes and printed square shadows behind trees. The GTAO pass
// was still being built, with three full-screen buffers, so it is no longer made at all.)
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .3, .5, .95);
composer.addPass(bloom);
composer.addPass(grade);
composer.addPass(new OutputPass());

