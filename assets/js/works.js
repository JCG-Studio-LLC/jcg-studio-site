
const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function loadWorks(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`works.json ${res.status}`);
  const w = await res.json();
  const root = new URL('../../', new URL(url, document.baseURI));
  const abs = (p) => (p ? new URL(p, root).href : '');
  const params = new URLSearchParams(location.search);
  const liveOnly = params.get('staged') === '0';
  const L = { col: 480, gap: 48, grid: 24, caption: 96, margin: 96, bandW: 576, ...w.layout };
  if (document.documentElement.classList.contains('t-note') && L.captionNote) L.caption = L.captionNote;
  const snap = (n) => Math.round(n / L.grid) * L.grid;
  const projects = new Map(w.projects.map((p) => [p.id, p]));
  const isLive = (x) => (x.status || 'staged') === 'live';
  const pieces = w.pieces.filter((x) => projects.has(x.project) && (!liveOnly || (isLive(x) && isLive(projects.get(x.project)))));
  const kinds = Object.fromEntries(w.types.map((t) => [slug(t), t]));
  const concepts = pieces.map((x) => {
    const p = projects.get(x.project);
    const m = x.media || {};
    const video = /\.(mp4|webm|mov)(\?|$)/i.test(m.src || '');
    const types = (x.types || []).map(slug);
    return {
      id: x.id,
      concept: x.title,
      label: p.title,
      kind: types[0] || 'all',
      types,
      tag: p.title,
      handle: p.handle || null,
      description: (document.documentElement.classList.contains('t-note') && x.note) || x.line || '',
      member: p.summary,
      date: p.year,
      workType: (x.types || []).join(' · '),
      coverW: L.col,
      coverH: Math.max(L.grid * 4, snap(L.col * (m.h || 3) / (m.w || 4))),
      poster: abs(m.poster || (video ? '' : m.src)),
      src: abs(m.src),
      thumb: abs(m.poster || m.src),
      video,
      page: p.page,
      stageEmbed: p.embed ? p.embed + (x.link || '') : '',
      project: p.id,
      staged: !(isLive(x) && isLive(p)) && x.stagedChip !== false,
      frames: [],
      embed3d: x.embed3d ? abs(x.embed3d) : '',
      phoneCover: x.phoneCover ? abs(x.phoneCover) : '',
      coverKind: x.coverKind || '',
      coverPlain: !!x.coverPlain,
      coverFact: x.coverFact || '',
      coverEnd: x.coverEnd || '',
      loft: x.loft || '',
      highlights: (x.highlights || []).map((h) => ({ ...h, src: abs(h.src), poster: abs(h.poster), full: abs(h.full) })),
      cardLine: x.cardLine || '',
      year: x.year || '',
      palette: x.palette || null,
    };
  });
  return {
    version: w.version,
    auto: true,
    world: { w: 2000, h: 2000 },
    kinds,
    types: w.types.filter((t) => concepts.some((c) => c.types.includes(slug(t)))).map((t) => ({ id: slug(t), label: t, n: concepts.filter((c) => c.types.includes(slug(t))).length })),
    projects: Object.fromEntries(w.projects.map((p) => [p.id, { ...p, pieces: concepts.filter((c) => c.project === p.id).map((c) => c.id) }])),
    concepts,
    liveOnly,
    layout: { ...L, auto: true, cover: { w: L.col, h: L.col }, cell: { w: L.col, h: L.col }, gutter: L.grid, cols: 0, head: 0, start: concepts[0]?.id },
  };
}
