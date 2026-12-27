// People and small helpers from the family's own Gita book pictures.
const P = (() => {
  let uid = 0;
  const G = (a, b, x2 = 0, y2 = 1) => { const id = 'g' + (++uid); return [`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, `url(#${id})`]; };
  const sky = (a, b) => { const [d, u] = G(a, b); return d + `<path fill="${a}" d="M-60-500h510v442h-510z"/><path fill="${u}" d="M-60-60h510v560h-510z"/>`; };
  const at = (x, y, s, inner, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${inner}</g>`;
  const sun = (x, y, r, c = '#fff1b8', h = '#ffd86b') => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${h}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r * 1.32}" fill="${h}" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const cloud = (x, y, s, c = '#fff', o = 1) => at(x, y, s, `<path opacity="${o}" fill="${c}" d="M-50 14c-22 0-22-28 0-28 2-24 36-30 46-10 18-12 40 0 38 16 20 0 20 22 0 22z"/>`);
  const hills = (y, c, k = 0) => `<path fill="${c}" d="M-60 ${y + 14}C20 ${y - 30 + k} 90 ${y + 20} 170 ${y - 6 - k}S330 ${y - 26 + k} 450 ${y + 8}V520H-60z"/>`;
  const drop = (x, y, s = 1, c = '#d8f0ff') => at(x, y, s, `<path fill="${c}" d="M0-9c5 8 6 10 6 13a6 6 0 0 1-12 0c0-3 1-5 6-13z"/>`);
  const flower = (x, y, s, c, m = '#ffd23f') => at(x, y, s, [0, 72, 144, 216, 288].map(a => `<ellipse cy="-9" rx="6.5" ry="9" fill="${c}" transform="rotate(${a})"/>`).join('') + `<circle r="5.5" fill="${m}"/>`);
  const tree = (x, y, s, c = '#2f8f6b', d = '#1f7558') => at(x, y, s, `<path fill="#7a4a32" d="M-7 0c3-26 2-40 0-60h14c-2 20-3 34 1 60z"/><circle cy="-86" r="40" fill="${d}"/><circle cx="-24" cy="-70" r="26" fill="${c}"/><circle cx="22" cy="-74" r="28" fill="${c}"/><circle cx="-2" cy="-104" r="30" fill="${c}"/>`);
  const lotus = (x, y, s, c = '#ff9db0', d = '#f26d8d') => at(x, y, s, `<path fill="${d}" d="M-46-8C-34-34-16-30 0-6 16-30 34-34 46-8 30 12-30 12-46-8z"/><path fill="${c}" d="M-28-4C-26-34-10-40 0-54 10-40 26-34 28-4 14 10-14 10-28-4z"/><path fill="#ffd3dc" d="M-11 0C-14-24-4-32 0-42 4-32 14-24 11 0 6 6-6 6-11 0z"/>`);

  /* ---------- people ---------- */
  const EYES = {
    happy: '<circle cx="-10" cy="-137" r="3.3"/><circle cx="10" cy="-137" r="3.3"/><path d="M-15-147q5-4 10-1M5-148q5-3 10 1"/><path d="M-9-125q9 10 18 0"/>',
    grin: '<path d="M-15-136q5-6 10 0M5-136q5-6 10 0"/><path d="M-15-148q5-4 10-1M5-149q5-3 10 1"/><path fill="#7c1f2c" d="M-11-127h22q-3 13-11 13t-11-13z"/><path stroke="none" fill="#fff" d="M-9-126h18l-1 4h-16z"/>',
    calm: '<path d="M-15-138q5 5 10 0M5-138q5 5 10 0"/><path d="M-15-148q5-4 10-2M5-150q5-2 10 2"/><path d="M-8-125q8 7 16 0"/>',
    sad: '<path d="M-15-136q5 5 10 1M5-135q5 4 10-1"/><path d="M-15-145q5-1 10-6M5-151q5 5 10 6"/><path d="M-7-121q7-7 14 0"/>',
    worry: '<circle cx="-10" cy="-136" r="3.3"/><circle cx="10" cy="-136" r="3.3"/><path d="M-15-145q5-1 9-5M6-150q4 4 9 5"/><path d="M-8-122q4-5 8-1t8-1"/>',
    cross: '<circle cx="-10" cy="-135" r="3.1"/><circle cx="10" cy="-135" r="3.1"/><path stroke-width="3" d="M-16-147l11 5M16-147l-11 5"/><path d="M-8-121q8-7 16 0"/>',
    look: '<circle cx="-8" cy="-134" r="3.3"/><circle cx="12" cy="-134" r="3.3"/><path d="M-14-146q5-4 10-1M7-147q5-3 10 1"/><path d="M-4-123q6 4 11-1"/>'
  };
  const HAIR = {
    boy: ['', c => `<path fill="${c}" d="M-28-136c-3-26 14-36 30-34 18 0 30 14 26 34-3-9-7-13-12-14-9 5-23 4-32-2-4 4-9 8-12 16z"/><path fill="${c}" d="M-4-168c3-9 11-10 15-6-5 0-6 3-6 8z"/>`],
    papa: ['', c => `<path fill="${c}" d="M-28-138c-2-24 13-33 29-33 17 0 29 11 27 33-3-10-7-14-14-17-11 4-25 3-33 1-4 4-7 8-9 16z"/><path fill="${c}" d="M-26-131c2 26 14 31 26 31s24-5 26-31c-5 11-13 13-17 12-5-4-13-4-18 0-4 1-12-1-17-12z"/>`],
    plaits: [c => `<path stroke="${c}" stroke-width="13" stroke-linecap="round" fill="none" d="M-24-128c-12 18-8 30-10 44M24-128c12 18 8 30 10 44"/><circle cx="-34" cy="-84" r="5" fill="#ffd23f"/><circle cx="34" cy="-84" r="5" fill="#ffd23f"/>`, c => `<path fill="${c}" d="M-28-132c-4-28 12-38 28-38s32 10 28 38c-6-16-16-20-28-24-12 4-22 8-28 24z"/>`],
    long: [c => `<path fill="${c}" d="M-29-142c-8 24-9 40-4 50h66c5-10 4-26-4-50z"/>`, c => `<path fill="${c}" d="M-28-134c-4-26 12-36 28-36s32 10 28 36c-5-13-14-18-28-18s-23 5-28 18z"/>`],
    bun: [c => `<circle cx="0" cy="-174" r="13" fill="${c}"/>`, c => `<path fill="${c}" d="M-28-132c-4-28 12-38 28-38s32 10 28 38c-6-16-16-20-28-26-12 6-22 10-28 26z"/>`],
    mini: [c => `<circle cx="-29" cy="-160" r="10" fill="${c}"/><circle cx="29" cy="-160" r="10" fill="${c}"/>`, c => `<path fill="${c}" d="M-28-134c-3-26 12-36 28-36s31 10 28 36c-8-16-18-16-28-16s-20 0-28 16z"/><circle cx="-24" cy="-156" r="4" fill="#ffd23f"/><circle cx="24" cy="-156" r="4" fill="#ffd23f"/>`],
    cap: ['', c => `<path fill="${c}" d="M-27-134c-1-6-1-10 0-14h54c1 4 1 8 0 14l-4-8h-46z"/><path fill="#fff" d="M-29-146c0-20 14-27 29-27s29 7 29 27z"/><path fill="#e63946" d="M-6-149h44q6 0 4 5h-48z"/>`]
  };
  const crown = '<path fill="#f7b32b" d="M-27-150c-2-8 0-12 2-16l10 7 5-17 10 8 10-8 5 17 10-7c2 4 4 8 2 16-16-7-38-7-54 0z"/><path fill="none" stroke="#c97a12" stroke-width="2" d="M-26-152c16-7 36-7 52 0"/><circle cy="-162" r="4" fill="#d62839"/><circle cx="-16" cy="-158" r="2.5" fill="#1b998b"/><circle cx="16" cy="-158" r="2.5" fill="#1b998b"/>';
  const feather = '<g transform="translate(13 -168) rotate(24)"><path stroke="#2c7a5a" stroke-width="2.5" fill="none" d="M0 4V-20"/><path fill="#1f9d7a" d="M0 0c-17-13-15-36 0-46 15 10 17 33 0 46z"/><path fill="#7ed39b" d="M0-7c-10-9-9-23 0-31 9 8 10 22 0 31z"/><circle cy="-22" r="7.5" fill="#f2b632"/><circle cy="-21.5" r="5" fill="#1a4fa3"/></g>';
  function person(o) {
    const { x = 195, y = 400, s = 1, f = 1, sk = '#c98a5b', sh = '#b27548', hair = 'boy', hc = '#2b1a1d', top = '#f47b20', bot = '#2b5fa5', m = 'happy', L = [-36, -80, -32, -56], R = [36, -80, 32, -56], legs = 'stand', old = 0, sleeve = 24, hold = '', back = '', on = '', tilt = 0, shoe = '#fff', glasses = 0 } = o;
    const dy = { stand: 0, walk: 0, jump: 0, cross: 40, kneel: 26, skirt: 0, bench: 14, none: 0 }[legs];
    const arm = (a, sx) => `<path d="M${sx}-97Q${a[0]} ${a[1]} ${a[2]} ${a[3]}" fill="none" stroke="${sk}" stroke-width="12" stroke-linecap="round"/>` +
      (old ? `<path d="M${sx}-97Q${a[0]} ${a[1]} ${a[2]} ${a[3]}" fill="none" stroke="#f7b32b" stroke-width="13.5" stroke-dasharray="0 15 5 400"/>` : `<path d="M${sx}-97Q${a[0]} ${a[1]} ${a[2]} ${a[3]}" fill="none" stroke="${top}" stroke-width="16" stroke-linecap="butt" stroke-dasharray="${sleeve} 400"/><circle cx="${sx}" cy="-96" r="8" fill="${top}"/>`) + `<circle cx="${a[2]}" cy="${a[3]}" r="7" fill="${sk}"/>`;
    const leg = {
      stand: old ? `<path fill="${bot}" d="M-20-60h40c8 20 9 38 7 52h-24l-3-26-3 26h-24c-2-14-1-32 7-52z"/><path stroke="#0002" stroke-width="2.5" fill="none" d="M-8-54c-3 16-5 30-5 44M8-54c3 16 5 30 5 44"/><ellipse cx="-14" cy="-4" rx="11" ry="5" fill="${sk}"/><ellipse cx="14" cy="-4" rx="11" ry="5" fill="${sk}"/>`
        : `<path stroke="${sk}" stroke-width="12" stroke-linecap="round" d="M-10-34V-8M10-34V-8"/><path fill="${bot}" d="M-20-60h40l1 32h-18l-3-12-3 12h-18z"/><path fill="${shoe}" d="M-23 0c0-9 6-11 18-11v11zM23 0c0-9-6-11-18-11v11z"/>`,
      walk: `<path fill="none" stroke="${sk}" stroke-width="12" stroke-linecap="round" d="M-9-38L-22-10M9-38L24-14"/><path fill="${bot}" d="M-20-60h40l8 30-18 5-10-18-9 17-17-6z"/><path fill="${shoe}" d="M-34-2c2-9 8-11 18-8l-2 11zM16-6c4-8 12-9 20-4l-5 9z"/>`,
      jump: `<path fill="none" stroke="${sk}" stroke-width="12" stroke-linecap="round" d="M-9-38Q-34-34-26-14M9-38Q34-34 27-16"/><path fill="${bot}" d="M-20-60h40l10 24-18 8-12-12-12 12-18-8z"/><path fill="#ffcf33" d="M-38-10c2-12 6-18 20-17l3 14c-6 9-16 9-23 3zM38-12c-2-12-6-18-20-17l-3 14c6 9 16 9 23 3z"/>`,
      cross: old ? `<path fill="${bot}" d="M-19-58h38c22 6 38 24 36 38-2 10-24 12-55 12s-53-2-55-12c-2-14 14-32 36-38z" transform="translate(0 4)"/><path stroke="#0002" stroke-width="2.5" fill="none" d="M-44-16c18-14 34-14 46-2M44-16c-18-14-34-14-46-2"/><ellipse cx="-13" cy="-6" rx="13" ry="5" fill="${sk}"/><ellipse cx="15" cy="-6" rx="13" ry="5" fill="${sk}"/>`
        : `<path fill="none" stroke="${sk}" stroke-width="13" stroke-linecap="round" d="M-38-14Q-20-2 8-6M38-14Q20-2-6-6"/><path fill="${bot}" d="M-19-22h38c16 0 24 6 22 14-10 4-20 0-41-4-21 4-31 8-41 4-2-8 6-14 22-14z"/>`,
      kneel: `<path fill="${bot}" d="M-19-36h38c14 6 20 16 20 30-14 6-26 5-39 0-13 5-25 6-39 0 0-14 6-24 20-30z"/><path stroke="#0002" stroke-width="2.5" fill="none" d="M0-28V-6M-24-12c6-9 14-11 22-11M24-12c-6-9-14-11-22-11"/>`,
      bench: `<path fill="none" stroke="${sk}" stroke-width="12" stroke-linecap="round" d="M-13-30V-4M13-30V-4"/><path fill="${bot}" d="M-20-48h40c4 6 5 14 4 24h-19l-5-6-5 6h-19c-1-10 0-18 4-24z"/><path fill="${shoe}" d="M-25 4c0-9 6-11 19-11v11zM25 4c0-9-6-11-19-11v11z"/>`,
      skirt: `<path fill="${bot}" d="M-20-58h40c8 16 14 34 16 50-20 8-52 8-72 0 2-16 8-34 16-50z"/><path fill="none" stroke="#ffd23f" stroke-width="4" d="M-35-13c20 7 50 7 70 0"/><path fill="${shoe}" d="M-20 0c0-6 4-8 14-8v8zM20 0c0-6-4-8-14-8v8z"/>`,
      none: ''
    }[legs];
    const [hb, hf] = HAIR[hair];
    const torso = old
      ? `<path fill="${sk}" d="M-21-103q21-8 42 0l-4 50h-34z"/><path fill="${sh}" opacity=".5" d="M8-104q8 0 13 1l-4 50h-9z"/><path fill="${top}" d="M-22-103l13-4c8 18 20 34 27 42l-2 13c-16-9-31-29-38-51z"/><path fill="none" stroke="#f7b32b" stroke-width="4" d="M-13-105q13 17 26 0"/><circle cy="-94" r="4.5" fill="#d62839"/>`
      : `<path fill="${top}" d="M-23-101q23-9 46 0l-3 47h-40z"/><path fill="#000" opacity=".09" d="M9-105q8 0 14 4l-3 47h-13z"/><path fill="${sk}" d="M-9-106q9 9 18 0z"/>`;
    const head = `<g transform="rotate(${tilt} 0 -112)">${hb ? hb(hc) : ''}<path fill="${sh}" d="M-7-116h14v14q-7 6-14 0z"/><circle cx="-27" cy="-134" r="6" fill="${sk}"/><circle cx="27" cy="-134" r="6" fill="${sk}"/><path fill="${sk}" d="M0-166c19 0 27 14 27 31 0 18-12 29-27 29s-27-11-27-29c0-17 8-31 27-31z"/><circle cx="-16" cy="-127" r="5.5" fill="#ff6b6b" opacity=".28"/><circle cx="16" cy="-127" r="5.5" fill="#ff6b6b" opacity=".28"/><g fill="#231634" stroke="none"><g fill="#231634">${EYES[m].replace(/<path (?!fill|stroke="none")/g, '<path fill="none" stroke="#231634" stroke-width="2.4" stroke-linecap="round" ')}</g></g><path fill="none" stroke="${sh}" stroke-width="2.4" stroke-linecap="round" d="M-2-131q3 2 5-1"/>${hf(hc)}${glasses ? '<g fill="none" stroke="#3a2a4a" stroke-width="2.4"><circle cx="-10" cy="-137" r="8.5"/><circle cx="10" cy="-137" r="8.5"/><path d="M-1.500-138h3"/></g>' : ''}${on}</g>`;
    return at(x, y, s, `${back}${leg}<g transform="translate(0 ${dy})">${torso}${old ? `<path fill="#f7b32b" d="M-19-60h38v7h-38z"/>` : ''}${head}${arm(L, -19)}${arm(R, 19)}${hold}</g>`, f);
  }
  const arjuna = o => person({ old: 1, sk: '#c88a58', sh: '#ad7142', hair: 'long', top: '#d62839', bot: '#fff4df', on: crown, ...o });
  const krishna = o => person({ old: 1, sk: '#5b93d6', sh: '#4179bd', hair: 'long', hc: '#1d1b3a', top: '#1f9d7a', bot: '#ffc233', m: 'calm', ...o, on: crown + feather + '<path stroke="#ffd23f" stroke-width="3" stroke-linecap="round" fill="none" d="M-3-151v7q3 3 6 0v-7"/>' + (o.on || '') });
  const veer = o => person({ sk: '#d79a68', sh: '#bd7f4e', top: '#f47b20', bot: '#2b5fa5', ...o });
  const papa = o => person({ sk: '#c58a5c', sh: '#a9713f', hair: 'papa', top: '#1b7f8c', bot: '#5a4a78', sleeve: 60, glasses: 1, ...o });
  const mira = o => person({ sk: '#b97a4c', sh: '#9c6236', hair: 'plaits', top: '#8e4fc6', bot: '#ffcf33', ...o });
  const coach = o => person({ sk: '#a86c42', sh: '#8d5630', hair: 'cap', top: '#1b7f8c', bot: '#23345c', ...o, on: '' });
  const gardener = o => person({ sk: '#b97a4c', sh: '#9c6236', hair: 'bun', top: '#d9367a', bot: '#1f9d7a', ...o });

  return { G, sky, at, sun, cloud, hills, drop, flower, tree, person, krishna, papa, mira, crown, feather };
})();
