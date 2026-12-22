
function inViewport(el) {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
}

export function initTransitions() {
  const floor = document.querySelector('[data-vt-floor]');
  if (!floor) return;

  window.addEventListener('pageswap', (e) => {
    if (!e.viewTransition) return;
    if (!inViewport(floor)) floor.style.viewTransitionName = 'none';
  });

  window.addEventListener('pagereveal', (e) => {
    if (!e.viewTransition) return;
    if (!inViewport(floor)) floor.style.viewTransitionName = 'none';
    e.viewTransition.finished.finally(() => { floor.style.viewTransitionName = ''; });
  });

  window.addEventListener('pageshow', () => { floor.style.viewTransitionName = ''; });
}
