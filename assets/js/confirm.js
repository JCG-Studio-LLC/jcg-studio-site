import { reduced } from './reduce-motion.js';
import { fuse } from './press.js';

export function initConfirm(root = document) {
  root.querySelectorAll('[data-confirm]').forEach((btn) => {
    const chip = document.createElement('span');
    chip.className = 'chip chip--signal confirm-chip';
    chip.setAttribute('aria-hidden', 'true');
    chip.textContent = btn.dataset.confirm || 'QUEUED';
    btn.append(chip);

    const live = document.getElementById('confirm-live');

    const go = () => {
      if (btn.classList.contains('is-confirming')) return;
      const href = btn.href;
      btn.classList.add('is-confirming');
      if (live) live.textContent = `${chip.textContent}. Opening secure checkout.`;
      const wait = reduced() ? 250 : 820;
      setTimeout(() => chip.classList.add('is-on'), reduced() ? 0 : 300);
      setTimeout(() => { window.location.href = href; }, wait);
    };
    fuse(btn, { onConfirm: go });

    window.addEventListener('pageshow', () => {
      btn.classList.remove('is-confirming');
      chip.classList.remove('is-on');
    });
  });
}
