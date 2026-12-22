const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

export const reduced = () => mq.matches;

export function onReducedChange(fn) {
  mq.addEventListener('change', () => fn(mq.matches));
}

export function onceInView(el, fn, rootMargin = '0px 0px -12% 0px') {
  if (!('IntersectionObserver' in window)) { fn(el); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { io.disconnect(); fn(el); }
    }
  }, { rootMargin, threshold: 0.15 });
  io.observe(el);
}
