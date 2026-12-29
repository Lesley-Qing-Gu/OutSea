import { YEAR, DEADLINE, TMDB_KEY, COLLECTION, firebaseConfig, closed, dueText } from './config.js?v=13';
import { ground, tag, MORE, FONT, esc, names, cover, strip, fill, art, posterPath, copy as stamp, drawCover, sea } from './cover.js?v=10';

const $ = id => document.getElementById(id);
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
const MAX = { top: 10, men: 3 }, KEY = `outsea-top10-${YEAR}`;

// ---------- state ----------
// films: { key, tmdbId, title, titleZh, originalTitle, director, year, tie }  (tie = shares the rank above)
const TRIES = 3; // one submission plus two edits; each one replaces the last
let st = { name: '', top: [], men: [], sent: false, count: 0, last: null }, aim = 'top', busy = false, fresh = null;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.top) && Array.isArray(s.men)) st = { ...st, ...s }; } catch {}
const copy = x => JSON.parse(JSON.stringify(x)), snap = () => copy({ name: st.name, top: st.top, men: st.men });
if (closed() && st.last && !st.sent) Object.assign(st, copy(st.last), { sent: true }); // too late for an unsent edit: show the ballot that counts
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const ranks = list => { let r = 1; return list.map((f, i) => (i && f.tie) ? r : (r = i + 1)); };

function take(list, i) {
  const a = st[list], [f] = a.splice(i, 1);
  if (list === 'top' && !f.tie && a[i]) a[i].tie = false; // the next one now heads the tied group
  return f;
}
function put(list, i, f) {
  f.tie = list === 'top' && i > 0 && !!st.top[i]?.tie; // dropped inside a tied group → joins it
  st[list].splice(i, 0, f);
}
function move(from, i, to, j) { // j counts positions with the moved film already taken out
  if (from !== to && st[to].length >= MAX[to]) { // full: swap places
    const k = Math.min(j, st[to].length - 1), a = st[from][i], b = st[to][k], t = a.tie;
    st[from][i] = { ...b, tie: from === 'top' && t }; st[to][k] = { ...a, tie: to === 'top' && b.tie };
  } else { const f = take(from, i); put(to, Math.min(j, st[to].length), f); }
  save(); render();
}

// ---------- covers ----------
const X = '<svg viewBox="0 0 6 6" aria-hidden="true"><path d="M0 0h1v1H0zM5 0h1v1H5zM1 1h1v1H1zM4 1h1v1H4zM2 2h2v2H2zM1 4h1v1H1zM4 4h1v1H4zM0 5h1v1H0zM5 5h1v1H5z"/></svg>';
const color = (list, i) => list === 'top' ? ground(i) : MORE;
const withTie = (html, tie) => html.replace(/<\/div>$/, tie + '</div>');
function item(f, i, list, rank, all) {
  const ed = !st.sent, [a, b] = names(f);
  return `<li class="f${fresh === f.key ? ' fresh' : ''}" data-list="${list}" data-i="${i}">
    ${withTie(cover({ m: rank ? tag(rank, all) : 'heart', label: a, g: color(list, i) }), ed && list === 'top' && i ? `<button class="tie" data-tie="${i}" aria-pressed="${!!f.tie}" aria-label="${esc(a)} 与上一部并列"><span>并<br>列</span></button>` : '')}
    ${ed ? `<button class="hold" data-key="${esc(f.key)}" aria-label="${rank ? `第 ${rank} 名，` : ''}移动 ${esc(a)}，用方向键"></button><button class="x" data-del="${i}" aria-label="移除 ${esc(a)}">${X}</button>` : ''}
    <p class="cap">${b ? `<b>${esc(b)}</b>` : ''}${esc([f.director, f.year].filter(Boolean).join(', '))}</p></li>`;
}
function render() {
  const rk = ranks(st.top), ed = !st.sent;
  const blanks = list => !ed ? '' : Array.from({ length: MAX[list] - st[list].length }, (_, k) => { const n = st[list].length + k; return `<li><button class="new" data-aim="${list}" aria-label="${list === 'top' ? `添加第 ${n + 1} 部` : '添加特别提及'}">${cover({ m: list === 'top' ? n + 1 : 'heart', g: color(list, n), empty: true })}</button></li>`; }).join('');
  for (const list of ['top', 'men']) {
    $(list).innerHTML = st[list].map((f, i) => item(f, i, list, list === 'top' ? rk[i] : 0, rk)).join('') + blanks(list);
    st[list].forEach((f, i) => fill($(list).children[i], f, color(list, i), TMDB_KEY));
  }
  $('mh').hidden = !ed && !st.men.length;
  $('app').className = 'wrap ' + (ed ? 'edit' : 'lock'); $('name').readOnly = !ed;
  fresh = null; buttons();
}
function buttons() {
  const n = st.top.length, b = $('submit');
  const left = TRIES - st.count;
  b.textContent = st.sent ? (left > 0 ? `修改（剩 ${left} 次）` : '已提交') : busy ? '提交中…' : n < 10 ? `${n} / 10` : st.count ? '提交修改' : '提交';
  b.disabled = st.sent ? left <= 0 : busy || n < 10;
  if (closed()) { b.textContent = '投票已截止'; b.disabled = true; }
  $('undo').hidden = st.sent || busy || !st.last;
  $('save').disabled = !n;
  $('see').hidden = !(st.sent || closed());
}
const say = t => { $('msg').textContent = t || ''; };
const needName = () => { if (st.name.trim()) return false; $('name').focus(); $('name').scrollIntoView({ block: 'center' }); say('先写上名字'); return true; };

$('name').value = st.name;
$('name').addEventListener('input', e => { st.name = e.target.value; say(''); save(); });
$('lists').addEventListener('click', e => {
  if (st.sent || busy) return;
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.aim) { aim = b.dataset.aim; seek(); }
  else if (b.dataset.tie) { const f = st.top[+b.dataset.tie]; f.tie = !f.tie; save(); render(); document.querySelector(`[data-tie="${b.dataset.tie}"]`)?.focus({ preventScroll: true }); }
  else if (b.dataset.del) { const li = b.closest('li'); aim = li.dataset.list; take(li.dataset.list, +b.dataset.del); save(); render(); }
});
$('lists').addEventListener('keydown', e => {
  const g = e.target.closest('.hold'); if (!g || st.sent || busy || !e.key.startsWith('Arrow')) return;
  e.preventDefault();
  const li = g.closest('li'), l = li.dataset.list, i = +li.dataset.i, d = ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1, k = g.dataset.key;
  if (l === 'top' && d > 0 && i === st.top.length - 1) move('top', i, 'men', 0);
  else if (l === 'men' && d < 0 && i === 0) move('men', 0, 'top', st.top.length);
  else if (st[l][i + d]) move(l, i, l, i + d);
  [...document.querySelectorAll('.hold')].find(x => x.dataset.key === k)?.focus();
});

// ---------- drag ----------
let dr = null;
$('lists').addEventListener('pointerdown', e => {
  if (st.sent || busy || dr || e.button) return;
  const li = e.target.closest('li.f'); if (!li || e.target.closest('.x,.tie,.cap')) return;
  if (e.pointerType !== 'mouse' && !e.target.closest('.hold')) return; // touch: the strip drags, the rest scrolls
  const t = li.querySelector('.cv'), r = t.getBoundingClientRect();
  dr = { id: e.pointerId, li, t, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, on: false };
});
addEventListener('pointermove', e => {
  if (!dr || e.pointerId !== dr.id) return;
  dr.cx = e.clientX; dr.cy = e.clientY;
  if (!dr.on) {
    if (Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < 5) return;
    dr.on = true; dr.g = dr.t.cloneNode(true); dr.g.classList.add('ghost'); dr.g.querySelector('.tie')?.remove(); dr.g.style.width = dr.w + 'px';
    const from = dr.t.querySelectorAll('canvas'); dr.g.querySelectorAll('canvas').forEach((c, i) => { const n = stamp(from[i]); n.className = c.className; c.replaceWith(n); });
    dr.ins = document.createElement('div'); dr.ins.className = 'ins'; document.body.append(dr.g);
    dr.li.classList.add('drag'); document.body.classList.add('dragging');
    const tick = () => { if (!dr?.on) return; const v = dr.cy < 90 ? dr.cy - 90 : dr.cy > innerHeight - 90 ? dr.cy - innerHeight + 90 : 0; if (v) { scrollBy(0, v * .18); aimDrop(); } requestAnimationFrame(tick); }; tick();
  }
  dr.g.style.left = dr.cx - dr.dx + 'px'; dr.g.style.top = dr.cy - dr.dy + 'px'; aimDrop();
});
function aimDrop() {
  const list = dr.cy > $('mh').getBoundingClientRect().top ? 'men' : 'top', ol = $(list), o = ol.getBoundingClientRect(), gap = parseFloat(getComputedStyle(ol).columnGap);
  const items = [...ol.querySelectorAll('li.f')].filter(l => l !== dr.li), box = l => l.querySelector('.cv').getBoundingClientRect();
  let j = 0, r = null, side = 0, best = Infinity; // nearest cover, then its left or right side
  items.forEach((l, i) => { const b = box(l), d = Math.hypot(Math.max(b.left - dr.cx, 0, dr.cx - b.right), 2 * Math.max(b.top - dr.cy, 0, dr.cy - b.bottom)); if (d < best) { best = d; r = b; side = dr.cx > b.left + b.width / 2 ? 1 : 0; j = i + side; } });
  if (!r) { r = box(ol.children[0]); }
  ol.append(dr.ins); dr.to = list; dr.j = j;
  Object.assign(dr.ins.style, { left: (side ? r.right + gap / 2 : r.left - gap / 2) - o.left - 4 + 'px', top: r.top - o.top + 'px', height: r.height + 'px' });
}
function endDrag(ok) {
  const d = dr; dr = null; if (!d?.on) return;
  d.g.remove(); d.ins.remove(); d.li.classList.remove('drag'); document.body.classList.remove('dragging');
  const l = d.li.dataset.list, i = +d.li.dataset.i;
  if (ok && !(l === d.to && i === d.j)) move(l, i, d.to, d.j);
}
addEventListener('pointerup', e => { if (dr && e.pointerId === dr.id) endDrag(true); });
addEventListener('pointercancel', e => { if (dr && e.pointerId === dr.id) endDrag(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && dr) endDrag(false); });

// ---------- TMDB ----------
const v4 = TMDB_KEY.startsWith('eyJ'), cache = new Map();
async function tmdb(path, params, signal) {
  const u = new URL('https://api.themoviedb.org/3' + path); for (const k in params) u.searchParams.set(k, params[k]);
  if (!v4) u.searchParams.set('api_key', TMDB_KEY);
  if (cache.has(u.href)) return cache.get(u.href);
  const r = await fetch(u, { signal, headers: v4 ? { Authorization: 'Bearer ' + TMDB_KEY } : {} });
  if (!r.ok) throw Object.assign(new Error('tmdb'), { status: r.status });
  const j = await r.json(); cache.set(u.href, j); return j;
}
async function find(query, signal) {
  // well-known films first; an exact title and a recent release each count for a little more
  const by = extra => tmdb('/search/movie', { query, language: 'zh-CN', include_adult: 'false', ...extra }, signal).then(r => r.results);
  const [en, now, last, any] = await Promise.all([by({ language: 'en-US' }).then(r => r.map(m => ({ ...m, en: true }))), by({ primary_release_year: YEAR }), by({ primary_release_year: YEAR - 1 }), by({})]);
  const plainText = s => String(s || '').normalize('NFKD').replace(/[\p{M}\p{P}\s]+/gu, '').toLowerCase(), want = plainText(query);
  const enTitle = new Map(en.map(m => [m.id, m.title])); // films known by their English or romanised name
  const weight = m => Math.log10((m.vote_count || 0) + 1) + ([m.title, m.original_title, enTitle.get(m.id)].some(t => plainText(t) === want) ? 1.2 : 0) + (+(m.release_date || '').slice(0, 4) >= YEAR - 1 ? .6 : 0);
  const list = [...new Map([...en, ...any, ...now, ...last].map(m => [m.id, m])).values()].map((m, i) => [weight(m) - i * .02, m]).sort((a, b) => b[0] - a[0]).slice(0, 9).map(x => x[1]);
  return Promise.all(list.map(async m => {
    const d = await tmdb('/movie/' + m.id, { language: 'en-US', append_to_response: m.en ? 'credits,translations' : 'credits' }, signal);
    const chinese = ['zh', 'cn'].includes(d.original_language), orig = d.original_title;
    if (m.en) m = { ...m, title: ['CN', 'SG', 'TW', 'HK'].map(c => d.translations?.translations.find(t => t.iso_639_1 === 'zh' && t.iso_3166_1 === c)?.data.title).find(Boolean) || m.title };
    const titleZh = CJK.test(m.title) && (chinese || m.title !== orig) ? m.title : chinese ? orig : '';
    return { key: 't' + m.id, tmdbId: m.id, title: d.title || orig, titleZh, originalTitle: orig, year: +(d.release_date || '').slice(0, 4) || null,
      director: (d.credits?.crew || []).filter(c => c.job === 'Director').map(c => c.name).join(' & ').slice(0, 200), poster: m.poster_path || '' };
  }));
}

const q = $('q'), res = $('res'); let found = [], cur = 0, timer, ctl, mode = '';
const clear = () => { clearTimeout(timer); ctl?.abort(); res.innerHTML = ''; mode = ''; q.setAttribute('aria-expanded', false); };
function seek() { // the dialog's own strip shows which cover is being filled
  $('bar').innerHTML = strip(aim === 'top' ? st.top.length + 1 : 'heart'); q.value = ''; clear();
  if (!$('find').open) $('find').showModal(); q.focus();
}
const has = k => st.top.some(f => f.key === k) || st.men.some(f => f.key === k);
const manRow = () => `<button class="opt man" data-man><b>＋ 手动添加「${esc(q.value.trim())}」</b></button>`;
function show(note) {
  mode = 'list';
  res.innerHTML = (note ? `<p class="note">${note}</p>` : '') + found.map((f, i) => `<button class="opt" data-n="${i}" ${has(f.key) ? 'disabled' : ''}>${f.poster ? `<img src="https://image.tmdb.org/t/p/w92${esc(f.poster)}" alt="" loading="lazy">` : '<i></i>'}<div><b>${esc(names(f)[0])}</b>${names(f)[1] ? `<span>${esc(names(f)[1])}</span>` : ''}<span>${esc([f.director, f.year].filter(Boolean).join(', '))}</span></div></button>`).join('') + manRow();
  q.setAttribute('aria-expanded', true); res.scrollTop = 0; cur = 0; mark();
}
const opts = () => [...res.querySelectorAll('.opt:not([disabled])')];
const mark = () => opts().forEach((o, i) => { o.classList.toggle('on', i === cur); if (i === cur) o.scrollIntoView({ block: 'nearest' }); });
q.addEventListener('input', () => {
  clearTimeout(timer); ctl?.abort(); const s = q.value.trim(); if (!s) { clear(); return; }
  if (!TMDB_KEY) { found = []; show('config.js 里还没有填 TMDB key'); return; }
  timer = setTimeout(async () => {
    const c = ctl = new AbortController();
    try { const r = await find(s, c.signal); if (c !== ctl || c.signal.aborted) return; found = r; show(r.length ? '' : '没有找到'); }
    catch (e) { if (c.signal.aborted) return; found = []; show(e.status === 401 ? 'TMDB key 无效' : 'TMDB 连接不上，稍后再试'); }
  }, 280);
});
q.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (mode !== 'list') return;
  const n = opts().length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(); }
  if (e.key === 'Enter') { e.preventDefault(); opts()[cur]?.click(); }
});
$('find').addEventListener('click', e => { if (e.target === $('find')) $('find').close(); });
$('find').addEventListener('close', clear);
res.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.n) { add(found[+b.dataset.n]); }
  else if ('man' in b.dataset) {
    mode = 'man';
    res.innerHTML = `<form class="manual"><input name="t" maxlength="200" required placeholder="片名" aria-label="片名" value="${esc(q.value.trim())}"><div><input name="d" maxlength="200" required placeholder="导演" aria-label="导演"><input name="y" inputmode="numeric" pattern="(18|19|20)[0-9]{2}" required placeholder="年份" aria-label="年份"></div><button class="btn">添加</button></form>`;
    res.querySelector('[name=d]').focus();
  }
});
res.addEventListener('submit', e => {
  e.preventDefault(); const d = new FormData(e.target), t = d.get('t').trim(), dir = d.get('d').trim(), y = +d.get('y'); if (!t || !dir) return;
  const key = `m${t.toLowerCase()}|${y}`; if (has(key)) { seek(); return; }
  add({ key, tmdbId: null, title: t, titleZh: CJK.test(t) ? t : '', originalTitle: t, director: dir, year: y });
});
function add(f) {
  if (busy || st[aim].length >= MAX[aim]) return;
  st[aim].push({ ...f, tie: false }); fresh = f.key; say(''); save(); render();
  if (st[aim].length < MAX[aim]) seek(); else $('find').close(); // stays open for the next one
}
// ---------- submit: one ballot per anonymous browser id, replaced on each edit; a name belongs to one browser ----------
let fb = null;
async function firebase() {
  if (fb) return fb;
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
  const [{ initializeApp }, A, F] = await Promise.all([import(V + 'app.js'), import(V + 'auth.js'), import(V + 'firestore.js')]);
  const app = initializeApp(firebaseConfig);
  return fb = { A, F, auth: A.getAuth(app), db: F.getFirestore(app) };
}
const tallyDoc = (F, db, uid) => F.doc(db, COLLECTION, String(YEAR), 'tally', uid);
const plain = f => ({ tmdbId: f.tmdbId, title: f.title.slice(0, 200), titleZh: f.titleZh || '', originalTitle: f.originalTitle || '', director: f.director || '', year: f.year });
const lock = count => { st.sent = true; st.count = count; st.last = snap(); busy = false; say(''); save(); render(); };
const nameKey = n => 'n:' + n.trim().normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').replaceAll('/', '|');
function adopt(d) { // no submissions left: show the ballot that counts
  const back = (f, i, a) => ({ ...f, poster: '', key: f.tmdbId ? 't' + f.tmdbId : `m${f.title.toLowerCase()}|${f.year}`, tie: !!(i && f.rank && a[i - 1].rank === f.rank) });
  st = { name: d.name, top: d.films.map(back), men: d.mentions.map(back) }; $('name').value = st.name; lock(d.count || 1);
}
$('submit').addEventListener('click', () => {
  if (st.sent) { st.sent = false; save(); render(); return; } // back to editing, starting from the last submission
  if (needName()) return;
  const after = TRIES - st.count - 1;
  $('askp').textContent = after > 0 ? `${st.count ? '会覆盖上次提交，' : ''}之后还能改 ${after} 次` : '最后一次，提交后不能再改';
  $('ask').showModal();
});
$('undo').addEventListener('click', () => { Object.assign(st, copy(st.last), { sent: true }); $('name').value = st.name; say(''); save(); render(); });
$('go').addEventListener('click', async () => {
  $('ask').close(); if (busy || st.sent) return;
  if (closed()) { buttons(); return; }
  busy = true; say(''); buttons(); $('name').readOnly = true; $('lists').inert = true;
  const slow = setTimeout(() => say('网络有点慢，还在提交，先别关页面'), 9000);
  try {
    const { A, F, auth, db } = await firebase();
    await auth.authStateReady();
    const user = auth.currentUser || (await A.signInAnonymously(auth)).user, ref = F.doc(db, COLLECTION, String(YEAR), 'ballots', user.uid);
    const key = nameKey(st.name), names = k => F.doc(db, COLLECTION, String(YEAR), 'names', k), rk = ranks(st.top);
    const count = await F.runTransaction(db, async tx => {
      const old = await tx.get(ref);
      // the rules refuse this read when the name belongs to someone else
      const owner = await tx.get(names(key)).catch(e => { throw e?.code === 'permission-denied' ? Object.assign(new Error('name taken'), { code: 'name-taken' }) : e; });
      const d = old.exists() ? old.data() : null, n = d ? (d.count || 1) + 1 : 1;
      if (n > TRIES) throw Object.assign(new Error('no tries left'), { code: 'used-up', ballot: d });
      if (!owner.exists()) tx.set(names(key), { uid: user.uid });
      if (d?.nameKey && d.nameKey !== key) tx.delete(names(d.nameKey));
      const picks = { films: st.top.map((f, i) => ({ rank: rk[i], ...plain(f) })), mentions: st.men.map(plain) };
      tx.set(ref, { name: st.name.trim(), nameKey: key, count: n, ...picks, createdAt: F.serverTimestamp() });
      tx.set(tallyDoc(F, db, user.uid), { name: st.name.trim(), ...picks }); // the public results page reads this copy
      return n;
    });
    lock(count); picture();
  } catch (e) {
    console.warn(e); busy = false;
    if (e?.code === 'used-up') { adopt(e.ballot); say('3 次都用完了，这是最后提交的版本'); return; }
    render();
    if (e?.code === 'name-taken') { say('这个名字已经有人用了；如果是你，请用上次提交的浏览器'); $('name').focus(); return; }
    say(closed() ? '投票已截止，这次没有提交' : e?.code === 'permission-denied' ? '没有写入权限（Firestore 规则还没更新）' : '没有提交成功，检查网络后再试');
  } finally { clearTimeout(slow); $('lists').inert = false; }
});
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));

// ---------- picture: a wall of covers, three across, drawn at 2× ----------
const still = new Image(); still.src = 'top10/sea.jpg';
async function compose() {
  const all = [...st.top, ...st.men], text = all.map(f => names(f)[0]).join('') + st.name + '离岸OutSea听众十佳0123456789';
  const pics = Promise.all(all.map(async (f, i) => { const p = f.poster || (f.tmdbId && await posterPath(f.tmdbId, TMDB_KEY)); return p ? art(p, i < st.top.length ? ground(i) : MORE) : null; }).map(p => Promise.race([p, new Promise(r => setTimeout(r, 8000, null))])));
  const [P] = await Promise.all([pics, still.decode().catch(() => {}), ...['DotSong', 'DotLatin', 'Silk'].map(n => document.fonts.load(`30px ${n}`, text))]);
  const W = 1080, M = 44, G = 28, C = (W - M * 2 - G * 2) / 3, rows = st.men.length ? 5 : 4, H = Math.round(M * 2 + rows * C + (rows - 1) * G), S = 2;
  const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d'); c.scale(S, S);
  c.fillStyle = '#0b4f9a'; c.fillRect(0, 0, W, H);
  if (still.naturalWidth) { const k = Math.max(W / still.naturalWidth, H / still.naturalHeight), w = still.naturalWidth * k, h = still.naturalHeight * k; c.imageSmoothingQuality = 'high'; c.drawImage(still, (W - w) / 2, (H - h) / 2, w, h); }
  const spot = n => [M + n % 3 * (C + G), M + (n / 3 | 0) * (C + G)], rk = ranks(st.top);
  // the first two places hold the title and whose list this is
  const tx = M, w = C * 2 + G - 24, nm = st.name.trim(), put = (t, max, y) => { let s = max; do c.font = `${s}px ${FONT}`; while (c.measureText(t).width > w && (s -= 1) > 18); c.fillText(t, tx, y); c.fillText(t, tx + .7, y); };
  c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle';
  put('离岸OutSea', 56, M + 30); put(`${YEAR}听众十佳`, 56, M + 100); put(nm, 116, M + C - 60);
  st.top.forEach((f, i) => { const [x, y] = spot(i + 2); drawCover(c, x, y, C, { m: tag(rk[i], rk), label: names(f)[0], g: ground(i), pic: P[i] }); });
  st.men.forEach((f, i) => { const [x, y] = spot(i + 12); drawCover(c, x, y, C, { m: 'heart', label: names(f)[0], g: MORE, pic: P[st.top.length + i] }); });
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/jpeg', .93));
}
let shot = null;
async function picture() {
  try {
    const blob = await compose(); if (shot) URL.revokeObjectURL(shot.url);
    shot = { blob, url: URL.createObjectURL(blob), file: `OutSea-${YEAR}-Top10-${st.name.trim().replace(/[^\p{L}\p{N}_-]+/gu, '-')}.jpg` };
    $('pic').src = shot.url; await $('pic').decode(); $('shot').showModal();
  } catch (e) { console.warn(e); say('图片没有生成，再试一次'); }
}
$('save').addEventListener('click', () => { if (!needName()) picture(); });
$('dl').addEventListener('click', async () => {
  const file = new File([shot.blob], shot.file, { type: 'image/jpeg' });
  if (matchMedia('(hover:none)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = shot.url; a.download = shot.file; a.click();
});

$('due').textContent = dueText() + '（欧洲中部时间）';
render(); sea($('v'));
if (!closed()) setTimeout(buttons, Math.min(Date.parse(DEADLINE) - Date.now() + 500, 2 ** 31 - 1));
