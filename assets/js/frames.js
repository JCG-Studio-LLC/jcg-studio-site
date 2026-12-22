
const T = {
  plan: (c, f, o) => `
    <div class="wf wf-plan">
      <div class="wf-plan-top"><span class="hud">End of floor</span><span class="hud mute">${c.id.toUpperCase()}</span></div>
      <p class="wf-plan-h">Get this in your queue.</p>
      <a class="wf-plan-row" href="${o.home}#subscribe" data-world-link><span>Standard</span><b>$5,000<small>/mo</small></b><span class="hud mute">1 active</span></a>
      <a class="wf-plan-row" href="${o.home}#subscribe" data-world-link><span>Pro</span><b>$7,500<small>/mo</small></b><span class="hud mute">2 actives</span></a>
      <a class="btn btn--sm wf-plan-cta" href="${o.home}#subscribe" data-world-link>Subscribe <span class="arr" aria-hidden="true">→</span></a>
    </div>`,
};

export function renderFrame(concept, frame, opts) {
  const fn = T[frame.kind];
  return fn ? fn(concept, frame, opts) : '';
}
