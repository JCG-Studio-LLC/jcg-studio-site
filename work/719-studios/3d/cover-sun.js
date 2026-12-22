import { Color } from 'three';
const WARM = new Color('#ffc58f');
export function coverSun(sun, camera, target, renderer, { turn = Math.PI - 0.35, elev = 0.62, every = 66, sunGain = 1.45, expGain = 1.1 } = {}) {
  const d = sun.position.distanceTo(sun.target.position);
  let last = -1e9, sunSet = null, expSet = null;
  return (now) => {
    if (sun.intensity !== sunSet) { sun.intensity *= sunGain; sun.color.lerp(WARM, 0.5); sunSet = sun.intensity; }
    if (renderer.toneMappingExposure !== expSet) { renderer.toneMappingExposure *= expGain; expSet = renderer.toneMappingExposure; }
    const a = Math.atan2(camera.position.x - target.x, camera.position.z - target.z) + turn;
    sun.position.set(Math.sin(a) * Math.cos(elev), Math.sin(elev), Math.cos(a) * Math.cos(elev)).multiplyScalar(d).add(sun.target.position);
    const due = now - last >= every;
    renderer.shadowMap.needsUpdate = due;
    if (due) last = now;
  };
}

export function coverTurn(camera, controls, invalidate, { reduce = false } = {}) {
  let resume = 0;
  addEventListener('message', (e) => {
    if (e.origin !== location.origin) return;
    const d = e.data || {};
    if (d.type === 'cover:turn') {
      controls.autoRotate = false; clearTimeout(resume);
      const a = -d.dx * Math.PI * 1.5, x = camera.position.x - controls.target.x, z = camera.position.z - controls.target.z;
      camera.position.x = controls.target.x + x * Math.cos(a) + z * Math.sin(a);
      camera.position.z = controls.target.z - x * Math.sin(a) + z * Math.cos(a);
      controls.update(); invalidate(600);
    } else if (d.type === 'cover:release') {
      clearTimeout(resume);
      resume = setTimeout(() => { controls.autoRotate = !reduce; invalidate(); }, 1200);
    }
  });
}
