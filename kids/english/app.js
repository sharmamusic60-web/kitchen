// My English: home, lesson screens, voice, recording, writing. Words are in week1.json, pictures in art.js, letters in letters.js, sound in audio/.
{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'kids-english', calm = matchMedia('(prefers-reduced-motion: reduce)');
let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) {}
save = Object.assign({ d: {}, w: {}, pages: 0, sec: 0, talk: {} }, save);
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) {} };
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-') };
const nice = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
let W, T = {}, D = null, at = 0, node = null, run = 0;

const IC = { mic: '<svg width="38" height="38" viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"><rect x="13" y="4" width="12" height="19" rx="6" fill="currentColor" stroke="none"/><path d="M7 18c0 16 24 16 24 0M19 30v5"/></svg>', stop: '<svg width="34" height="34" viewBox="0 0 34 34"><rect x="6" y="6" width="22" height="22" rx="5" fill="currentColor"/></svg>', ear: '<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11v8h5l8 6V5l-8 6z" fill="currentColor"/><path d="M21 11q4 4 0 8M24 7q8 8 0 16"/></svg>', next: '<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5l10 10-10 10"/></svg>', again: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="M23 14a9 9 0 1 1-3-6.700L23 10M23 4v6h-6"/></svg>', tick: '<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18l7 7L27 9"/></svg>', rub: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18L16 5l8 7-11 12H8zM10 11l8 8M12 24h12"/></svg>' };
const PLAY = '<svg width="26" height="26" viewBox="0 0 22 22" fill="currentColor"><path d="M5 2.500c0-1.500 1.300-2 2.500-1.300l12 8c1 .8 1 1.900 0 2.600l-12 8c-1.200.7-2.500.2-2.500-1.300z"/></svg>';

/* ---------- sound: one engine, opened by the first tap ---------- */
let AC = null, src = null, tok = 0, tick = 0; const bytes = {}, bufs = {};
function ac() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C() } if (AC && AC.state !== 'running') AC.resume().catch(() => {}); return AC }
const grab = p => bytes[p] || (bytes[p] = fetch('audio/' + p + '.mp3').then(r => { if (!r.ok) throw Error('http ' + r.status); return r.arrayBuffer() }).catch(e => { delete bytes[p]; throw e }));
const dec = b => new Promise((y, n) => ac().decodeAudioData(b.slice(0), y, n));
const buf = p => bufs[p] || (bufs[p] = grab(p).then(dec).catch(e => { delete bufs[p]; throw e }));
function hush() { tok++; clearInterval(tick); if (src) { src.onended = null; try { src.stop() } catch (e) {} src = null } if (node) { node.querySelectorAll('.w.on,.bx.lit').forEach(w => w.classList.remove('on', 'lit')); const h = node.querySelector('.hint i'); h && h.classList.remove('tk') } }
const pause = async ms => { const my = tok; await new Promise(r => setTimeout(r, ms)); return my === tok };
async function sound(b, from, len, gain, times, els, cls) { // plays part of one recording; true when it reaches the end
  const my = tok, c = ac(); if (!c) throw Error('no sound');
  for (let i = 0; i < 25 && c.state !== 'running'; i++) { await new Promise(r => setTimeout(r, 60)); if (my !== tok) return false }
  if (c.state !== 'running') throw Error('sound is off');
  return new Promise(yes => { const s = src = c.createBufferSource(), g = c.createGain(), t0 = c.currentTime; let on = -1, done = false; g.gain.value = gain || 1; s.buffer = b; s.connect(g).connect(c.destination);
    const fin = () => { if (done) return; done = true; clearInterval(tick); els && els.forEach(e => e.classList.remove(cls)); if (src === s) src = null; (window.__log = window.__log || []).push(len.toFixed(2)); yes(my === tok) };
    s.onended = fin; s.start(0, from, len);
    tick = setInterval(() => { if (my !== tok) return clearInterval(tick); const a = c.currentTime - t0; if (times && els) { let i = -1; while (i + 1 < times.length && times[i + 1] <= a) i++; if (i !== on && i >= 0) { els[on] && els[on].classList.remove(cls); els[i] && els[i].classList.add(cls); on = i } } if (a > len + 1.500) fin() }, 45) }) }
const say = async (part, id) => { const t = T[part][id], els = node ? [...node.querySelectorAll(`[data-c="${id}"] .w`)] : []; return sound(await buf(part), t[0], t[1], 1, t.slice(2), els, 'on') };
const guide = async id => { const h = node && node.querySelector('.hint i'); h && h.classList.add('tk'); const r = await say('common', id); h && h.classList.remove('tk'); return r };
const mine = async b => { const d = b.getChannelData(0), n = d.length, st = Math.max(1, n / 4000 | 0); let pk = 0; for (let i = 0; i < n; i += 4) pk = Math.max(pk, Math.abs(d[i])); const lim = Math.max(.012, pk * .08); let a = 0, z = n - 1; while (a < n && Math.abs(d[a]) < lim) a += st; while (z > a && Math.abs(d[z]) < lim) z -= st;
  const from = Math.max(0, a / b.sampleRate - .15), to = Math.min(b.duration, z / b.sampleRate + .3); return sound(b, from, Math.max(.3, to - from), Math.min(5, .8 / Math.max(.05, pk))) };
// runs a chain of sounds, and says so if the phone stops them
async function chain(...fs) { hush(); const my = tok; try { for (const f of fs) { if (await f() === false || my !== tok) return false } return true } catch (e) { if (my === tok) hint('The sound stopped. Tap the speaker to hear it again.'); return false } }
function beep(ok) { const c = AC; if (!c || c.state !== 'running') return; (ok ? [523, 784] : [330, 294]).forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * .11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .24); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .26) }) }

/* ---------- his voice: recorded and kept on this phone only ---------- */
let DB = null, REC = null, noMic = !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
const db = () => DB ? Promise.resolve(DB) : new Promise((y, n) => { setTimeout(() => n(Error('slow')), 1500); try { const r = indexedDB.open('kids-english', 1); r.onupgradeneeded = () => r.result.createObjectStore('clips'); r.onsuccess = () => y(DB = r.result); r.onerror = () => n(r.error) } catch (e) { n(e) } });
const tx = async (mode, f) => { const d = await db(); return new Promise((y, n) => { const t = d.transaction('clips', mode), q = f(t.objectStore('clips')); t.oncomplete = () => y(q && q.result); t.onerror = () => n(t.error) }) };
const put = (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => {}), get = k => tx('readonly', s => s.get(k)).catch(() => null), keys = () => tx('readonly', s => s.getAllKeys()).then(a => a.map(String)).catch(() => []);
async function recStart(btn, max, done) {
  hush(); ac(); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { noMic = true; return false }
  const mr = new MediaRecorder(st), parts = [], c = ac(), an = c.createAnalyser(), ms = c.createMediaStreamSource(st), d = new Float32Array(512), t0 = Date.now(); let pk = 0, raf = 0, over = false; an.fftSize = 512; ms.connect(an);
  const loop = () => { an.getFloatTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); pk = Math.max(pk, m); btn.style.setProperty('--lv', Math.min(1, m * 2.500).toFixed(2)); raf = requestAnimationFrame(loop) }; loop();
  mr.ondataavailable = e => e.data.size && parts.push(e.data);
  mr.onstop = async () => { cancelAnimationFrame(raf); ms.disconnect(); st.getTracks().forEach(t => t.stop()); REC = null; if (over) return; const blob = new Blob(parts, { type: mr.mimeType || 'audio/webm' }), sec = (Date.now() - t0) / 1000; let b = null; try { b = await dec(await blob.arrayBuffer()) } catch (e) {} done({ blob, b, sec, quiet: pk < .015 }) };
  mr.start(); REC = { stop: () => { clearTimeout(REC.t); mr.state !== 'inactive' && mr.stop() }, drop: () => { over = true; clearTimeout(REC && REC.t); mr.state !== 'inactive' && mr.stop() }, t: setTimeout(() => REC && REC.stop(), max * 1000) }; return true }

/* ---------- one lesson screen: a picture, Mithu's words, one big button ---------- */
const words = (t, c) => `<span data-c="${c}">${t.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`;
function frame(kind, pic, tx) {
  hush(); run++; const n = D.steps.length; $('sc').className = 'sc ' + kind;
  $('sc').innerHTML = `<div class="top"><button type="button" id="hm" aria-label="Home"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M4 12l9-8 9 8M6.500 11v11h13V11"/></svg></button><div class="dots" role="img" aria-label="Step ${Math.min(at + 1, n)} of ${n}">${D.steps.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('')}</div>${at < n ? '<button type="button" id="skip">Skip</button>' : ''}</div><div class="pic">${pic}</div><div class="bot"><div class="hint"><i>${ART.mithu()}</i><span role="status"></span></div><div class="tx">${tx || ''}</div><p class="nomic" hidden>The microphone is off here, so nothing is recorded. Say it out loud, then tap the button.</p><div class="ctl"><div class="a"></div><div class="g"></div><div class="b"></div></div></div>`;
  node = $('sc'); $('hm').onclick = home; const s = $('skip'); if (s) s.onclick = next; return node }
const hint = t => { const s = node && node.querySelector('.hint span'); if (s) s.textContent = t };
const tx1 = h => node.querySelector('.tx').innerHTML = h;
function ctl(go, a, b) { // go / a / b: {i: icon, t: words, f: what it does, off}
  const alt = o => o ? `<button type="button" class="alt"><i>${IC[o.i]}</i>${esc(o.t)}</button>` : '', q = s => node.querySelector('.ctl ' + s);
  q('.a').innerHTML = alt(a); q('.b').innerHTML = alt(b); q('.g').innerHTML = `<button type="button" class="go${go.i === 'mic' ? '' : ' txt'}" aria-label="${esc(go.t || go.l || '')}"${go.off ? ' disabled' : ''}>${go.i === 'mic' ? IC.mic : ''}${go.t && go.i !== 'mic' ? esc(go.t) : ''}${go.i && go.i !== 'mic' ? IC[go.i] : ''}</button>`;
  const g = q('.go'); g.onclick = () => { ac(); go.f(g) }; if (a) q('.a button').onclick = () => { ac(); a.f() }; if (b) q('.b button').onclick = () => { ac(); b.f() }; return g }
const live = f => { const my = run; return (...x) => { if (my === run) return f(...x) } };
// his turn to speak: tap, talk, tap. Without a microphone the same button just moves on.
function speak(o) { // {hint, max, done(rec), hear}
  hint(o.hint); node.querySelector('.nomic').hidden = !noMic; const done = live(o.done);
  const btn = ctl(noMic ? { t: 'I said it', i: 'tick', f: () => done(null) } : { i: 'mic', l: 'Record', f: async b => { if (REC) return REC.stop(); if (b.dataset.w) return; b.dataset.w = 1; const my = run;
    const ok = await recStart(b, o.max || 20, live(r => { save.sec += r.sec; keep(); if (r.quiet || !r.b) { speak(o); return chain(() => { hint('I could not hear you. Come closer, and try again.'); return guide('again') }) } done(r) })); delete b.dataset.w;
    if (my !== run) { REC && REC.drop(); return } if (!ok) return speak(o); b.classList.add('rec'); b.innerHTML = IC.stop; b.setAttribute('aria-label', 'Stop'); hint('I am listening. Tap when you finish.') } }, o.hear && { i: 'ear', t: 'Hear it', f: o.hear }); return btn }
const nextBtn = (t, a, b) => ctl({ t: t || 'Next', i: 'next', f: next }, a, b);
const praise = () => guide('good' + (at % 3));

const SCREEN = {
  learn(s) { frame('sp', ART.scene(s.s), words(s.t, s.c));
    const hear = () => { hint('Listen first.'); turn(); return chain(() => guide('listen'), () => say(D.id, s.c), () => pause(250), () => { hint('Now you say it.'); return guide('turn') }) };
    const turn = () => speak({ hint: 'Now you say it.', hear, done: r => { nextBtn('', { i: 'again', t: 'Say it again', f: () => { hush(); turn() } }, { i: 'ear', t: 'Hear both', f: () => both(r) }); both(r) } });
    const both = r => { hint(r ? 'Listen to you!' : 'Well done!'); return r ? chain(() => guide('back'), () => mine(r.b), () => pause(300), () => say(D.id, s.c)) : chain(praise, () => say(D.id, s.c)) }; hear() },
  chat(s) { frame('sp', ART.scene(s.s) + '<div class="chat" aria-live="polite"></div>', ''); const box = node.querySelector('.chat'), said = [];
    const add = (t, c, k) => { const p = document.createElement('p'); p.className = c; p.innerHTML = words(t, k); box.append(p); box.scrollTop = 1e6; return p };
    const go = live(async i => { const t = s.turns[i]; if (!t) { hint('We talked!'); return nextBtn('', { i: 'again', t: 'Talk again', f: () => SCREEN.chat(s) }, said.some(r => r) ? { i: 'ear', t: 'Hear us talk', f: () => chain(...s.turns.map((q, j) => () => q.g ? say(D.id, q.g) : said[j] ? mine(said[j].b) : say(D.id, q.c)), () => pause(200)) } : null) }
      if (t.g) { hint('Listen to me.'); ctl({ t: 'Listen', off: 1, f() {} }); add(t.t, 'm', t.g); if (await chain(() => say(D.id, t.g), () => pause(200))) go(i + 1); else ctl({ t: 'Go on', i: 'next', f: () => go(i + 1) }) }
      else { const p = add(t.t, 'y wait', t.c); speak({ hint: 'Your turn. Say it to me.', hear: () => chain(() => say(D.id, t.c)), done: r => { said[i] = r; p.classList.remove('wait'); go(i + 1) } }) } });
    hint('Now talk with me.'); ctl({ t: 'Listen', off: 1, f() {} }); const my = run; chain(() => guide('chat')).then(() => my === run && go(0)) },
  read(s) { frame('rd', ART.scene(s.s), words(s.t, s.c)); node.querySelector('.tx').classList.add('tap');
    node.querySelector('.tx').onclick = e => { const w = e.target.closest('.w'); if (!w || REC) return; const i = [...node.querySelectorAll('.tx .w')].indexOf(w), t = T[D.id][s.c], a = t[2 + i], z = (t[3 + i] || t[1]) - a; chain(async () => { w.classList.add('on'); const r = await sound(await buf(D.id), t[0] + a - .02, Math.max(.2, z)); w.classList.remove('on'); return r }) };
    const reader = () => { hint('Now listen to the reader.'); return chain(() => guide('reader'), () => say(D.id, s.c)) };
    const turn = () => speak({ hint: 'Read this page out loud. Tap a word if you need help.', done: r => { save.pages++; keep(); nextBtn('', { i: 'again', t: 'Read it again', f: () => { hush(); turn() } }, { i: 'ear', t: 'Hear the reader', f: reader }); hint(r ? 'Listen to you!' : 'Now listen to the reader.'); chain(...(r ? [() => guide('back'), () => mine(r.b), () => pause(300)] : []), () => { hint('Now listen to the reader.'); return guide('reader') }, () => say(D.id, s.c)) } });
    turn(); chain(() => guide('read')) },
  ask(s) { frame('sp', ART.scene(s.s), words(s.q, 'q') + `<small>${esc(s.f)}</small>`);
    const hear = () => { turn(); return chain(() => say(D.id, 'q'), () => pause(200), () => guide('whole')) };
    const turn = () => { tx1(words(s.q, 'q') + `<small>${esc(s.f)}</small>`); speak({ hint: 'Now answer in a whole sentence.', hear, done: r => { tx1(words(s.a, 'a')); hint('Did you say the whole sentence?'); ctl({ t: 'Yes', i: 'tick', f: () => { beep(1); next() } }, { i: 'again', t: 'Say it again', f: () => { hush(); turn() } }, { i: 'ear', t: 'Hear both', f: () => both(r) }); both(r) } }) };
    const both = r => chain(...(r ? [() => mine(r.b), () => pause(300)] : []), () => say(D.id, 'a')); hear() },
  tell(s) { frame('sp', ART.scene(s.s), `<ul class="asks">${s.hint.map(h => `<li>${esc(h)}</li>`).join('')}</ul>`); free(s, 'toy') },
  retell(s) { frame('sp', `<div class="three">${s.s.map((k, i) => `<div>${ART.scene(k, [96, 200, 128][i])}<b>${['First', 'Then', 'In the end'][i]}</b></div>`).join('')}</div>`, words(s.t, 'q_ram')); free(s, 'ram') },
  trace(s) { frame('wr', `<div class="pad"><div class="one"><svg viewBox="0 0 100 144"></svg></div></div>`, `<span>The letter <b>${s.l}</b>, as in <b>${s.w}</b></span>`); let n = 0; const svg = node.querySelector('.one svg');
    const hear = () => chain(() => guide('trace'), () => say('common', 'w_' + s.w));
    const again = () => trace(svg, s.l, live(() => { n++; beep(1); if (n < 2) { hint('Once more!'); ctl({ t: 'Next', i: 'next', off: 1, f: next }, { i: 'ear', t: 'Hear the word', f: () => chain(() => say('common', 'w_' + s.w)) }); setTimeout(live(again), 700) } else { hint('Well done!'); nextBtn('', { i: 'again', t: 'Do it again', f: () => { n = 1; again() } }, { i: 'ear', t: 'Hear the word', f: () => chain(() => say('common', 'w_' + s.w)) }); chain(praise, () => say('common', 'w_' + s.w)) } }));
    hint('Follow the dot with your finger.'); ctl({ t: 'Next', i: 'next', off: 1, f: next }, { i: 'ear', t: 'Hear it', f: hear }); again(); hear() },
  write(s) { const L = [...s.w], G = s.g; let tries = 0, faint = L.map(() => !!G);
    frame('wr', `<div class="wt"><div class="ic">${ART.icon(s.w)}</div><div class="bxs">${L.map(() => '<div class="bx"><svg viewBox="0 0 100 144"></svg></div>').join('')}</div></div>`, `<span>${G ? 'Follow the light letters.' : 'Which letters do you hear?'}</span>`);
    const bx = [...node.querySelectorAll('.bx')], pads = bx.map((b, i) => pad(b.firstChild, () => faint[i] ? L[i] : '', live(upd)));
    const hear = () => chain(() => say('common', 'w_' + s.w), () => pause(250), async () => { const t = T.common['z_' + s.w]; return sound(await buf('common'), t[0], t[1], 1, t.slice(2), bx, 'lit') }, () => pause(200), () => say('common', 'w_' + s.w));
    function upd() { const all = pads.every(p => p.ink.length); ctl({ t: 'Check', i: 'tick', off: !all, f: check }, { i: 'rub', t: 'Rub out', f: () => { pads.forEach((p, i) => bx[i].classList.contains('ok') || p.clear()); upd() } }, { i: 'ear', t: 'Hear the sounds', f: hear }) }
    function check() { const good = pads.map((p, i) => bx[i].classList.contains('ok') || LET.ok(p.ink, L[i])); tries++;
      if (tries === 1 && !G) { const w = save.w[s.w] = save.w[s.w] || { n: 0, ok: 0 }; w.n++; if (good.every(x => x)) w.ok++; keep() }
      bx.forEach((b, i) => b.classList.toggle('ok', good[i] || tries > 1)); if (good.every(x => x) || tries > 1) { pads.forEach(p => p.lock()); beep(1); hint(good.every(x => x) ? 'Yes, that is right!' : 'Good work!'); tx1(`<b>${s.w}</b>`); nextBtn('', null, { i: 'ear', t: 'Hear the word', f: hear }); return chain(() => guide(good.every(x => x) ? 'good2' : 'good0'), () => say('common', 'w_' + s.w)) }
      beep(0); good.forEach((g, i) => { if (!g) { faint[i] = true; pads[i].clear(); bx[i].classList.remove('shake'); void bx[i].offsetWidth; bx[i].classList.add('shake') } }); hint('Good try. Follow the light letter.'); upd(); chain(() => guide('tryagain')) }
    hint('Listen to the sounds. Then write one letter in each box.'); upd(); chain(() => guide('sounds'), () => pause(150), () => say('common', 'w_' + s.w), () => pause(250), async () => { const t = T.common['z_' + s.w]; return sound(await buf('common'), t[0], t[1], 1, t.slice(2), bx, 'lit') }, () => pause(300), () => guide(G ? 'write' : 'alone')) },
  build(s) { const w = s.t.split(' '); let k = 0, cards = w.map((x, i) => ({ x, i })); do cards = cards.map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(c => c[1]); while (cards.every((c, i) => c.i === i));
    frame('wr', `<div class="bld"><div class="ln" data-c="b"></div><div class="cds">${cards.map(c => `<button type="button">${esc(c.x)}</button>`).join('')}</div></div>`, '<span>Start with the capital letter. End with the full stop.</span>'); const ln = node.querySelector('.ln'), cds = node.querySelector('.cds');
    const hear = () => chain(() => say(D.id, 'b')); hint('Put the words in order.'); ctl({ t: 'Next', i: 'next', off: 1, f: next }, null, { i: 'ear', t: 'Hear it', f: hear }); chain(() => guide('build'), () => say(D.id, 'b'));
    cds.onclick = e => { const b = e.target.closest('button'); if (!b) return; ac(); if (b.textContent === w[k]) { k++; b.disabled = true; ln.insertAdjacentHTML('beforeend', `<span class="w pop">${esc(b.textContent)}</span>`); beep(1); if (k === w.length) done() } else { beep(0); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake') } };
    const done = () => { cds.innerHTML = ''; hint('You made a sentence!'); tx1('<span>Get your notebook and pencil.</span>'); ctl({ t: 'I am ready', i: 'next', f: paper }, null, { i: 'ear', t: 'Hear it', f: hear }); setTimeout(live(hear), 450) };
    const paper = () => { hint('Look at it. Can you remember it?'); tx1('<span>Look, cover, write, check.</span>'); ln.classList.remove('cov'); ctl({ t: 'Cover it', f: cover }, null, { i: 'ear', t: 'Hear it', f: hear }); chain(() => guide('paper')) };
    const cover = () => { hush(); ln.classList.add('cov'); hint('Now write it on paper.'); tx1('<span>Write it in your notebook.</span>'); ctl({ t: 'Show it', f: show }, null, { i: 'ear', t: 'Hear it', f: hear }) };
    const show = () => { ln.classList.remove('cov'); hint('Is yours the same?'); tx1('<span>Fix any word that is different.</span>'); ctl({ t: 'It matches', i: 'tick', f: () => { beep(1); next() } }, { i: 'again', t: 'Cover again', f: cover }, { i: 'ear', t: 'Hear it', f: hear }); hear() } }
};
function free(s, id) { const q = () => chain(() => say('common', 'q_' + id), () => id === 'ram' ? guide('retell') : true), hear = () => { hint(s.t); q() };
  const turn = () => speak({ hint: s.t, max: 90, hear, done: r => { if (r) put(id + '-' + Date.now(), r.blob); hint(r ? 'Listen to you!' : 'Well done!'); nextBtn('', { i: 'again', t: 'Tell it again', f: () => { hush(); turn() } }, r && { i: 'ear', t: 'Hear me', f: () => chain(() => mine(r.b)) }); chain(...(r ? [() => guide('back'), () => mine(r.b)] : [praise])) } }); turn(); hear() }

/* ---------- writing with a finger ---------- */
const lines = '<path d="M4 60H96" stroke="#b9aede" stroke-width="1.500" stroke-dasharray="4 5"/><path d="M4 100H96" stroke="#8f7fcb" stroke-width="2"/>';
const ghost = (l, c, w) => LET.P[l].map(d => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const spot = (svg, e) => { const r = svg.getBoundingClientRect(), k = Math.min(r.width / 100, r.height / 144); return [(e.clientX - r.left - (r.width - 100 * k) / 2) / k, (e.clientY - r.top - (r.height - 144 * k) / 2) / k] };
function trace(svg, l, done) { const S = LET.pts(l); let si = 0, i = 0, down = false, demo = 0; svg.innerHTML = lines + ghost(l, '#ddd5f2', 15) + ghost(l, '#5b3aa6', 15) + '<circle r="9" fill="#ffb627" stroke="#fff" stroke-width="3"/>';
  const ink = [...svg.querySelectorAll('path')].slice(-S.length), dot = svg.querySelector('circle');
  const draw = (a, b) => { ink.forEach((p, k) => { const L = S[k].len, f = k < a ? 1 : k > a ? 0 : b / (S[k].length - 1); p.style.strokeDasharray = `${L * f} ${L * 2}`; p.style.opacity = f ? 1 : 0 }); const s = S[Math.min(a, S.length - 1)], q = s[Math.min(b, s.length - 1)]; dot.setAttribute('cx', q[0]); dot.setAttribute('cy', q[1]) };
  draw(0, 0); if (!calm.matches) { let a = 0, b = 0; const my = run; const go = () => { if (!demo || my !== run) return; b += 1.300; if (b >= S[a].length) { a++; b = 0 } if (a >= S.length) { demo = 0; return setTimeout(() => my === run && !down && draw(si, i), 350) } draw(a, b | 0); requestAnimationFrame(go) }; demo = 1; setTimeout(go, 500) }
  const move = e => { if (!down) return; const p = spot(svg, e), s = S[si]; let best = -1; for (let j = i; j < Math.min(s.length, i + 13); j++) if (Math.hypot(p[0] - s[j][0], p[1] - s[j][1]) < 15) best = j; if (best > i) { i = best; draw(si, i) } if (i >= s.length - 3) { si++; i = 0; if (si >= S.length) { down = false; draw(si, 0); ink.forEach(q => { q.style.strokeDasharray = 'none' }); dot.remove(); svg.onpointerdown = svg.onpointermove = null; done() } else { draw(si, 0); down = si < S.length && Math.hypot(p[0] - S[si][0][0], p[1] - S[si][0][1]) < 6 } } };
  svg.onpointerdown = e => { e.preventDefault(); ac(); demo = 0; draw(si, i); const p = spot(svg, e), q = S[si][i]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 24) { down = true; try { svg.setPointerCapture(e.pointerId) } catch (x) {} move(e) } }; svg.onpointermove = move; svg.onpointerup = svg.onpointercancel = () => { down = false } }
function pad(svg, faint, change) { const me = { ink: [], clear() { me.ink = []; paint() }, lock() { svg.onpointerdown = null } }; let cur = null;
  const paint = () => { const f = faint(); svg.innerHTML = lines + (f ? ghost(f, '#cfc5ea', 11) : '') + me.ink.map(s => `<polyline points="${s.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="#3a2272" stroke-width="8.500" stroke-linecap="round" stroke-linejoin="round"/>`).join('') };
  svg.onpointerdown = e => { e.preventDefault(); ac(); const p = spot(svg, e); cur = [p, [p[0] + .1, p[1] + .1]]; me.ink.push(cur); try { svg.setPointerCapture(e.pointerId) } catch (x) {} paint(); if (me.ink.length === 1) change() };
  svg.onpointermove = e => { if (!cur) return; const p = spot(svg, e), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1) { cur.push(p); svg.lastChild.setAttribute('points', cur.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')) } }; svg.onpointerup = svg.onpointercancel = () => { cur = null }; paint(); return me }

/* ---------- moving through a day ---------- */
const rec = id => save.d[id] = save.d[id] || { s: 0 };
function show() { const r = rec(D.id); r.s = at; keep(); if (at >= D.steps.length) return finish(); SCREEN[D.steps[at].k](D.steps[at]) }
function next() { if (REC) REC.drop(); at++; show() }
function open(id, s) { D = W.days.find(d => d.id === id); at = s || 0; const r = rec(id); if (!s) { r.t0 = Date.now(); r.gap = 0 } $('home').hidden = true; $('les').hidden = false; document.body.style.overflow = 'hidden'; grab('common').catch(() => {}); if (T[id]) grab(id).catch(() => {}); show() }
function finish() { const r = rec(D.id); r.s = 0; if (!r.done) r.done = today(); if (r.t0 && Date.now() - r.t0 < 36e5) r.min = Math.max(1, Math.round((Date.now() - r.t0) / 6e4)); delete r.t0; keep();
  frame('sp', ART.tree(W.days.map(d => !!(save.d[d.id] && save.d[d.id].done))), `<span>You finished ${LONG[D.day]}!<small>Now show this to Mama or Papa.</small></span>`); hint('Your mango is ready.'); ctl({ t: 'Talk together', i: 'next', f: () => { home(); const c = $('talk'); pickT(D.id); c.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' }) } }); chain(() => guide('done')) }
function home() { if (REC) REC.drop(); hush(); run++; $('les').hidden = true; $('sc').innerHTML = ''; node = null; $('home').hidden = false; document.body.style.overflow = ''; scrollTo(0, 0); shelf() }

/* ---------- home and the grown-ups' part ---------- */
let tDay = ''; const LONG = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };
function shelf() { const dn = W.days.map(d => !!(save.d[d.id] && save.d[d.id].done)), i = dn.indexOf(false), cur = W.days[i < 0 ? 0 : i], mid = save.d[cur.id] && save.d[cur.id].s || 0;
  $('tree').innerHTML = ART.tree(dn) + '<h1>My English</h1>' + W.days.map((d, j) => `<button type="button" class="${d === cur ? 'now' : ''}" data-d="${d.id}" aria-label="${d.day}: ${esc(d.name)}${dn[j] ? ', done' : ''}" style="left:${ART.SPOT[j][0] / 3.9}%;top:${ART.SPOT[j][1] / 4.3 + 4}%"><b>${d.day}</b></button>`).join('');
  $('tree').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { ac(); open(b.dataset.d, save.d[b.dataset.d] && save.d[b.dataset.d].s) } };
  $('start').innerHTML = `<i>${PLAY}</i><span>${mid ? 'Carry on with' : i < 0 ? 'All six are ripe! Play again:' : 'Start'} ${LONG[cur.day]}<b>${esc(cur.name)}</b></span>`; $('start').onclick = () => { ac(); open(cur.id, mid) };
  pickT(tDay || (i > 0 ? W.days[i - 1].id : i < 0 ? 'd6' : 'd1')); stats() }
const RATE = ['One or two words', 'One whole sentence', 'Many sentences'];
function pickT(id) { tDay = id; const d = W.days.find(x => x.id === id), t = d.talk, r = save.talk[id];
  $('chips').innerHTML = W.days.map(x => `<button type="button" data-t="${x.id}" aria-pressed="${x.id === id}">${x.day}</button>`).join(''); $('chips').onclick = e => { const b = e.target.closest('[data-t]'); if (b) pickT(b.dataset.t) };
  $('talk').innerHTML = `<small>${esc(t.where)}. You ask:</small><p class="q">${esc(t.ask)}</p><dl><div><dt>${esc(t.one)}${t.lab ? '' : ' You say it back, longer:'}</dt><dd>${esc(t.back)}</dd></div><div><dt>Then keep it going:</dt><dd>${esc(t.then)}</dd></div></dl><div class="rate"><p>How did he answer today?</p><div>${RATE.map((x, i) => `<button type="button" data-r="${i}" aria-pressed="${r === i}">${x}</button>`).join('')}</div></div>`;
  $('talk').querySelector('.rate').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const v = +b.dataset.r; if (save.talk[id] === v) delete save.talk[id]; else save.talk[id] = v; keep(); pickT(id); stats() } }
let player = 0;
async function playKey(k, b, label) { ac(); hush(); const my = ++player; b.textContent = 'Playing'; try { const bl = await get(k); if (bl) await mine(await dec(await bl.arrayBuffer())) } catch (e) {} if (my === player || true) b.textContent = label }
async function stats() { const ws = Object.entries(save.w), n = ws.reduce((a, [, w]) => a + w.n, 0), ok = ws.reduce((a, [, w]) => a + w.ok, 0);
  $('nums').innerHTML = [[save.sec < 60 ? Math.round(save.sec) : Math.round(save.sec / 60), save.sec < 60 ? 'seconds he spoke' : 'minutes he spoke'], [save.pages, 'pages he read out loud'], [n ? `${ok}/${n}` : 0, 'words spelled right, first try']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
  $('wk').innerHTML = W.days.map(d => { const r = save.talk[d.id]; return `<div><i role="img" aria-label="${r == null ? 'not yet' : RATE[r]}">${[0, 1, 2].map(j => `<u class="${r >= j ? 'on' : ''}"></u>`).join('')}</i>${d.day}</div>` }).join('');
  $('wl').textContent = ws.length ? ws.map(([w, v]) => `${w} (${v.ok} of ${v.n})`).join(', ') : 'Nothing yet. Words he writes without help show here.';
  const ks = await keys(), toy = ks.filter(k => k.startsWith('toy-')).sort(), ram = ks.filter(k => k.startsWith('ram-')).sort(), P = [['First time', toy[0]], ['Newest', toy.length > 1 ? toy[toy.length - 1] : ''], ['The story in his words', ram[ram.length - 1]]];
  $('tn').innerHTML = P.map(([t, k], i) => `<button type="button" class="pill" ${k ? `data-k="${k}"` : 'disabled'}${i === 2 ? ' style="grid-column:1/-1"' : ''}>${t}${k ? ', ' + nice(+k.split('-')[1]) : ': not yet'}</button>`).join('');
  $('tn').onclick = e => { const b = e.target.closest('[data-k]'); if (b) playKey(b.dataset.k, b, b.dataset.l || (b.dataset.l = b.textContent)) };
  const del = $('del'); del.hidden = !toy.length && !ram.length; let arm = 0; del.textContent = 'Delete all recordings'; del.onclick = async () => { if (!arm) { arm = 1; del.textContent = 'Tap again to delete them all'; setTimeout(() => { arm = 0; del.textContent = 'Delete all recordings' }, 3500); return } await tx('readwrite', s => s.clear()).catch(() => {}); stats() } }

document.addEventListener('visibilitychange', () => { if (document.hidden) { if (REC) REC.stop(); else hush() } });
const back = () => parent !== self ? parent.postMessage('english-close', '*') : history.back();
Promise.all(['week1.json', 'audio/times.json'].map(u => fetch(u).then(r => r.json()))).then(([w, t]) => { W = w; T = t; shelf();
  if (location.hash === '#app') { document.body.classList.add('app'); $('toApp').hidden = false; $('toApp').onclick = back }
  const h = window.claude && window.claude.hot, start = d => { if (d && d.id) open(d.id, d.at) }; // allowing the microphone reloads the page: come back to the same screen
  if (h && h.snapshot) h.snapshot(() => $('les').hidden ? {} : { id: D.id, at }); if (h && h.ready) h.ready(start); else if (h) start(h.data) }).catch(() => { $('start').textContent = 'This could not load. Please open it again.' });
window.__app = { open, next, state: () => ({ id: D && D.id, at, n: D && D.steps.length, k: D && D.steps[at] && D.steps[at].k, tok, noMic, rec: !!REC, busy: !!src }), save: () => save };
}
