// My Gita Book: pages, page turn, voice. Content is in lessons.json, pictures in art.js, sound in audio/ (one recording and one list of times per lesson).
{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'gita-book', calm = matchMedia('(prefers-reduced-motion: reduce)');
let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) {} };
const mine = id => save[id] = Object.assign({ p: 0, done: false, lamps: [] }, save[id]);
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-') };
let B, L, cur = 0, pages = [], node = null, picked = -1;
const COL = ['#c8405f', '#0f6f7c', '#2c5f9e', '#b8562f', '#2f7d5b', '#8e2f62'];

/* ---------- voice: one sound engine, unlocked by the first tap, so later pages never need another tap ---------- */
let AC = null, src = null, tok = 0, tick = 0, wait = 0, auto = false, busy = false;
const bytes = {}, bufs = {}, T = {};
function ac() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); AC.onstatechange = () => { if (busy && AC.state !== 'running') halt('The sound was interrupted. Tap Read to me to go on.') } } } if (AC && AC.state !== 'running') AC.resume().catch(() => {}); return AC }
// one recording holds the whole lesson: it is fetched when the lesson opens, so nothing has to load halfway through
function grab(id) { return bytes[id] || (bytes[id] = fetch('audio/' + id + '.mp3').then(r => { if (!r.ok) throw Error('http ' + r.status); return r.arrayBuffer() }).catch(e => { delete bytes[id]; throw e })) }
function buf(id) { if (!bufs[id]) { for (const k in bufs) delete bufs[k]; bufs[id] = grab(id).then(b => new Promise((y, n) => AC.decodeAudioData(b.slice(0), y, n))).catch(e => { delete bufs[id]; throw e }) } return bufs[id] }
function hush() { tok++; busy = false; clearInterval(tick); clearTimeout(wait); if (src) { src.onended = null; try { src.stop() } catch (e) {} src = null } document.querySelectorAll('.w.on').forEach(w => w.classList.remove('on')) }
function halt(msg) { hush(); auto = false; bar(); if (msg) { $('note').textContent = msg; $('note').hidden = false } }
async function clip(k, from, len) { // plays one recording to its end; false if something newer took over
  const my = tok, c = ac(); if (!c) throw Error('no sound');
  let b; try { b = await buf(L.id) } catch (e) { b = await buf(L.id) }
  if (!T[L.id][k]) T[L.id] = (await (await fetch('audio/' + L.id + '.json')).json()).clips; // the list of times did not load the first time
  for (let i = 0; i < 20 && c.state !== 'running'; i++) { await new Promise(r => setTimeout(r, 60)); if (my !== tok) return false }
  if (my !== tok) return false; if (c.state !== 'running') throw Error('sound is off');
  return new Promise((yes, no) => {
    const s = src = c.createBufferSource(), t0 = c.currentTime, el = node.querySelectorAll(`[data-c="${k}"] .w`), tm = T[L.id][k], t = tm.slice(2), end = len || tm[1];
    s.buffer = b; s.connect(c.destination); let done = false, on = -1;
    const fin = ok => { if (done) return; done = true; clearInterval(tick); el.forEach(w => w.classList.remove('on')); if (src === s) src = null; ok ? yes(my === tok) : no(Error('stopped early')) };
    s.onended = () => fin(true); s.start(0, tm[0] + (from || 0), end); (window.__log || (window.__log = [])).push([L.id + '/' + k, 'start']);
    if (!len) s.addEventListener('ended', () => window.__log.push([L.id + '/' + k, 'end']));
    tick = setInterval(() => { if (my !== tok) return clearInterval(tick); const at = c.currentTime - t0; let i = -1; if (!len) while (i + 1 < t.length && t[i + 1] <= at) i++; if (i !== on && i >= 0) { el[on] && el[on].classList.remove('on'); el[i] && el[i].classList.add('on'); on = i } if (at > end + 2) fin(true) }, 50);
    setTimeout(() => { if (!done && my === tok && c.currentTime - t0 < .2) { try { s.stop() } catch (e) {} fin(false) } }, 1500);
  });
}
const seq = p => ({ title: ['p0'], story: ['p' + p.i], verse: ['vs', 've', 'vh'], recall: ['c' + p.i], think: ['q', ...L.think.opts.map((_, j) => 'o' + j)], try: ['t'] })[p.k];
async function say(list) { hush(); busy = true; $('note').hidden = true; bar(); const my = tok; ac();
  try { for (const k of list) if (!await clip(k)) return false } catch (e) { if (my === tok) halt('The voice stopped here. Tap Read to me to hear this page again.'); return false }
  if (my !== tok) return false; busy = false; bar(); return true }
async function readOn() { // reads this page, turns, and carries on until the question
  auto = true; const p = pages[cur]; if (!await say(seq(p))) return;
  if (p.k === 'think' || p.k === 'recall') return; if (p.k === 'try') { auto = false; mine(L.id).done = true; keep(); return bar() }
  wait = setTimeout(() => { if (auto) turn(1) }, 700) }

/* ---------- pages ---------- */
const side = () => `<div class="pic side" aria-hidden="true">${ART.scene('t' + L.n, '', 1)}</div>`; // the lesson's picture beside the question and the lamps: shown on a tablet only
const words = (t, c) => `<span data-c="${c}">${t.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`;
function draw(i) {
  const p = pages[i], v = L.verse, d = document.createElement('article'); d.className = 'pg'; d.dataset.k = p.k;
  if (p.k === 'title') { d.className += ' ttl'; d.innerHTML = `<div class="pic">${ART.scene('t' + L.n, '', 1)}</div><div class="txt"><div data-c="p0"><small><span class="w">Lesson</span> <span class="w">${L.n}</span></small><h2>${L.title.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</h2></div></div>` }
  if (p.k === 'story') d.innerHTML = `<div class="pic">${ART.scene(p.s, '', 1)}</div><div class="txt"><p>${words(p.t, 'p' + p.i)}</p></div>`;
  if (p.k === 'recall') { d.className += ' rc'; d.innerHTML = `<div class="pic">${ART.scene(p.s, '', 1)}</div><div class="txt"><p>${words(p.q, 'c' + p.i)}</p></div><div class="ans"><button type="button" class="show">Show me</button><div class="rep" hidden>${words(p.a, 'a' + p.i)}</div></div>` }
  if (p.k === 'verse') { d.className += ' vs'; d.style.setProperty('--c', COL[(L.n - 1) % 6]);
    d.innerHTML = `<div class="deco">${ART.svg(ART.halo(195, 128, 128, '#fff') + ART.lotus(195, 428, 2.2, '#ffffff', '#ffffffaa'))}</div><div class="vin"><small>${esc(v.who)}</small>
      <button type="button" class="vl sa dev" data-say="vs" lang="sa"${v.fs ? ` data-long style="font-size:clamp(20px,${v.fs}vw,33px)"` : ''}><span data-c="vs">${v.dev.map((w, j) => `<span class="w">${w}</span>` + (j === v.br - 1 ? '<br>' : ' ')).join('')}</span><span class="say" lang="en">${esc(v.say)}</span></button>
      <div class="vr"><button type="button" class="vl en" data-say="ve">${words(v.en, 've')}</button>
      <button type="button" class="vl hi dev" data-say="vh" lang="hi">${words(v.hi, 'vh')}</button></div><small>Bhagavad Gita ${L.ref}</small></div>` }
  if (p.k === 'think') { d.className += L.review ? ' th rv' : ' th';
    d.innerHTML = side() + `<div class="q">${words(L.think.q, 'q')}</div><div class="ops${L.review ? ' six' : ''}">${L.think.opts.map((o, j) => `<button type="button" data-o="${j}" aria-pressed="false">${o.s ? ART.scene(o.s) : ART.icon(o.i)}<b style="font-weight:400">${words(o.l, 'o' + j)}</b></button>`).join('')}</div><div class="rep no" id="rep" aria-live="polite">Tap the one you think. There is no wrong answer.</div>` }
  if (p.k === 'try') { d.className += ' tr'; d.innerHTML = side() + `<h2>Try it this week</h2><p class="say1">${words(L.try.t, 't')}</p><div class="lamps"></div><button type="button" class="big"></button><button type="button" class="undo">Undo today</button>`; lamps(d) }
  return d }
function lamps(d, pop) { const m = mine(L.id), n = m.lamps.length, lit = m.lamps.includes(today());
  d.querySelector('.lamps').innerHTML = Array.from({ length: 7 }, (_, i) => `<span>${ART.lamp(i < n)}</span>`).join('');
  d.querySelector('.lamps').setAttribute('role', 'img'); d.querySelector('.lamps').setAttribute('aria-label', n + ' of 7 lamps lit');
  const b = d.querySelector('.big'); b.disabled = lit || n >= 7; b.textContent = n >= 7 ? 'All 7 lamps are lit!' : lit ? 'Lit for today' : L.try.btn; d.querySelector('.undo').hidden = !lit;
  if (pop && !calm.matches) d.querySelectorAll('.lamps span')[n - 1].animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' }) }
function bar() { const p = pages[cur]; if (!p) return; const r = $('rd'), on = busy || auto && !['think', 'recall', 'try'].includes(p.k); r.classList.toggle('on', on);
  r.innerHTML = on ? '<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor"><rect x="3" y="2" width="6" height="18" rx="2"/><rect x="13" y="2" width="6" height="18" rx="2"/></svg>Stop' : '<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor"><path d="M5 2.500c0-1.500 1.300-2 2.500-1.300l12 8c1 .8 1 1.900 0 2.600l-12 8c-1.200.7-2.500.2-2.500-1.300z"/></svg>Read to me';
  $('prev').disabled = cur === 0; $('next').disabled = cur === pages.length - 1;
  $('dots').innerHTML = pages.map((_, i) => `<i class="${i <= cur ? 'on' : ''}"></i>`).join(''); $('dots').setAttribute('aria-label', `Page ${cur + 1} of ${pages.length}`) }
function settle() { $('note').hidden = true; bar(); const m = mine(L.id); m.p = cur; if (pages[cur].k === 'try') m.done = true; keep(); picked = -1 }

/* ---------- the page turn: the corner is pulled across and the paper folds along a moving line ---------- */
const bk = $('book'); let tn = null;
const cut = (poly, nx, ny, d, side) => { const o = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = (a[0] * nx + a[1] * ny - d) * side, db = (b[0] * nx + b[1] * ny - d) * side; if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return o };
const pts = p => p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
function grad(id, x1, y1, x2, y2) { const g = $(id); g.setAttribute('x1', x1); g.setAttribute('y1', y1); g.setAttribute('x2', x2); g.setAttribute('y2', y2) }
function fold(p) { // p: 0 flat, 1 turned
  tn.at = p; const W = bk.clientWidth, H = bk.clientHeight, a = Math.max(.0001, Math.min(p, .9999)) * Math.PI, up = tn.top ? 1 : -1, cx = W, cy = tn.top ? 0 : H;
  const px = W * Math.cos(a), py = cy + up * Math.sin(a) * W * .3 * (1 - p * .35);
  let nx = cx - px, ny = cy - py; const n = Math.hypot(nx, ny); nx /= n; ny /= n; const d = nx * (cx + px) / 2 + ny * (cy + py) / 2, page = [[0, 0], [W, 0], [W, H], [0, H]];
  const stay = cut(page, nx, ny, d, -1), gone = cut(page, nx, ny, d, 1), flap = gone.map(([x, y]) => { const k = 2 * (x * nx + y * ny - d); return [x - k * nx, y - k * ny] });
  tn.up.style.clipPath = stay.length > 2 ? 'polygon(' + stay.map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',') + ')' : 'polygon(0 0,0 0,0 0)';
  $('flap').setAttribute('points', pts(flap)); const w = n / 2, fx = (cx + px) / 2, fy = (cy + py) / 2; grad('fg', fx, fy, fx - nx * w, fy - ny * w);
  const sw = Math.min(70, w * .7) + 1; $('shade').setAttribute('points', pts(cut(gone, nx, ny, d + sw, -1))); grad('sg', fx, fy, fx + nx * sw, fy + ny * sw) }
function begin(dir, top) { if (tn || cur + dir < 0 || cur + dir >= pages.length) return false; $('note').hidden = true;
  const other = draw(cur + dir); other.inert = true; tn = { dir, top, at: dir > 0 ? 0 : 1, other, up: dir > 0 ? node : other };
  if (dir > 0) bk.insertBefore(other, node); else bk.insertBefore(other, $('fold')); fold(tn.at); return true }
function finish(go) { // go: true to complete the turn, false to let the page fall back
  const t = tn, from = t.at, to = (t.dir > 0) === go ? 1 : 0, ms = 90 + 640 * Math.abs(to - from), t0 = performance.now(); t.end = true; if (go) swish();
  return new Promise(res => { const step = now => { const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; fold(from + (to - from) * e); if (k < 1) return requestAnimationFrame(step);
    $('flap').setAttribute('points', ''); $('shade').setAttribute('points', ''); t.up.style.clipPath = ''; tn = null; const old = go ? node : t.other; if (go) { node = t.other; node.inert = false; cur += t.dir } old.remove(); if (go) settle(); res() }; requestAnimationFrame(step) }) }
async function turn(dir, dragged) { const go = auto; if (!dragged) { if (tn || cur + dir < 0 || cur + dir >= pages.length) return; hush();
    if (calm.matches) { const nx = draw(cur + dir); node.replaceWith(nx); node = nx; cur += dir; settle() } else { begin(dir, false); await finish(true) } }
  if (go) { auto = true; readOn() } else bar() }
function swish() { const c = AC; if (!c || c.state !== 'running') return; const n = c.sampleRate * .34 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * x) ** 2 * (.5 + .5 * x) } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(1500, c.currentTime); f.frequency.linearRampToValueAtTime(3800, c.currentTime + .34); f.Q.value = .7; g.gain.value = .13; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start() }

let dn = null, moved = false;
bk.addEventListener('pointerdown', e => { moved = false; if (tn || e.button || e.target.closest('.topb,.botb')) return; dn = { x: e.clientX, y: e.clientY, id: e.pointerId, top: e.clientY - bk.getBoundingClientRect().top < bk.clientHeight * .4 } });
addEventListener('pointermove', e => { if (!dn || e.pointerId !== dn.id) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y;
  if (!dn.on) { if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.2) return; moved = true; if (calm.matches) { dn = null; ac(); turn(dx < 0 ? 1 : -1); return } if (!begin(dx < 0 ? 1 : -1, dn.top)) { dn = null; return } dn.on = true; dn.auto = auto; hush(); ac(); try { bk.setPointerCapture(dn.id) } catch (x) {} }
  const p = Math.min(1, Math.abs(dx) / (bk.clientWidth * .95)); dn.v = dx - (dn.lx || 0); dn.lx = dx; dn.p = p; if (tn && !tn.end) fold(tn.dir > 0 ? (dx < 0 ? p : 0) : 1 - (dx > 0 ? p : 0)) });
const drop = async e => { if (!dn || e.pointerId !== dn.id) return; const d = dn; dn = null; if (!d.on || !tn) return; const go = e.type === 'pointerup' && (d.p > .28 || d.v * -tn.dir > 5); await finish(go); if (go) turn(0, true); else if (d.auto) readOn() };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
bk.addEventListener('dragstart', e => e.preventDefault());
bk.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }, true);

bk.addEventListener('click', async e => { const t = e.target;
  if (t.closest('#toHome')) return home();
  if (t.closest('#prev')) { ac(); return turn(-1) } if (t.closest('#next')) { ac(); return turn(1) }
  if (t.closest('#rd')) { if ($('rd').classList.contains('on')) return halt(); ac(); return readOn() }
  const p = pages[cur], o = t.closest('[data-o]'), s = t.closest('[data-say]'), w = t.closest('.w');
  if (o) { picked = +o.dataset.o; node.querySelectorAll('[data-o]').forEach(b => { b.classList.toggle('on', b === o); b.setAttribute('aria-pressed', b === o) }); const r = node.querySelector('.rep'); r.className = 'rep'; r.innerHTML = `<div>${words(L.think.opts[picked].r, 'r' + picked)}</div>`; const a = auto; await say(['r' + picked]); auto = a; return bar() }
  if (t.closest('.show')) { const a = auto, my = cur; t.closest('.show').hidden = true; node.querySelector('.rep').hidden = false; if (await say(['a' + p.i]) && a && cur === my) { auto = true; wait = setTimeout(() => { if (auto && cur === my) turn(1) }, 900) } return bar() }
  if (s) { auto = false; return void say([s.dataset.say]) }
  if (t.closest('.big')) { const m = mine(L.id); if (!m.lamps.includes(today())) m.lamps.push(today()); keep(); return lamps(node, true) }
  if (t.closest('.undo')) { const m = mine(L.id); m.lamps = m.lamps.filter(x => x !== today()); keep(); return lamps(node) }
  if (w) { const g = w.closest('[data-c]'), k = g.dataset.c, i = [...g.querySelectorAll('.w')].indexOf(w), tm = T[L.id][k]; if (!tm) return; auto = false; hush(); bar(); w.classList.add('on'); const a = Math.max(0, tm[i + 2] - .03), z = (tm[i + 3] || tm[1]) - a; try { await clip(k, a, Math.max(.18, z)) } catch (x) {} w.classList.remove('on') } });
addEventListener('keydown', e => { if ($('read').hidden) return; if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'Escape') home() });
document.addEventListener('visibilitychange', () => { if (document.hidden && (busy || auto)) halt() });
addEventListener('resize', () => { if (tn) fold(tn.at) });

/* ---------- opening and closing ---------- */
async function open(id, at) { L = B.lessons.find(l => l.id === id); if (!L) return;
  pages = [{ k: 'title' }, ...(L.review ? L.recall.map((p, i) => ({ k: 'recall', i: i + 1, ...p })) : [...L.pages.map((p, i) => ({ k: 'story', i: i + 1, ...p })), { k: 'verse' }]), { k: 'think' }, { k: 'try' }]; cur = Math.min(at || 0, pages.length - 1);
  if (node) node.remove(); node = draw(cur); bk.insertBefore(node, $('fold')); $('home').hidden = true; $('read').hidden = false; document.body.style.overflow = 'hidden'; $('note').hidden = true; settle();
  grab(id).catch(() => {}) }
function home() { if (tn) return; halt(); $('read').hidden = true; $('home').hidden = false; document.body.style.overflow = ''; shelf(); scrollTo(0, 0) }
function shelf() { const nx = B.lessons.find(l => !mine(l.id).done) || B.lessons[0], m = mine(nx.id), mid = m.p > 0 && !m.done;
  $('start').innerHTML = `<i><svg width="24" height="24" viewBox="0 0 22 22" fill="#fff"><path d="M5 2.500c0-1.500 1.300-2 2.500-1.300l12 8c1 .8 1 1.900 0 2.600l-12 8c-1.200.7-2.500.2-2.500-1.300z"/></svg></i><span>${mid ? 'Carry on with' : 'Read'} lesson ${nx.n}<b>${esc(nx.title)}</b></span>`; $('start').onclick = () => { ac(); open(nx.id, mid ? m.p : 0) };
  $('open').innerHTML = B.lessons.map(l => { const s = mine(l.id); return `<button type="button" data-l="${l.id}">${ART.scene('t' + l.n)}<span><b>${esc(l.title)}</b>Week ${l.n}${s.lamps.length ? `, ${s.lamps.length} of 7 lamps lit` : s.done ? ', read' : ''}</span></button>` }).join('');
  $('open').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { ac(); open(b.dataset.l) } } }
const back = () => parent !== self ? parent.postMessage('gita-close', '*') : history.back();
Promise.all([fetch('lessons.json').then(r => r.json())]).then(async ([b]) => { B = b;
  await Promise.all(B.lessons.map(l => fetch(`audio/${l.id}.json`).then(r => r.json()).then(j => T[l.id] = j.clips).catch(() => T[l.id] = {})));
  $('hero').insertAdjacentHTML('afterbegin', ART.scene('cover').replace('xMidYMid', 'xMidYMax')); shelf();
  $('later').innerHTML = B.later.map(([n, t, c, r]) => `<li><b>${n}</b><span>${esc(t)}</span><small>${c ? 'Chapter ' + c : 'all together'}</small></li>`).join('');
  $('notes').innerHTML = B.lessons.map(l => `<p><b>${l.n}. ${esc(l.title)}${l.ref ? ` (${l.ref})` : ''}</b><br>${esc(l.note)}</p>`).join('');
  if (location.hash === '#app') { document.body.classList.add('app'); $('toApp').hidden = false; $('toApp').onclick = back }
  const h = window.claude && window.claude.hot; h && h.snapshot && h.snapshot(() => ({ l: $('read').hidden ? '' : L.id, p: cur }));
  const go = d => d && d.l && open(d.l, d.p); h && h.ready ? h.ready(go) : 0; document.body.dataset.ready = 1 })
  .catch(() => { $('start').textContent = 'The book could not open. Check the internet and open it again.' });
}
