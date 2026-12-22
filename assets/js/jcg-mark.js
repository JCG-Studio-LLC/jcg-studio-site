import { FINAL_D, BLOCKS, MARK_W, MARK_H, UNITS, wordGroups, wordInk } from "./jcg-bud.js";

export { BLOCKS, UNITS };
export const COLS = MARK_W / 60;
export const ROWS = MARK_H / 60;
const n2 = (v) => +v.toFixed(2);
const n4 = (v) => +v.toFixed(4);

export function markSVG({ cell = 12, pad = 0, label = "JCG Studio" } = {}) {
  const w = COLS + pad * 2;
  const h = ROWS + pad * 2;
  const a11y = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad * 60} ${-pad * 60} ${w * 60} ${h * 60}" width="${w * cell}" height="${h * cell}" fill="currentColor" ${a11y}><path d="${FINAL_D}"/></svg>`;
}

const wordG = (text, x, y, unit) =>
  `<g transform="translate(${n2(x)} ${n2(y)}) scale(${n4(unit)})" fill="none" stroke="currentColor" stroke-opacity=".72" stroke-width="1" stroke-linecap="butt">${wordGroups(text)}</g>`;

export function lockup(kind = "horizontal", { cell = 12 } = {}) {
  const open = (name, label = true) =>
    `<span class="jcg-lockup jcg-lockup--${name}" style="--cell:${cell}px"${label ? ' role="img" aria-label="JCG Studio"' : ""}>`;
  const unit = cell / 8;
  const cap = 8 * unit, W = COLS * cell, H = ROWS * cell, k = cell / 60;
  const svg = (w, h, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ${n2(h)}" width="${n2(w)}" height="${n2(h)}" aria-hidden="true">${body}</svg>`;
  const mark = `<g transform="scale(${n2(k)})" fill="currentColor"><path d="${FINAL_D}"/></g>`;
  switch (kind) {
    case "mark":
      return `${open("mark", false)}${markSVG({ cell })}</span>`;
    case "horizontal": {
      const gap = cell, ink = wordInk("STUDIO") * unit;
      return `${open(kind)}${svg(W + gap + ink, H, mark + wordG("STUDIO", W + gap, (H - cap) / 2, unit))}</span>`;
    }
    case "stacked": {
      const ink = wordInk("STUDIO") * unit;
      return `${open(kind)}${svg(W, H + cell + cap, mark + wordG("STUDIO", (W - ink) / 2, H + cell, unit))}</span>`;
    }
    case "wordmark":
      return `${open("wordmark", false)}${svg(wordInk("JCG STUDIO") * unit, cap, wordG("JCG STUDIO", 0, 0, unit))}</span>`;
    default:
      throw new Error(`Unknown JCG lockup: ${kind}`);
  }
}

export function renderAll(root = document) {
  root.querySelectorAll("[data-jcg]").forEach((el) => {
    el.innerHTML = lockup(el.dataset.jcg, { cell: Number(el.dataset.cell) || 12 });
  });
}
