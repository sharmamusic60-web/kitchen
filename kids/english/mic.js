// Recording and playing for My English. Made for iPad Safari first, where opening the microphone can upset the page's live sound engine:
// so nothing here uses that engine. Voices play through a plain audio player, and the recorder runs on its own.
const SND = (() => {
  const ua = navigator.userAgent, apple = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), wait = ms => new Promise(r => setTimeout(r, ms));
  const mode = t => { try { if (navigator.audioSession) navigator.audioSession.type = t } catch (e) {} }; // iPad: tells it whether we are recording or playing

  /* ---------- playing ---------- */
  function wav(d, sr) { const n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true); return new Blob([v.buffer], { type: 'audio/wav' }) }
  const url = (d, sr) => URL.createObjectURL(wav(d, sr)), main = new Audio(), tap = new Audio(); let open = false, last = '', none = '';
  const tone = (a, b) => { const sr = 22050, d = new Float32Array(sr * .37 | 0); [a, b].forEach((f, k) => { for (let i = 0; i < sr * .24; i++) { const t = i / sr, j = i + (k * .11 * sr | 0), x = t * f % 1; if (j < d.length) d[j] += (4 * Math.abs(x - .5) - 1) * .17 * Math.min(1, t / .02) * Math.exp(-Math.max(0, t - .02) * 17) } }); return url(d, sr) }; let yes = '', no = '';
  // the first tap opens both players; after that they may play whenever the lesson needs them
  function unlock() { if (open) return; open = true; none = url(new Float32Array(1200), 24000); yes = tone(523, 784); no = tone(330, 294); [main, tap].forEach(p => { p.preload = 'auto'; p.setAttribute('playsinline', ''); if (!p.src) { p.src = none; const q = p.play(); q && q.catch(e => { if (e.name === 'NotAllowedError') open = false }) } }) }
  const beep = ok => { if (!open) return; tap.src = ok ? yes : no; const q = tap.play(); q && q.catch(() => {}) };
  // cuts a piece out of a sound, sets its loudness and starts it
  function start(b, from, len, gain) { const sr = b.sampleRate, a = Math.max(0, from * sr | 0), d = b.getChannelData(0).slice(a, a + Math.max(1, len * sr | 0)), f = Math.min(d.length >> 1, sr * .006 | 0); if (gain && gain !== 1) for (let i = 0; i < d.length; i++) d[i] *= gain; for (let i = 0; i < f; i++) { d[i] *= i / f; d[d.length - 1 - i] *= i / f }
    main.onended = main.onerror = null; main.pause(); const old = last; main.src = last = url(d, sr); if (old) URL.revokeObjectURL(old); return Promise.race([main.play(), wait(5000).then(() => { throw Error('slow') })]) }
  const stop = () => { main.onended = main.onerror = null; main.pause() };
  // turns a sound file into numbers without the live sound engine
  async function decode(bytes, rate) { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; let e; for (const r of [rate, 44100]) try { const c = new C(1, 1, r); return await new Promise((y, n) => { const p = c.decodeAudioData(bytes.slice(0), y, n); p && p.catch && p.catch(n) }) } catch (x) { e = x } throw e || Error('decode') }

  /* ---------- is there a voice in it? ---------- */
  // rumble below the voice is taken out, then the loud moments are compared with the quiet ones: a voice rises and falls, a buzz or a hiss does not
  function clean(b) { const d = b.getChannelData(0), n = d.length, o = new Float32Array(n), k = 1 / (1 + 2 * Math.PI * 90 / b.sampleRate); let x1 = 0, y1 = 0, y2 = 0, z1 = 0; for (let i = 0; i < n; i++) { const y = k * (y1 + d[i] - x1); x1 = d[i]; const z = k * (y2 + y - z1); z1 = y; y1 = y; y2 = z; o[i] = z } return o }
  function judge(b) { const o = clean(b), sr = b.sampleRate, w = sr * .025 | 0, e = [], z = []; let pk = 0; for (let i = Math.min(o.length, sr * .12 | 0); i + w <= o.length; i += w) { let s = 0, c = 0; for (let j = i; j < i + w; j++) { s += o[j] * o[j]; if (o[j] > 0 !== o[j - 1] > 0) c++; const m = Math.abs(o[j]); if (m > pk) pk = m } e.push(Math.sqrt(s / w)); z.push(c) }
    const q = e.slice().sort((x, y) => x - y), at = p => q.length ? q[Math.min(q.length - 1, q.length * p | 0)] : 0, loud = at(.93), low = at(.15), r = { b, o, e, w, pk, loud, low, sec: b.duration }, zs = z.filter((_, i) => e[i] > loud * .3), za = zs.reduce((a, x) => a + x, 0) / (zs.length || 1), same = Math.sqrt(zs.reduce((a, x) => a + (x - za) ** 2, 0) / (zs.length || 1)) < 1 + za * .06; // a voice also changes its pitch and its sounds
    r.why = q.length < 12 ? 'short' : loud < .0022 ? 'silent' : loud < low * 2.3 || same ? 'steady' : ''; r.ok = !r.why; return r }
  // his voice, trimmed and made louder, but never so loud that the room's own hiss becomes a noise
  function voice(b) { const r = judge(b), lim = Math.max(r.loud * .14, r.low * 1.8), s0 = Math.min(b.length, b.sampleRate * .12 | 0); let a = r.e.findIndex(x => x > lim), z = r.e.length - 1; while (z > a && r.e[z] <= lim) z--; if (a < 0) { a = 0; z = r.e.length - 1 } const from = Math.max(0, (s0 + a * r.w) / b.sampleRate - .18), to = Math.min(b.duration, (s0 + (z + 1) * r.w) / b.sampleRate + .3);
    return { ok: r.ok, why: r.why, b: { sampleRate: b.sampleRate, getChannelData: () => r.o }, from, len: Math.max(.3, to - from), gain: Math.max(1, Math.min(6, .8 / Math.max(.02, r.pk), .02 / Math.max(.0005, r.low))) } }

  /* ---------- recording ---------- */
  const can = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.OfflineAudioContext || window.webkitOfflineAudioContext)); let echo = !apple; // iPad: its echo filter is what makes sound crackle, so it starts off
  const kind = () => (apple ? ['audio/mp4', 'audio/webm;codecs=opus'] : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']).find(t => { try { return MediaRecorder.isTypeSupported(t) } catch (e) { return false } });
  // gives {stop, drop}; done(result) comes once: {ok, why, blob, b, sec, note}
  async function record(done) { stop(); tap.pause(); mode('play-and-record'); if (apple) await wait(80); let st, err; const want = { echoCancellation: echo, noiseSuppression: !apple, autoGainControl: true };
    for (const c of [want, true]) { try { st = await navigator.mediaDevices.getUserMedia({ audio: c }); break } catch (e) { err = e; if (/NotAllowed|Security|NotFound/.test(e.name)) break; await wait(350) } }
    if (!st) { mode('playback'); throw err }
    const tr = st.getAudioTracks()[0]; for (let i = 0; i < 12 && tr.muted; i++) await wait(60); let mr, over = false, ended = false, hard = 0; const parts = [], t = kind(), t0 = Date.now(), shut = () => st.getTracks().forEach(x => x.stop());
    try { mr = new MediaRecorder(st, t ? { mimeType: t } : undefined) } catch (e) { mr = new MediaRecorder(st) }
    const fin = async () => { if (ended) return; ended = true; clearTimeout(hard); const set = tr.getSettings ? tr.getSettings() : {}, blob = new Blob(parts, { type: mr.mimeType || t || 'audio/mp4' }), sec = (Date.now() - t0) / 1000; shut(); if (apple) await wait(260); mode('playback'); if (over) return; let r = { ok: false, why: 'broken' }; try { r = judge(await decode(await blob.arrayBuffer(), 44100)) } catch (e) {}
      if (!r.ok) echo = !echo; // a different microphone setting for the next try
      done({ ok: r.ok, why: r.why, b: r.b, blob, sec, note: [(ua.match(/(?:iPhone OS|CPU OS|Version|Chrome)[ /]([\d_.]+)/) || ['', '?'])[1].replace(/_/g, '.'), apple ? 'iPad or iPhone' : 'other', (blob.type.match(/mp4|webm|ogg/) || ['?'])[0], (blob.size >> 10) + ' KB', (set.sampleRate || '?') + ' Hz', 'echo ' + (set.echoCancellation ? 'on' : 'off'), 'loud ' + (r.loud || 0).toFixed(4), 'quiet ' + (r.low || 0).toFixed(4), (r.sec || 0).toFixed(1) + ' s', r.why || 'voice'].join(', ') }) };
    mr.ondataavailable = e => e.data && e.data.size && parts.push(e.data); mr.onstop = () => setTimeout(fin, 0); mr.onerror = () => end(); tr.onended = () => end();
    function end() { if (ended || hard) return; hard = setTimeout(fin, 1800); try { mr.state !== 'inactive' && mr.stop() } catch (e) { fin() } }
    mr.start(); return { stop: () => setTimeout(end, 220), drop: () => { over = true; end() } } }
  return { unlock, beep, start, stop, main, decode, judge, voice, record, can, apple, wait };
})();
