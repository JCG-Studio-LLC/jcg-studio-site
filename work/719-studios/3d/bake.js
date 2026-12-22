import * as THREE from 'three';

export async function applyBake(root, assets, invalidate) {
  const info = await fetch(`${assets}3d/bake/desert-bake.json`).then((r) => r.json());
  const map = await new THREE.TextureLoader().loadAsync(`${assets}3d/bake/desert-golden.webp`);
  map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.channel = 1;
  map.anisotropy = 8; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  const material = new THREE.MeshBasicMaterial({ name: 'Desert bake', map, color: new THREE.Color(info.scale, info.scale, info.scale) });
  let hit = 0;
  for (const name of info.objects) {
    const o = root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
    if (!o) continue;
    o.traverse((m) => {
      if (!m.isMesh || !m.geometry.attributes.uv1) return;
      m.material = material; m.castShadow = false; m.receiveShadow = false; hit++;
    });
  }
  invalidate();
  return hit;
}
