import { YEAR, TMDB_KEY, COLLECTION, firebaseConfig, closed } from './config.js?v=13';
import { ground, tag, MORE, SAND, esc, names, cover, fill, sea } from './cover.js?v=10';
import { tally, forVoter } from './scoring.js';

const $ = id => document.getElementById(id);
const V = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const show = { rest: 28, all: 28 }, drawn = {}; let data = null, people = [];
const X = '<svg viewBox="0 0 6 6" aria-hidden="true"><path d="M0 0h1v1H0zM5 0h1v1H5zM1 1h1v1H1zM4 1h1v1H4zM2 2h2v2H2zM1 4h1v1H1zM4 4h1v1H4zM0 5h1v1H0zM5 5h1v1H5z"/></svg>';

// posters load as their covers come near the screen
const jobs = new WeakMap(), eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const [f, g] = jobs.get(e.target); fill(e.target, f, g, TMDB_KEY); }), { rootMargin: '400px' });
function put(id, html, films) { // films[i] = [film, colour]
  if (drawn[id] === html) return; drawn[id] = html; // unchanged, so don't redraw the posters
  $(id).innerHTML = html; [...$(id).children].forEach((el, i) => { jobs.set(el, films[i]); eye.observe(el); });
}
const by = f => esc([f.director, f.year].filter(Boolean).join(', '));
const ranked = (g, all) => (f, i) => `<li>${cover({ m: tag(f.place, all), label: names(f)[0], g: g(i) })}<p class="cap"><b class="sc">${f.score} 分 / ${f.votes} 票</b>${names(f)[1] ? `<b>${esc(names(f)[1])}</b>` : ''}${by(f)}</p></li>`;

function render() {
  const films = tally(data), places = films.map(f => f.place), cut = films.filter(f => f.place <= 10).length, top = films.slice(0, cut), rest = films.slice(cut, cut + show.rest);
  $('n').textContent = data.length ? `${data.length} 张选票` : '';
  $('msg').hidden = !!data.length;
  if (!data.length) $('msg').innerHTML = `还没有选票${closed() ? '' : '<a class="btn" href="Top10.html">去投票</a>'}`;
  put('top', top.map(ranked(ground, places)).join(''), top.map((f, i) => [f, ground(i)]));
  put('rest', rest.map(ranked(() => MORE, places)).join(''), rest.map(f => [f, MORE]));
  $('rh').hidden = !rest.length; $('mr').hidden = films.length <= cut + show.rest;
  people = data.filter(b => b.name && b.films?.length).sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  const some = people.slice(0, show.all);
  put('all', some.map((b, i) => `<li><button class="who" data-p="${i}" aria-label="${esc(b.name)} 的片单">${cover({ m: 'face', label: b.name, g: SAND })}</button></li>`).join(''), some.map(b => [[...b.films].sort((x, y) => x.rank - y.rank)[0], SAND]));
  $('ah').hidden = !people.length; $('ma').hidden = people.length <= show.all;
}
$('mr').addEventListener('click', () => { show.rest += 56; render(); });
$('ma').addEventListener('click', () => { show.all += 56; render(); });
$('all').addEventListener('click', e => {
  const b = people[e.target.closest('[data-p]')?.dataset.p]; if (!b) return;
  const one = (f, g, m) => `<li>${cover({ m, label: names(f)[0], g })}</li>`, films = [...b.films].sort((x, y) => x.rank - y.rank).map(forVoter), men = (b.mentions || []).map(forVoter);
  $('one').innerHTML = `<button aria-label="关闭">${X}</button><h3>${esc(b.name)}</h3><ol class="grid">${films.map((f, i) => one(f, ground(i), tag(f.rank, films.map(x => x.rank)))).join('')}</ol>${men.length ? `<ol class="grid" aria-label="特别提及">${men.map(f => one(f, MORE, 'heart')).join('')}</ol>` : ''}`;
  [...$('one').querySelectorAll('li')].forEach((el, i) => { const k = i - films.length; fill(el, k < 0 ? films[i] : men[k], k < 0 ? ground(i) : MORE, TMDB_KEY); });
  $('one').showModal(); $('one').scrollTop = 0;
});
$('one').addEventListener('click', e => { if (e.target === $('one') || e.target.closest('button')) $('one').close(); });
sea($('v'));

// Reads the public copies only (name, films, mentions).
const fail = e => { console.warn(e); if (data) return; $('msg').textContent = '读取失败，刷新再试'; $('msg').hidden = false; };
try {
  const [{ initializeApp }, F] = await Promise.all([import(V + 'app.js'), import(V + 'firestore.js')]);
  const db = F.getFirestore(initializeApp(firebaseConfig, 'outsea-results'));
  F.onSnapshot(F.collection(db, COLLECTION, String(YEAR), 'tally'), s => { data = s.docs.map(d => d.data()); render(); }, fail);
} catch (e) { fail(e); }
