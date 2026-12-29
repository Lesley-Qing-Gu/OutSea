// An OutSea episode cover, measured from the originals (2000 × 2000):
// strip 280 high, picture 1120 square, label 1680 × 480.
export const BLUE = '#143FDC', GREEN = '#01C366', SAND = '#C86B39', MORE = BLUE;
export const ground = i => i < 5 ? SAND : GREEN; // 1–5, then 6–10; special mentions and everything after the top ten use MORE
export const FONT = 'DotLatin, DotSong, Silk, "PingFang SC", "Microsoft YaHei", monospace';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const names = f => { const a = f.titleZh || f.title; return [a, f.title === a ? '' : f.title]; }; // Chinese title first

// ---------- the strip: #001 | Out | Sea ----------
const D = {
  0: '.####. #....# #....# #....# #....# #....# #....# #....# .####.', 1: '###... ..#... ..#... ..#... ..#... ..#... ..#... ..#... #####.', 2: '.####. #....# #....# ....#. ...#.. ..#... .#.... #..... ######',
  3: '.####. #....# .....# .....# ..###. .....# .....# #....# .####.', 4: '...##. ..#.#. .#..#. .#..#. #...#. #...#. ###### ....#. ....#.', 5: '###### #..... #..... #####. .....# .....# .....# #....# .####.',
  6: '.####. #....# #..... #.###. ##...# #....# #....# #....# .####.', 7: '###### ....#. ....#. ...#.. ...#.. ...#.. ..#... ..#... ..#...', 8: '.####. #....# #....# #....# .####. #....# #....# #....# .####.',
  9: '.####. #....# #....# #....# #...## .###.# .....# #....# .####.',
  heart: '........... ..##...##.. .#..#.#..#. #....#....# #.........# .#.......#. ..#.....#.. ...#...#... ....###....', face: '..#####.. .#.....#. #.......# #..#.#..# #.......# #.#...#.# #..###..# .#.....#. ..#####..',
};
const HASH = '.#..#. .#..#. .#..#. ###### .#..#. .#..#. .#..#. ###### .#..#. .#..#. .#..#.';
const EQUAL = '...... ...... ...... ###### ...... ...... ...... ###### ...... ...... ......';
// tied films read =001 =001 003
export const tag = (rank, all) => all.filter(r => r === rank).length > 1 ? '=' + rank : rank;
const OUT = '2,0 3,0 4,0 1,1 5,1 0,2 6,2 0,3 6,3 0,4 6,4 0,5 6,5 0,6 6,6 1,7 5,7 2,8 3,8 4,8 8,2 13,2 8,3 13,3 8,4 13,4 8,5 13,5 8,6 13,6 8,7 12,7 13,7 9,8 10,8 11,8 13,8 16,0 16,1 15,2 16,2 17,2 18,2 16,3 16,4 16,5 16,6 16,7 17,8 18,8';
const SEA = '1,0 2,0 3,0 4,0 0,1 5,1 0,2 0,3 1,4 2,4 3,4 4,4 5,5 5,6 0,7 5,7 1,8 2,8 3,8 4,8 8,2 9,2 10,2 11,2 7,3 12,3 7,4 12,4 7,5 8,5 9,5 10,5 11,5 12,5 7,6 7,7 12,7 8,8 9,8 10,8 11,8 15,2 16,2 17,2 18,2 19,3 15,4 16,4 17,4 18,4 19,4 14,5 19,5 14,6 19,6 14,7 19,7 15,8 16,8 17,8 18,8 19,8';
const bits = s => s.split(' ').flatMap((r, y) => [...r].flatMap((c, x) => c === '#' ? [[x, y]] : []));
const P = 30.9, S = 24, at = (list, x, y, p = P, s = S) => list.map(([a, b]) => [x + a * p, y + b * p, s]);
const pairs = s => s.split(' ').map(p => p.split(',').map(Number));
const WORDS = [...at(pairs(OUT), 768, 5), ...at(pairs(SEA), 1376, 5)];
function mark(m) { // a number, '=1' for a tie, 'heart', 'face', or '' → white dots in the blue third
  if (m === '') return [];
  if (D[m] && isNaN(m)) return at(bits(D[m]), 378 - bits(D[m]).reduce((n, b) => Math.max(n, b[0]), 0) * P / 2 - 12, 5);
  const tied = String(m)[0] === '=', t = String(m).replace('=', '').padStart(3, '0'), p = t.length > 3 ? 22 : P;
  return [...at(bits(tied ? EQUAL : HASH), 2, 111, 15.5, 12), ...[...t].flatMap((c, i) => at(bits(D[c]), 111 + i * p * 7, 5 + (P - p) * 8, p, p * .78))];
}
const path = l => l.map(([x, y, s]) => `M${x.toFixed(1)} ${y.toFixed(1)}h${s.toFixed(1)}v${s.toFixed(1)}h-${s.toFixed(1)}z`).join('');
export const strip = m => `<svg class="st" viewBox="0 0 2000 280" aria-hidden="true"><path fill="${BLUE}" d="M0 0h756v280H0z"/><path fill="${GREEN}" d="M756 0h608v280H756z"/><path fill="${SAND}" d="M1364 0h636v280h-636z"/><path fill="${BLUE}" d="${path(WORDS)}"/><path fill="#fff" d="${path(mark(m))}"/></svg>`;

// ---------- the label: as large as fits, like the four-character column names ----------
const units = s => [...s].reduce((n, c) => n + (c > '\u2e7f' ? 1 : c === ' ' ? .36 : /[ilI.,'!:|]/.test(c) ? .32 : .62), 0);
export function fit(t) { // → font size as % of the cover's width
  const u = units(t), word = Math.max(0, ...t.split(/[\s\u2e80-\uffff]+/).map(units));
  for (let s = 18.5; s > 5; s -= .5) { const n = Math.floor(23 / (s * 1.12)); if (word * s <= 79 && u * s * (n > 1 ? 1.16 : 1) <= 79 * n) return s; }
  return 5;
}
// the little boat from the OutSea logo, for films without a poster
const BOAT = bits('..................... ..................... ..................... ..........#.......... .........#.#......... ........#...#........ .......#..#..#....... ......#...#...#...... .....#....#....#..... ..#################.. ..#...............#.. ...#......#......#... ..###....###....###.. .#####..#####..#####. ##...####...####...## ..###....###....###.. ##...####...####...## ..###....###....###.. ##...####...####...## ..###....###....###.. ..###....###....###..');
const boat = `<svg viewBox="0 0 21 21" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${BOAT.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')}"/></svg>`;
const PLUS = '<svg viewBox="0 0 21 21" aria-hidden="true"><path fill="currentColor" d="M9 5h3v4h4v3h-4v4H9v-4H5V9h4z"/></svg>';
export const cover = ({ m, label = '', g, empty }) => `<div class="cv" style="--g:${g}">${strip(m)}<div class="art">${empty ? PLUS : ''}</div><div class="lb"><span style="font-size:${fit(label)}cqw">${esc(label)}</span></div></div>`;

// ---------- posters in the cover's own two colours ----------
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
const N = 64; // pixels across
function twoTone(img, color) { // the label hides the lower third, so only the top of the poster is drawn
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const x = cv.getContext('2d', { willReadFrequently: true }), w = img.naturalWidth; x.imageSmoothingQuality = 'high';
  x.drawImage(img, 0, Math.min(img.naturalHeight - w, w * .04), w, w, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N), p = d.data, L = new Float32Array(N * N), rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (let j = 0; j < L.length; j++) L[j] = .3 * p[j * 4] + .59 * p[j * 4 + 1] + .11 * p[j * 4 + 2];
  const E = L.slice(); // sharpen edges, so faces and lettering survive two colours
  for (let j = 0; j < L.length; j++) { const a = j % N, b = j / N | 0; let s = 0, n = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const q = a + u, r = b + v; if (q >= 0 && r >= 0 && q < N && r < N) { s += L[r * N + q]; n++; } } E[j] = L[j] + (L[j] - s / n) * 1.3; }
  const o = [...L].sort((a, b) => a - b), lo = o[o.length * .04 | 0], hi = Math.max(lo + 1, o[o.length * .96 | 0]), mid = Math.max(.05, Math.min(.95, (o[o.length >> 1] - lo) / (hi - lo))), g = Math.max(.5, Math.min(1.4, Math.log(.52) / Math.log(mid)));
  for (let j = 0; j < L.length; j++) {
    const v = Math.pow(Math.max(0, Math.min(1, (E[j] - lo) / (hi - lo))), g), on = (v - .5) * 1.5 + .5 > (BAYER[(j / N | 0) % 8 * 8 + j % N % 8] + .5) / 64;
    for (let k = 0; k < 3; k++) p[j * 4 + k] = on ? 255 : rgb[k];
  }
  x.putImageData(d, 0, 0); return cv;
}
const jobs = new Map(), paths = new Map();
export function art(path, color) { // → promise of a canvas, or null
  const k = path + color; if (!jobs.has(k)) jobs.set(k, new Promise(ok => {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => { try { ok(twoTone(img, color)); } catch { ok(null); } };
    img.onerror = () => { jobs.delete(k); ok(null); };
    img.src = `https://image.tmdb.org/t/p/w342${path}?px`; // own address, so a copy cached without read permission is never used
  }));
  return jobs.get(k);
}
export function posterPath(id, key) {
  if (!paths.has(id)) { const v4 = key.startsWith('eyJ'); paths.set(id, fetch(`https://api.themoviedb.org/3/movie/${id}${v4 ? '' : `?api_key=${key}`}`, v4 ? { headers: { Authorization: 'Bearer ' + key } } : {}).then(r => r.ok ? r.json() : {}).then(d => d.poster_path || null).catch(() => { paths.delete(id); return null; })); }
  return paths.get(id);
}
export function copy(cv) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; }
export async function fill(el, f, color, key) { // put the poster into a cover on the page
  const p = f.poster || (f.tmdbId && await posterPath(f.tmdbId, key)), a = p && await art(p, color), box = el.querySelector('.art');
  if (!box || box.querySelector('canvas')) return;
  if (a) box.replaceChildren(copy(a)); else box.innerHTML = boat;
}

// ---------- the same cover on a canvas, for the picture ----------
export function drawCover(c, x, y, size, { m, label, g, pic }) {
  const k = size / 2000, r = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(x + a * k, y + b * k, w * k, h * k); };
  r(g, 0, 0, 2000, 2000); r(BLUE, 0, 0, 757, 280); r(GREEN, 756, 0, 609, 280); r(SAND, 1364, 0, 636, 280);
  for (const [a, b, s] of WORDS) r(BLUE, a, b, s, s); for (const [a, b, s] of mark(m)) r('#fff', a, b, s, s);
  r('#fff', 440, 280, 1120, 1120); if (pic) { c.imageSmoothingEnabled = false; c.drawImage(pic, x + 440 * k, y + 280 * k, 1120 * k, 1120 * k); }
  else for (const [a, b] of BOAT) r(g, 440 + a * 1120 / 21, 280 + b * 1120 / 21, 1120 / 21 + .6, 1120 / 21 + .6);
  r('#fff', 160, 1400, 1680, 480);
  let s = fit(label), L; const w = size * .81;
  for (; ; s -= .5) { c.font = `${s / 100 * size}px ${FONT}`; L = wrap(c, label, w); if (s <= 5 || L.length * s * 1.12 <= 23 && L.every(l => c.measureText(l).width <= w)) break; }
  L = L.slice(0, 4); c.fillStyle = g; c.textAlign = 'center'; c.textBaseline = 'middle';
  const h = s / 100 * size * 1.12; L.forEach((l, i) => { const ty = y + 1640 * k + (i - (L.length - 1) / 2) * h; c.fillText(l, x + size / 2, ty); c.fillText(l, x + size / 2 + .4, ty); });
}
function wrap(c, t, w) {
  const out = ['']; for (const p of t.match(/[\u2e80-\uffff]|[^\s\u2e80-\uffff]+\s*|\s+/g) || []) { if (out.at(-1) && c.measureText((out.at(-1) + p).trimEnd()).width > w) out.push(''); out[out.length - 1] += p; }
  return out.map(l => l.trim()).filter(Boolean);
}

// ---------- the sea behind everything ----------
export function sea(v) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; // the still picture stays
  v.src = 'video.mp4'; v.play().catch(() => {});
  v.addEventListener('timeupdate', () => { v.style.opacity = v.currentTime < .15 || v.duration - v.currentTime < 1.2 ? 0 : 1; }); // hides the jump when it loops
}
