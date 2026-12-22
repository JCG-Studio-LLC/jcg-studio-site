import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { N8AOPass } from 'n8ao';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

export function createPost(renderer, scene, camera, { phone }) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 0 });
  const composer = new EffectComposer(renderer, target);
  let ao = null;
  if (phone) composer.addPass(new RenderPass(scene, camera));
  else {
    ao = new N8AOPass(scene, camera, size.x, size.y);
    ao.setQualityMode('Medium');
    Object.assign(ao.configuration, { aoRadius: 0.6, distanceFalloff: 0.6, intensity: 2.2, gammaCorrection: false });
    composer.addPass(ao);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.32, 0.55, 1.05);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  if (!phone) composer.addPass(new SMAAPass(size.x, size.y));
  return {
    composer, ao, bloom,
    render() { composer.render(); },
    setSize(w, h) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); },
  };
}
