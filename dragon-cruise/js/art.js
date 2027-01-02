// All the pictures. Everything is drawn by code as real pixel art: shapes are painted small, then every pixel is snapped to a flat color and outlined.
const Art = (() => {
  const INK = '#1a1030', cache = {}, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
  const dark = (c, k = .35) => mix(c, '#140a28', k), light = (c, k = .35) => mix(c, '#ffffff', k);
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function pix(key, w, h, draw, outline = INK) {
    if (cache[key]) return cache[key];
    const c = canvas(w, h), g = c.getContext('2d', {willReadFrequently:true}), used = {};
    const fill = (col, f) => { used[col] = rgb(col); g.fillStyle = col; g.beginPath(); f(); g.fill(); };
    const p = {
      rect:(col, x, y, a, b) => { used[col] = rgb(col); g.fillStyle = col; g.fillRect(x, y, a, b); },
      dot:(col, ...xy) => { for (let i = 0; i < xy.length; i += 2) p.rect(col, xy[i], xy[i + 1], 1, 1); },
      ell:(col, x, y, a, b) => fill(col, () => g.ellipse(x, y, a, b, 0, 0, 7)),
      poly:(col, ...xy) => fill(col, () => { for (let i = 0; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]); }),
      line:(col, lw, ...xy) => { used[col] = rgb(col); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]); g.stroke(); },
      curve:(col, lw, x, y, a, b, c2, d, e, f) => { used[col] = rgb(col); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(a, b, c2, d, e, f); g.stroke(); },
      arc:(col, lw, x, y, r) => { used[col] = rgb(col); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); },
      mirror:f => { f(); g.save(); g.translate(w, 0); g.scale(-1, 1); f(); g.restore(); },
      put:(img, x, y) => { g.drawImage(img, x, y); }, g,
    };
    draw(p);
    const d = g.getImageData(0, 0, w, h), a = d.data, pal = Object.values(used), solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) { const o = i * 4; if (a[o + 3] < 128) { a[o + 3] = 0; continue; } solid[i] = 1; a[o + 3] = 255; if (!p.raw) { let best = 1e9, q = pal[0]; for (const c of pal) { const e = (c[0] - a[o]) ** 2 + (c[1] - a[o + 1]) ** 2 + (c[2] - a[o + 2]) ** 2; if (e < best) { best = e; q = c; } } [a[o], a[o + 1], a[o + 2]] = q; } }
    if (outline) { const k = rgb(outline); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!solid[i] && ((x && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y && solid[i - w]) || (y < h - 1 && solid[i + w]))) { a.set([...k, 255], i * 4); } } }
    g.putImageData(d, 0, 0);
    return cache[key] = c;
  }

  // ---- heroes: 20 wide, 26 high, feet at the bottom. dir: down, up, side (facing right). f: walking step 0 or 1 ----
  const SKIN = ['#ffdcc0', '#f2bd94', '#d99a6c', '#b0713f', '#7d4a28', '#54301c'], HAIR = ['#3a2218', '#7a4320', '#b5602a', '#f2c04a', '#1c1830', '#d8402f', '#ff6fb5', '#8a4fe0', '#3aa8f0', '#f4f0ff'],
    DRESS = ['#ff4f9a', '#a04dff', '#2f8dff', '#16b89a', '#ff8a1f', '#e0314a', '#ffd23f', '#f2f0ff'], STYLES = ['long', 'buns', 'bob', 'pony', 'curls'];
  function hero(h, dir = 'down', f = 0) {
    const L = h.look || {}, key = ['hero', h.kind, h.kind === 'princess' ? [L.skin, L.hair, L.dress, L.style] : '', h.hat || '', dir, f].join();
    return pix(key, 20, 28, p => { const o = dir === 'side' ? 1 : 0, up = dir === 'up'; (BODY[h.kind] || BODY.princess)(p, {L, dir, f, o, up, side:dir === 'side'}); if (h.hat) hat(p, h.hat, 10, TOP[h.kind] || 8); });
  }
  const TOP = {princess:8, chippy:9, waffle:9, banana:5, pickle:6, llama:5, burger:9, toaster:11, sock:6};
  const legs = (p, c, f, y = 23, a = 7, b = 11, w = 2) => { p.rect(c, a, y + (f ? 0 : 1), w, f ? 2 : 2); p.rect(c, b, y + (f ? 1 : 0), w, 2); };
  const eyes = (p, {o, up, side}, y, gap = 2, c = INK) => { if (up) return; if (side) { p.rect(c, 12, y, 1, 2); return; } p.rect(c, 10 - gap, y, 1, 2); p.rect(c, 9 + gap, y, 1, 2); };
  const BODY = {
    princess(p, s) {
      const sk = SKIN[s.L.skin || 0], hr = HAIR[s.L.hair || 0], dr = DRESS[s.L.dress || 0], st = STYLES[s.L.style || 0], b = dark(hr, .25), {o, up, f} = s;
      if (st === 'long') p.poly(hr, 5, 9, 15, 9, 16, 19, 4, 19); if (st === 'curls') { for (const [x, y] of [[4, 11], [16, 11], [4, 15], [16, 15]]) p.ell(hr, x, y, 2.5, 2.5); }
      if (st === 'pony') { if (s.side) p.curve(hr, 3, 5, 9, 1, 10, 2, 15, 3, 18); else p.curve(hr, 3, 15, 8, 19, 10, 18, 15, 17, 18); }
      legs(p, dark(dr, .5), f, 24, 7, 11); p.poly(dr, 8, 15, 12, 15, 16, 24.5, 4, 24.5); p.rect(light(dr), 4 + f, 23, 12, 1); p.rect(dark(dr, .2), 8, 18, 4, 1); p.rect(light(dr, .6), 9 + o, 20, 2, 2);
      p.line(sk, 2, 7, 16.5, 5, 19 + f); p.line(sk, 2, 13, 16.5, 15, 20 - f);
      p.ell(sk, 10, 11, 4.6, 4.6);
      if (up) p.ell(hr, 10, 10.5, 5.2, 5.2); else { p.poly(hr, 4.5, 12, 4.5, 7, 7, 5, 13, 5, 15.5, 7, 15.5, 12, 14, 9, 6 + o * 2, 9); p.rect('#ff8fa0', 7 + o * 5, 13, 1, 1); if (!s.side) p.rect('#ff8fa0', 12, 13, 1, 1); p.rect('#c03050', 9 + o * 2, 14, 2, 1); }
      if (st === 'buns') { p.ell(hr, 4.5, 6, 2.6, 2.6); p.ell(hr, 15.5, 6, 2.6, 2.6); } if (st === 'bob') { p.rect(hr, 4, 9, 2, 6); if (!s.side) p.rect(hr, 14, 9, 2, 6); }
      if (up && st === 'long') p.rect(b, 8, 14, 1, 5);
      eyes(p, s, 11); p.poly('#ffd23f', 7, 6, 7, 2.5, 8.7, 4.500, 10, 1.5, 11.3, 4.5, 13, 2.5, 13, 6); p.rect('#ff4f7a', 10, 4, 1, 1);
    },
    chippy(p, s) { const c = '#b8713a', d = '#5e3418', w = '#ffe9c9', {o, up, f} = s;
      p.curve(c, 5, 15, 22, 21, 20, 18, 14, 16, 10); p.curve(d, 1, 15, 22, 20, 20, 17, 14, 16, 11);
      legs(p, d, f, 24, 6, 12); p.poly('#3c5bd8', 5, 15, 15, 15, 17, 24, 3, 24); p.ell(c, 10, 19.5, 4.5, 5); if (!up) p.ell(w, 10 + o, 20, 2.8, 4); p.rect('#ffd23f', 9, 15, 2, 2);
      p.ell(c, 5.500, 6.5, 2, 2); p.ell(c, 14.5, 6.5, 2, 2); p.ell(c, 10, 11, 5.5, 5); p.rect(d, 9, 6, 2, up ? 9 : 3); p.rect(d, 6, 7, 1, 3); p.rect(d, 13, 7, 1, 3);
      if (!up) { p.ell(w, 6.5 + o * 3, 13.5, 2.6, 2.4); p.ell(w, 13.5, 13.5, 2.6, 2.4); p.rect(INK, 9 + o * 2, 12, 2, 1); p.rect('#ffffff', 9 + o * 2, 14, 2, 2); } eyes(p, s, 10, 3);
      p.poly('#ffd23f', 7, 6, 7, 3, 8.7, 4.7, 10, 2, 11.3, 4.700, 13, 3, 13, 6); },
    waffle(p, s) { const c = '#e8a53c', d = '#a8661a', {o, up, f} = s; legs(p, '#8a93a8', f, 24, 6, 12); p.line('#8a93a8', 2, 4, 17, 2, 20 + f); p.line('#8a93a8', 2, 16, 17, 18, 20 - f);
      p.rect(c, 3, 8, 14, 16); for (const y of [11, 15, 19]) for (const x of [5, 9, 13]) p.rect(d, x, y, 2, 2); p.rect('#fff1a8', 6, 8, 5, 3); p.rect('#8b3f12', 3, 21, 14, 1); if (!up) { p.rect('#fff6e0', 5 + o, 12, 10, 4); eyes(p, s, 13, 3); p.rect('#8b1f2e', 8 + o, 17, 4, 1); } p.poly('#c8d0e0', 4, 9, 4, 6, 10, 3, 16, 6, 16, 9); p.curve('#e0314a', 2, 10, 3, 12, 0, 15, 1, 16, 4); },
    banana(p, s) { const c = '#ffd92e', d = '#c99a10', {o, up, f} = s; legs(p, '#5a3a10', f, 24, 7, 11); p.line(d, 1.5, 6, 16, 3, 18 + f); p.line(d, 1.5, 14, 16, 17, 18 - f); p.curve(c, 8, 10, 7, 13, 11, 13, 17, 9, 21); p.curve(d, 1, 13, 7, 16, 11, 15, 17, 12, 22); p.rect('#5a3a10', 8, 1, 3, 3);
      if (!up) { p.rect(INK, 6 + o * 2, 9, 9, 3); p.rect('#62d0ff', 7 + o * 2, 9, 1, 1); p.rect('#62d0ff', 12 + o, 9, 1, 1); p.rect('#8a3a10', 9 + o, 15, 4, 1); p.rect('#8a3a10', 12 + o, 14, 1, 1); } },
    pickle(p, s) { const c = '#5aa832', d = '#2f6b1c', {o, up, f} = s; legs(p, d, f, 24, 7, 11); p.line(c, 2, 5, 15, 3, 18 + f); p.line(c, 2, 15, 15, 17, 18 - f); p.ell(c, 10, 14, 5.5, 10); p.dot(d, 6, 8, 13, 7, 7, 20, 13, 19, 10, 22, 5, 14, 14, 15); p.dot('#b8ec7a', 7, 6, 8, 5, 6, 11); if (!up) { eyes(p, s, 10, 2); p.poly('#3a2218', 6 + o, 15, 10 + o, 13, 14 + o, 15, 15 + o, 17, 10 + o, 15, 5 + o, 17); } p.rect('#e0314a', 5, 20, 10, 2); },
    llama(p, s) { const c = '#fff4e4', d = '#e0c8a8', {o, up, f} = s; for (const x of [5, 8, 11, 14]) p.rect(d, x, 23 + ((x + f) % 2), 2, 3); p.ell(c, 10, 19.5, 7, 4.5); p.rect(c, 8 + o * 2, 7, 5, 12); p.ell(c, 10 + o * 2, 8, 4, 3.5); p.rect(c, 7 + o * 2, 2, 2, 4); p.rect(c, 12 + o * 2, 2, 2, 4); p.ell('#ff5fb0', 10 + o * 2, 4.5, 2.6, 2); p.poly('#a04dff', 4, 16, 16, 16, 15, 20, 5, 20); p.dot('#ffd23f', 6, 18, 9, 17, 12, 18, 14, 17); if (!up) { p.rect('#ff3b8d', 6 + o * 3, 7, 4, 3); p.rect('#ff3b8d', 11 + o * 2, 7, 4, 3); p.rect('#ffffff', 7 + o * 3, 7, 1, 1); p.rect('#ffffff', 12 + o * 2, 7, 1, 1); p.rect('#8a6a4a', 9 + o * 3, 11, 2, 1); } },
    burger(p, s) { const {o, up, f} = s; legs(p, '#2d4a9a', f, 24, 6, 12); p.ell('#e09a3a', 10, 12, 8, 5.5); p.rect('#6fce3a', 2, 14, 16, 2); p.rect('#e0314a', 3, 16, 14, 1); p.rect('#6b3415', 2, 17, 16, 3); p.poly('#ffd23f', 3, 17, 17, 17, 13, 20, 10, 17, 7, 20); p.rect('#e09a3a', 3, 20, 14, 4); p.dot('#fff6d0', 6, 9, 14, 9, 4, 11, 16, 11); if (!up) { eyes(p, s, 11, 3); p.rect('#8b1f2e', 8 + o, 13, 4, 1); } p.rect('#ffffff', 5, 4, 10, 3); p.rect('#1e3a8a', 5, 7, 10, 1); p.rect('#ffd23f', 9, 5, 2, 2); },
    toaster(p, s) { const c = '#b9c6d8', d = '#77869e', {o, up, f} = s; legs(p, d, f, 24, 5, 13); p.rect('#c98a3a', 5, f ? 7 : 9, 4, 6); p.rect('#c98a3a', 11, f ? 9 : 7, 4, 6); p.rect(c, 2, 12, 16, 12); p.rect(d, 2, 21, 16, 3); p.rect('#eef4ff', 3, 13, 9, 1); p.rect('#e0314a', 17, 15, 3, 2); if (!up) { p.rect('#ffffff', 6 + o, 15, 3, 3); p.rect('#ffffff', 11 + o, 15, 3, 3); p.rect(INK, 7 + o, 16, 1, 2); p.rect(INK, 12 + o, 16, 1, 2); p.rect('#3a4560', 8 + o, 20, 4, 1); } },
    sock(p, s) { const a = '#e8e4f4', b = '#4a7fe0', {o, up, f} = s; p.curve(a, 8, 9, 7, 9, 12, 9, 17, 9, 21); p.ell(a, 12, 22 - f * .5, 5.500, 3.6); p.rect(b, 5, 4, 8, 2); p.rect(b, 5, 7, 8, 1); p.rect('#e0314a', 15, 20, 3, 4); if (!up) { p.ell('#ffffff', 9 + o, 16, 4, 3.5); p.rect('#d9d9e8', 8 + o, 18, 1, 2); eyes(p, {...s, o}, 11, 2); p.rect('#8a8aa0', 7 + o, 9, 2, 1); p.rect('#8a8aa0', 11 + o, 9, 2, 1); } else p.rect(b, 5, 14, 8, 1); },
  };
  function hat(p, id, x, y) {
    const r = (c, a, b, w, h) => p.rect(c, x + a, y + b, w, h);
    ({crown() { p.poly('#ffcf2e', x - 5, y, x - 5, y - 5, x - 2, y - 2.500, x, y - 6, x + 2, y - 2.5, x + 5, y - 5, x + 5, y); r('#ff3b6a', -1, -2, 2, 1); },
      pirate() { p.poly('#2a2038', x - 8, y, x - 5, y - 4, x, y - 6, x + 5, y - 4, x + 8, y); r('#ffffff', -1, -4, 2, 2); r('#ffd23f', -7, -1, 14, 1); },
      propeller() { p.ell('#e0314a', x, y, 5, 4); r('#3a8dff', -2, -4, 4, 5); r('#ffd23f', -6, -1, 12, 1); r('#8a93a8', 0, -6, 1, 2); r('#6fce3a', -5, -7, 11, 1); },
      chef() { r('#ffffff', -4, -3, 8, 4); p.ell('#ffffff', x - 3, y - 4, 3, 2.5); p.ell('#ffffff', x + 3, y - 4, 3, 2.5); p.ell('#ffffff', x, y - 5, 3, 2.500); r('#c8c8e0', -4, 0, 8, 1); },
      flower() { [-5, -2, 1, 4].forEach((a, i) => { p.ell(['#ff5fb0', '#ffd23f', '#62d0ff', '#ff8a1f'][i], x + a + .5, y - 1 - (i % 3 ? 1 : 0), 1.9, 1.9); }); },
      viking() { p.ell('#8a93a8', x, y, 5, 4); r('#c99a10', -5, 0, 10, 1); p.poly('#fff4d8', x - 5, y, x - 8, y - 6, x - 3, y - 2); p.poly('#fff4d8', x + 5, y, x + 8, y - 6, x + 3, y - 2); },
      wizard() { p.poly('#5a3ad0', x - 4, y, x + 1, y - 8, x + 4, y); r('#5a3ad0', -7, -1, 14, 2); r('#ffd23f', -1, -4, 2, 2); },
      pineapple() { p.ell('#ffb52e', x, y - 3, 4, 4); p.dot('#b5701a', x - 2, y - 4, x, y - 2, x + 2, y - 4, x - 1, y - 6, x + 1, y - 6); p.poly('#3aa83a', x - 3, y - 8, x, y - 6, x + 3, y - 8, x + 1, y - 5, x - 1, y - 5); },
      horn() { p.poly('#ffe9a0', x - 2, y, x + 1, y - 8, x + 2, y); r('#ff8fc8', -1, -3, 2, 1); r('#ff8fc8', 0, -6, 1, 1); },
      cactus() { r('#3aa84a', -1, -7, 3, 8); r('#3aa84a', -4, -5, 2, 3); r('#3aa84a', -3, -3, 3, 1); r('#3aa84a', 3, -6, 1, 3); r('#ff5fb0', 0, -8, 1, 1); r(INK, -1, -5, 1, 1); r(INK, 1, -5, 1, 1); },
      coconut() { p.ell('#7a4a22', x, y - 2, 5, 4); p.dot('#3a2010', x - 1, y - 3, x + 1, y - 3, x, y - 1); },
      frog() { p.ell('#5ad13a', x, y - 2, 5, 3); p.ell('#5ad13a', x - 3, y - 5, 1.6, 1.6); p.ell('#5ad13a', x + 3, y - 5, 1.6, 1.6); p.dot(INK, x - 3, y - 5, x + 2, y - 5); r('#2a7a1a', -2, -2, 4, 1); },
      penguin() { p.ell('#242a48', x, y - 3, 3.500, 4.500); p.ell('#ffffff', x, y - 2, 2, 3); p.dot(INK, x - 1, y - 5, x + 1, y - 5); r('#ff8a1f', 0, -4, 1, 1); },
      ghost() { p.ell('#eef4ff', x, y - 4, 3.500, 4); r('#eef4ff', -3, -4, 7, 4); p.dot(INK, x - 1, y - 5, x + 1, y - 5); r(INK, 0, -3, 1, 1); },
      lavalamp() { r('#8a93a8', -3, -1, 6, 2); p.poly('#a04dff', x - 3, y - 1, x - 2, y - 8, x + 2, y - 8, x + 3, y - 1); r('#ff8a1f', -1, -4, 2, 2); r('#ff8a1f', 0, -7, 1, 1); },
      rainbow() { ['#ff3b5c', '#ffd91f', '#2fd15b', '#3a8dff'].forEach((c, i) => p.arc(c, 1.3, x, y - 1, 7 - i * 1.2)); }})[id]();
  }

  // ---- unicorns: facing right, 28 x 26. mane takes a color or 'rainbow' ----
  function unicorn(mane, f = 0) {
    return pix('uni' + mane + f, 30, 28, p => {
      const m = mane === 'rainbow' ? ['#ff3b5c', '#ff8a1f', '#ffd91f', '#2fd15b', '#3a8dff', '#b53bff'] : [mane, light(mane), mane, light(mane), mane, light(mane)], w = '#ffffff', s = '#dcd4f4';
      for (let i = 0; i < 3; i++) p.curve(m[i * 2], 2, 6, 15 + i, 1, 13 + i * 2, 3, 20 + i, 1 + i, 23 + (f ? 1 : 0));
      const a = f ? 2 : 0; p.line(s, 2.6, 9, 18, 9 + a, 25); p.line(s, 2.6, 19, 18, 19 - a, 25); p.line(w, 2.6, 7, 18, 7 - a, 25); p.line(w, 2.6, 17, 18, 17 + a, 25);
      for (const x of [7 - a, 9 + a, 17 + a, 19 - a]) p.rect('#ffc23a', x - 1, 24, 2, 2);
      p.ell(w, 13, 16, 8, 4.800); p.poly(w, 16, 17, 18, 7, 24, 8, 21, 18); p.ell(w, 22, 8.500, 4.500, 3.6); p.ell(w, 25.500, 10, 2.6, 2.2); p.rect('#ffb0d0', 26, 10, 1, 1); p.poly(w, 18, 6, 18, 2, 21, 5);
      p.poly('#ffd23f', 21, 5, 26, -1, 24, 6); for (let i = 0; i < 5; i++) p.ell(m[i], 17.500 - i * .6, 5 + i * 2.6, 2.2, 1.9); p.rect(INK, 23, 7, 1, 2); p.rect('#ffb0d0', 24, 10, 1, 1);
    });
  }

  // ---- the big dragons: 148 x 104, facing us. f: wings 0..2, jaw: open mouth ----
  function dragon(b, f = 0, jaw = false, hurt = false) {
    return pix(['dragon', b.name, f, jaw, hurt].join(), 148, 104, p => {
      const C = hurt ? '#ffffff' : b.body, D = hurt ? '#ffd0d0' : dark(b.body, .4), DD = hurt ? '#ffb0b0' : dark(b.body, .62), Li = light(b.body, .22), wg = hurt ? '#ffe0e0' : b.wing, wl = hurt ? '#ffffff' : light(b.wing, .22), be = b.belly, bd = dark(b.belly, .3), h = b.horn, hd = dark(b.horn, .3), e = b.eye, bone = b.style === 'bone', y = [-10, 0, 12][f];
      // wings with fingers and ragged edges
      p.mirror(() => { const tip = [4, 14 + y];
        p.poly(wg, 58, 52, 40, 20 + y * .6, ...tip, 1, 40 + y, 8, 58 + y * .8, 15, 48 + y * .7, 20, 68 + y * .5, 29, 55 + y * .4, 35, 74, 44, 62, 56, 74);
        if (bone) { p.poly(DD, 18, 30 + y, 26, 34 + y, 21, 44 + y); p.poly(DD, 34, 40 + y * .5, 42, 46, 36, 56); }
        p.line(wl, 1, 41, 22 + y * .6, 8, 56 + y * .8); p.line(wl, 1, 41, 22 + y * .6, 20, 66 + y * .5); p.line(wl, 1, 42, 24 + y * .6, 35, 72);
        p.line(C, 4, 58, 52, 41, 20 + y * .6); p.line(C, 3, 41, 20 + y * .6, ...tip); p.poly(h, 38, 20 + y * .6, 43, 20 + y * .6, 39, 10 + y * .6); });
      // tail, legs, body
      p.curve(D, 9, 74, 84, 120, 104, 138, 92, 126, 76); p.poly(h, 120, 78, 127, 64, 133, 78); 
      p.mirror(() => { p.ell(D, 50, 82, 13, 15); p.ell(C, 48, 80, 11, 13); p.ell(C, 46, 97, 10, 5); for (const x of [37, 43, 49]) p.poly(h, x, 97, x + 5, 97, x + 1, 103); });
      p.ell(D, 74, 74, 27, 27); p.ell(C, 74, 71, 25, 25);
      if (bone) { p.ell(DD, 74, 75, 15, 20); for (let i = 0; i < 5; i++) { p.line(C, 3, 60, 62 + i * 7, 74, 65 + i * 7, 88, 62 + i * 7); } p.line(Li, 3, 74, 56, 74, 94); }
      else { p.poly(be, 62, 52, 86, 52, 90, 76, 84, 96, 64, 96, 58, 76); for (let i = 0; i < 6; i++) p.line(bd, 1, 60 + (i < 2 ? 1 : 0), 58 + i * 7, 74, 61 + i * 7, 88, 58 + i * 7); }
      if (b.style === 'lava') for (const l of [[52, 66, 56, 74, 51, 84], [96, 62, 91, 72, 97, 82], [60, 50, 54, 58], [90, 50, 95, 58]]) p.line(be, 1.6, ...l);
      // arms with claws
      p.mirror(() => { p.line(D, 7, 54, 60, 44, 74); p.line(C, 6, 44, 74, 50, 82); for (const k of [0, 4, 8]) p.poly(h, 46 + k, 82, 50 + k, 82, 48 + k, 90); });
      // heads
      const head = (x, yy, k) => {
        const q = (dx, dy) => [x + dx * k, yy + dy * k], P = (c, ...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(...q(a[i], a[i + 1])); p.poly(c, ...o); }, both = F => { F(1); F(-1); };
        both(s => { if (b.style === 'thorns') { P(h, 8 * s, -8, 20 * s, -20, 12 * s, -4); P(h, 11 * s, -3, 24 * s, -6, 12 * s, 3); P(h, 4 * s, -10, 8 * s, -24, 9 * s, -8); } else if (b.style === 'ice') { P(h, 3 * s, -10, 6 * s, -26, 9 * s, -8); P(h, 8 * s, -8, 15 * s, -22, 13 * s, -5); P(h, 11 * s, -4, 23 * s, -12, 14 * s, 1); } else if (b.style === 'spikes') { P(h, 7 * s, -9, 24 * s, -12, 27 * s, -2, 21 * s, -7, 11 * s, -3); P(h, 11 * s, 0, 20 * s, 3, 11 * s, 5); } else { P(h, 6 * s, -9, 15 * s, -17, 14 * s, -30, 22 * s, -15, 12 * s, -3); P(hd, 12 * s, -1, 22 * s, 0, 12 * s, 5); } });
        if (b.style === 'emperor' && k > .9) { P('#ffcf3a', -8, -10, -10, -21, -4, -15, 0, -25, 4, -15, 10, -21, 8, -10); P('#ff1f5a', -2, -14, 2, -14, 0, -18); }
        if (jaw) { P(DD, -9, 8, 9, 8, 7, 24, -7, 24); P('#ff3b1f', -5, 9, 5, 9, 4, 21, -4, 21); P('#ffd23f', -2, 11, 2, 11, 1, 18, -1, 18); P(D, -8, 21, 8, 21, 5, 27, -5, 27); for (const t of [-6, -2, 2, 6]) P('#fffbe8', t - 1.6, 22, t + 1.6, 22, t, 17); }
        P(D, -14, -7, 14, -7, 15, 2, 10, 9, 8, 17, -8, 17, -10, 9, -15, 2); P(C, -13, -9, -5, -12, 5, -12, 13, -9, 13, 0, 8, 7, 7, 14, -7, 14, -8, 7, -13, 0); P(Li, -3, -10, 3, -10, 4, 10, -4, 10);
        both(s => { P(DD, 3 * s, -3, 13 * s, -7, 12 * s, 2, 5 * s, 3); P(e, 4 * s, 0, 12 * s, -4, 11 * s, 1, 6 * s, 2); P(INK, 7.2 * s, -2, 8.800 * s, -2.5, 8.6 * s, 2, 7.4 * s, 2); P(D, 2 * s, -3, 14 * s, -9, 14 * s, -5.500, 4 * s, .5); P(DD, 2 * s, 9, 5 * s, 8, 4 * s, 11); });
        for (const t of jaw ? [-6, -3, 3, 6] : [-7, -4, 4, 7]) P('#fffbe8', t - 1.700, 14, t + 1.700, 14, t, jaw ? 21 : 19);
      };
      const neck = (x1, y1, k) => { p.curve(D, 15 * k, 74, 60, 74 + (x1 - 74) * .2, 48, x1, y1 + 24, x1, y1); p.curve(C, 11 * k, 74, 60, 74 + (x1 - 74) * .2, 48, x1, y1 + 24, x1, y1); };
      if (b.heads === 3) { neck(42, 34, .8); neck(106, 34, .8); head(42, 32, .72); head(106, 32, .72); }
      neck(74, 34, 1.1); head(74, 32, 1);
    }, '#0c0418');
  }

  // ---- small dragons and other foes: 18 x 16 ----
  const FOES = {rose:['#e0314a', '#7a1022'], dune:['#e88a2e', '#7a3a08'], beach:['#3aa8c8', '#1a4a7a'], jungle:['#4ab83a', '#1a5a1a'], ice:['#8ad0ff', '#2a5a9a'], ghost:['#c8c0ff', '#4a3aa0'], lava:['#ff6a1f', '#6a1408'], cruise:['#a04dff', '#3a1470']};
  const foe = (theme, f) => pix('foe' + theme + f, 22, 18, p => { const [c, d] = FOES[theme]; p.mirror(() => p.poly(d, 8, 9, 1, f ? 2 : 11, 1, f ? 9 : 16, 4, f ? 7 : 13, 8, 13)); p.ell(c, 11, 10, 5, 5.5); p.ell(light(c, .5), 11, 13, 3, 2.500); p.poly('#fff4d8', 7, 6, 6, 1, 9, 5); p.poly('#fff4d8', 15, 6, 16, 1, 13, 5); p.rect('#ffffff', 7, 8, 3, 3); p.rect('#ffffff', 12, 8, 3, 3); p.rect(INK, 9, 9, 1, 2); p.rect(INK, 12, 9, 1, 2); p.rect(d, 7, 7, 3, 1); p.rect(d, 12, 7, 3, 1); p.rect('#ffffff', 9, 13, 1, 1); p.rect('#ffffff', 12, 13, 1, 1); });

  // ---- people and friends: 20 x 22 ----
  const FRIEND = {
    captain(p, f) { p.ell('#242a48', 10, 13, 7, 8); p.ell('#ffffff', 10, 15, 4.500, 6); p.rect('#ff8a1f', 5, 20, 4, 2); p.rect('#ff8a1f', 11, 20, 4, 2); p.line('#242a48', 3, 3, 12, 1, 16 - f * 2); p.line('#242a48', 3, 17, 12, 19, 16 - f * 2); p.rect('#ffffff', 6, 8, 3, 3); p.rect('#ffffff', 11, 8, 3, 3); p.rect(INK, 7, 9, 1, 2); p.rect(INK, 12, 9, 1, 2); p.poly('#ff8a1f', 8, 11, 12, 11, 10, 14); p.rect('#ffffff', 4, 2, 12, 4); p.rect('#1e3a8a', 3, 5, 14, 2); p.rect('#ffd23f', 9, 2, 2, 3); },
    squawk(p, f) { p.poly('#2f8dff', 8, 14, 12, 14, 11, 21, 9, 21); p.ell('#e0314a', 10, 11, 5, 6); p.poly('#2fd15b', 4, 9, 7, 9, 6, 16 - f * 3, 2, 15 - f * 5); p.poly('#2fd15b', 16, 9, 13, 9, 14, 16 - f * 3, 18, 15 - f * 5); p.ell('#ffffff', 10, 7, 3.500, 2.500); p.rect(INK, 8, 6, 1, 2); p.rect(INK, 11, 6, 1, 2); p.poly('#ffd23f', 8, 8, 12, 8, 10, 12); p.poly('#ffd23f', 9, 4, 8, 0, 11, 2, 13, 0, 12, 4); },
    ghostcap(p, f) { p.ell('#c8d8ff', 10, 11 - f, 6, 8); p.poly('#c8d8ff', 4, 11, 16, 11, 16, 20 - f, 13, 18, 10, 21 - f, 7, 18, 4, 20 - f); p.rect(INK, 7, 9 - f, 2, 3); p.rect(INK, 11, 9 - f, 2, 3); p.ell('#ffffff', 10, 15 - f, 3.500, 2.500); p.poly('#2a2350', 1, 6 - f, 5, 2 - f, 10, 0, 15, 2 - f, 19, 6 - f); p.rect('#ffd23f', 3, 5 - f, 14, 1); },
    emperor(p) { p.put(dragon(W8, 1, true), -64, -20); p.raw = true; },
    goose(p, f) { p.ell('#ffffff', 9, 15, 7, 5); p.curve('#ffffff', 4, 13, 14, 16, 11, 11, 8, 13, 5); p.poly('#ff8a1f', 14, 4, 19, 6 - f, 14, 7); p.rect(INK, 13, 4, 1, 2); p.rect('#ff8a1f', 7, 19, 2, 3); p.rect('#ff8a1f', 11, 19, 2, 3); p.rect('#a04dff', 10, 1, 6, 2); p.rect('#a04dff', 8, 2, 10, 1); },
    camel(p, f) { for (const x of [3, 6, 11, 14]) p.rect('#a86a2e', x, 16, 2, 6); p.ell('#d99a50', 9, 14, 7, 4); p.ell('#d99a50', 6, 9, 3, 4); p.ell('#d99a50', 11, 9, 3, 4); p.line('#d99a50', 4, 15, 13, 16, 6 + f); p.ell('#d99a50', 17, 5 + f, 3, 2.500); p.rect(INK, 16, 4 + f, 1, 2); },
    crab(p, f) { p.mirror(() => { p.line('#e0314a', 2, 6, 14, 2, 9 - f); p.ell('#e0314a', 2.500, 7 - f, 2.500, 2.500); p.line('#a01a30', 1.5, 6, 17, 2, 21); p.line('#a01a30', 1.5, 7, 18, 5, 22); p.rect('#ffffff', 7, 7, 2, 4); p.rect(INK, 8, 7, 1, 2); }); p.ell('#ff5a4a', 10, 15, 6.500, 4.500); p.rect('#a01a30', 8, 16, 4, 1); },
    sloth(p, f) { p.rect('#5a3a1a', 0, 3, 20, 3); p.line('#8a6a4a', 3, 4, 13, 4, 4); p.line('#8a6a4a', 3, 16, 13, 16, 4); p.ell('#8a6a4a', 10, 14, 7, 6.500); p.ell('#e8d0a8', 10, 12 + f, 4.500, 4); p.ell('#5a3a1a', 8, 12 + f, 1.800, 1.300); p.ell('#5a3a1a', 12, 12 + f, 1.800, 1.300); p.rect(INK, 9, 13 + f, 2, 1); p.rect('#5a3a1a', 8, 15 + f, 4, 1); },
    walrus(p, f) { p.ell('#8a6a6a', 10, 14, 9, 8); p.ell('#a88a8a', 10, 9, 6, 6); p.ell('#d8b8b0', 10, 12, 4.500, 3); p.rect(INK, 7, 8, 1, 2); p.rect(INK, 12, 8, 1, 2); p.rect('#ffffff', 8, 13, 1, 5); p.rect('#ffffff', 11, 13, 1, 5); p.rect(INK, 9, 10, 2, 1); p.rect('#e0314a', 4, 2 + f, 12, 3); p.rect('#ffffff', 9, 0 + f, 2, 2); },
    ghost(p, f) { p.ell('#eef4ff', 10, 10 - f, 6, 7); p.poly('#eef4ff', 4, 10, 16, 10, 16, 19 - f, 13, 17, 10, 20 - f, 7, 17, 4, 19 - f); p.rect(INK, 7, 8 - f, 2, 3); p.rect(INK, 11, 8 - f, 2, 3); p.rect('#ff8fc8', 6, 12 - f, 2, 1); p.rect('#ff8fc8', 12, 12 - f, 2, 1); p.poly('#ff5fb0', 8, 4, 10, 0, 12, 4); p.ell(INK, 10, 13 - f, 1, 1); },
    newt(p, f) { p.curve('#ff8a1f', 4, 12, 18, 18, 22, 20, 16, 17, 12); p.ell('#ff8a1f', 10, 15, 4.500, 6); p.ell('#ffd080', 10, 16, 2.500, 4); p.ell('#ff8a1f', 10, 8, 5.500, 4.500); p.rect('#ffffff', 6, 6, 3, 3); p.rect('#ffffff', 11, 6, 3, 3); p.rect(INK, 7, 7, 1, 2); p.rect(INK, 12, 7, 1, 2); p.rect('#8a3a08', 8, 11 - f, 4, 1); p.ell('#e0314a', 10, 3.500, 5, 3); p.rect('#e0314a', 3, 4, 14, 1); p.rect('#ffd23f', 9, 1, 2, 3); },
    chef(p, f) { p.ell('#ffffff', 10, 17, 6, 5); p.ell('#f2bd94', 10, 10, 4.500, 4.500); p.rect(INK, 8, 9, 1, 2); p.rect(INK, 11, 9, 1, 2); p.poly('#3a2218', 5, 13 - f, 10, 11, 15, 13 - f, 10, 13); p.rect('#ffffff', 6, 2, 8, 5); p.ell('#ffffff', 7, 2.500, 3, 2.500); p.ell('#ffffff', 13, 2.500, 3, 2.500); p.ell('#ffffff', 10, 2, 3, 2); p.rect('#e0314a', 7, 15, 6, 1); },
  };
  let W8 = {name:'w8', body:'#2a1440'};
  const friend = (k, f = 0) => k === 'chippy' ? hero({kind:'chippy'}, 'down', f) : pix('friend' + k + f, 20, 23, p => FRIEND[k](p, f));

  // ---- little pictures, 16 x 16: puzzles, lost things, buttons ----
  const ICON = {
    unicorn(p) { p.ell('#ffffff', 7, 8, 4.500, 4); p.ell('#ffffff', 10.500, 10, 3.500, 2.500); p.poly('#ffffff', 3, 9, 8, 9, 8, 15, 2, 15); p.poly('#ffd23f', 8, 4, 12, 0, 11, 6); ['#ff3b5c', '#ffb01f', '#2fd15b', '#3a8dff'].forEach((c, i) => p.ell(c, 4.500 - i * .7, 4 + i * 3, 2, 2)); p.rect(INK, 9, 7, 1, 2); },
    rainbow(p) { ['#ff3b5c', '#ff9a1f', '#ffe11f', '#2fd15b', '#3a8dff', '#b53bff'].forEach((c, i) => p.arc(c, 1.3, 8, 12, 7 - i * 1.05)); p.ell('#ffffff', 2.500, 12.500, 2.500, 1.800); p.ell('#ffffff', 13.500, 12.500, 2.500, 1.800); },
    ship(p) { p.poly('#e0314a', 1, 10, 15, 10, 13, 15, 3, 15); p.rect('#ffffff', 3, 6, 10, 4); p.dot('#3a8dff', 4, 8, 6, 8, 8, 8, 10, 8); p.rect('#ffffff', 5, 4, 6, 2); p.rect('#ff8a1f', 7, 1, 2, 3); },
    star(p) { const a = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7.2, t = i * Math.PI / 5 - Math.PI / 2; a.push(8 + r * Math.cos(t), 8.500 + r * Math.sin(t)); } p.poly('#ffd23f', ...a); p.dot('#fff6c0', 7, 5, 6, 7); },
    gem(p) { p.poly('#2fd1c0', 4, 3, 12, 3, 15, 7, 8, 15, 1, 7); p.poly('#a8fff4', 4, 3, 8, 3, 6, 7, 1, 7); p.poly('#178a90', 10, 7, 15, 7, 8, 15); },
    cake(p) { p.poly('#8a5a2e', 3, 9, 13, 9, 11, 15, 5, 15); p.ell('#ff8fc8', 8, 7.500, 6, 3.500); p.ell('#ffb8dc', 8, 5, 3.500, 2.500); p.ell('#e0314a', 8, 2.500, 1.700, 1.700); p.dot('#ffe11f', 5, 7, 10, 8, 8, 5); },
    crown(p) { p.poly('#ffcf2e', 1, 13, 1, 4, 5, 8, 8, 2, 11, 8, 15, 4, 15, 13); p.rect('#ff3b6a', 7, 9, 2, 2); p.rect('#3a8dff', 3, 10, 2, 2); p.rect('#3a8dff', 11, 10, 2, 2); },
    anchor(p) { p.line('#4a6a9a', 2, 8, 4, 8, 14); p.line('#4a6a9a', 2, 5, 6, 11, 6); p.line('#4a6a9a', 2.400, 2, 9, 4, 13, 8, 14.500, 12, 13, 14, 9); p.ell('#4a6a9a', 8, 2.500, 2, 2); },
    banana(p) { p.curve('#ffd92e', 4.500, 12, 3, 12, 9, 9, 13, 3, 12); p.rect('#5a3a10', 11, 1, 2, 2); p.rect('#5a3a10', 1, 11, 2, 2); },
    heart(p) { p.ell('#ff3b6a', 5, 6, 3.600, 3.600); p.ell('#ff3b6a', 11, 6, 3.600, 3.600); p.poly('#ff3b6a', 1.700, 7.500, 14.300, 7.500, 8, 15); p.dot('#ffffff', 4, 5, 5, 4); },
    teapot(p) { p.ell('#ff8fc8', 8, 10, 5, 4.500); p.line('#ff8fc8', 2, 12, 10, 15, 6); p.curve('#ff8fc8', 1.500, 4, 8, 0, 7, 0, 12, 4, 12); p.rect('#ffffff', 6, 4, 4, 2); p.rect('#ffd23f', 7, 2, 2, 2); },
    icecream(p) { p.poly('#d99a50', 4, 8, 12, 8, 8, 15); p.ell('#ff8fc8', 8, 6, 4.500, 4.500); p.ell('#e0314a', 8, 1.500, 1.300, 1.300); },
    sunscreen(p) { p.rect('#ffd23f', 4, 5, 8, 10); p.rect('#ff8a1f', 6, 2, 4, 3); p.ell('#ffffff', 8, 10, 2.500, 2.500); },
    alarm(p) { p.ell('#e0314a', 8, 9, 5.500, 5.500); p.ell('#ffffff', 8, 9, 3.800, 3.800); p.line(INK, 1, 8, 9, 8, 6); p.line(INK, 1, 8, 9, 10, 9); p.ell('#ffd23f', 4, 3, 2, 2); p.ell('#ffd23f', 12, 3, 2, 2); },
    mitten(p) { p.ell('#e0314a', 9, 7, 4.500, 5); p.rect('#e0314a', 5, 7, 8, 5); p.ell('#e0314a', 3.500, 8, 1.800, 2.500); p.rect('#ffffff', 5, 12, 8, 3); },
    candle(p) { p.rect('#8ad0ff', 6, 7, 4, 8); p.rect('#ffffff', 6, 9, 4, 1); p.rect('#ffffff', 6, 12, 4, 1); p.ell('#ff8a1f', 8, 4, 2, 3); p.ell('#ffe11f', 8, 4.500, 1, 1.500); },
    bucket(p) { p.poly('#3a8dff', 2, 6, 14, 6, 12, 15, 4, 15); p.ell('#a8e0ff', 8, 6, 6, 1.800); p.curve('#8a93a8', 1, 2, 6, 3, 0, 13, 0, 14, 6); },
    whisk(p) { p.line('#c98a10', 2.500, 3, 14, 7, 9); p.ell('#ffd23f', 10, 5, 4, 4); p.ell(INK, 10, 5, 1, 2.500); },
    dragon(p) { p.mirror(() => p.poly('#2a1038', 4, 5, 2, 0, 7, 3)); p.ell('#a3152b', 8, 7, 5.500, 5); p.poly('#a3152b', 4, 8, 12, 8, 10, 15, 6, 15); p.poly('#ffe600', 4, 6, 7, 8, 4, 8); p.poly('#ffe600', 12, 6, 9, 8, 12, 8); p.dot(INK, 7, 12, 9, 12); },
    moon(p) { p.ell('#fff0a0', 8, 8, 6, 6); }, lantern(p) { p.rect('#8a5a2e', 6, 1, 4, 2); p.rect('#ffd23f', 3, 3, 10, 9); p.rect('#fff6c0', 6, 5, 4, 5); p.rect('#8a5a2e', 3, 12, 10, 2); }, lanternoff(p) { p.rect('#5a4a5a', 6, 1, 4, 2); p.rect('#3a3a58', 3, 3, 10, 9); p.rect('#4a4a70', 6, 5, 4, 5); p.rect('#5a4a5a', 3, 12, 10, 2); },
    flame(p) { p.ell('#ff5a1f', 8, 10, 5, 5); p.poly('#ff5a1f', 3.500, 9, 8, 0, 12.500, 9); p.ell('#ffd23f', 8, 11, 2.800, 3.200); },
    crystal(p) { p.poly('#ffffff', 8, 0, 13, 6, 8, 16, 3, 6); p.poly('#ffd0f0', 8, 0, 8, 16, 3, 6); p.poly('#a8e0ff', 8, 6, 13, 6, 8, 16); },
  };
  const icon = k => pix('icon' + k, 18, 18, p => { p.g.translate(1, 1); ICON[k](p); });
  const crystal = c => pix('crys' + c, 18, 22, p => { p.poly(c, 9, 1, 15, 8, 9, 21, 3, 8); p.poly(light(c, .6), 9, 1, 9, 21, 3, 8); p.poly(light(c, .3), 9, 8, 15, 8, 9, 21); p.poly('#ffffff', 9, 3, 9, 8, 6, 8); });

  // ---- places ----
  const TH = {
    rose:{a:'#7fd06a', b:'#72c25e', path:'#e8cf9a', water:'#4aa8f0', flower:['#ff4f7a', '#ffffff', '#ffd23f'], tree(p) { p.rect('#7a4a22', 8, 17, 5, 6); p.ell('#1f7a3a', 10.500, 11, 9, 8.500); p.ell('#3aa850', 9, 9, 6.500, 6); for (const [x, y] of [[6, 7], [13, 9], [9, 13], [15, 14], [4, 12]]) p.ell('#ff4f7a', x, y, 1.500, 1.500); }},
    dune:{a:'#f2c977', b:'#ecbe68', path:'#fbe3a8', water:'#3ac0c8', flower:['#c98a3a', '#e8b060', '#b5702a'], tree(p) { p.rect('#3a9a4a', 8, 3, 5, 20); p.rect('#3a9a4a', 2, 8, 4, 7); p.rect('#3a9a4a', 4, 12, 5, 3); p.rect('#3a9a4a', 15, 6, 4, 7); p.rect('#3a9a4a', 12, 10, 5, 3); for (const y of [5, 9, 14, 18]) p.rect('#1f6a30', 10, y, 1, 2); p.ell('#ff8a1f', 10.500, 3, 2.500, 1.800); }},
    beach:{a:'#ffe9a8', b:'#fbe09a', path:'#fff6d0', water:'#2fb8e8', flower:['#ff8fa0', '#ffffff', '#ffb050'], tree(p) { p.curve('#a8703a', 4, 11, 22, 13, 16, 9, 12, 10, 7); for (const [x, y, a, b] of [[1, 9, 4, 2], [19, 9, 16, 2], [4, 1, 6, 0], [17, 1, 14, 0], [2, 14, 2, 6], [19, 14, 18, 6]]) p.curve('#2fa84a', 3, 10, 6, a, b, a, b, x, y); p.ell('#7a4a22', 9, 8, 1.800, 1.800); p.ell('#7a4a22', 12.500, 8.500, 1.800, 1.800); }},
    jungle:{a:'#3f8f4a', b:'#388542', path:'#a8935a', water:'#3a7a6a', flower:['#b04dff', '#ff5ad1', '#8ae05a'], tree(p) { p.rect('#3a2818', 7, 12, 7, 11); p.ell('#0f4a24', 10.500, 9, 10, 9); p.ell('#1c6b34', 8, 7, 6, 5.500); p.curve('#4aa84a', 1.500, 3, 10, 3, 14, 4, 16, 3, 19); p.curve('#4aa84a', 1.500, 17, 10, 18, 14, 16, 16, 17, 20); p.rect('#ffe600', 8, 15, 2, 2); p.rect('#ffe600', 12, 15, 2, 2); }},
    ice:{a:'#e4f4ff', b:'#d6ecfb', path:'#bcd8ee', water:'#2f7fc8', flower:['#a8d8ff', '#ffffff', '#8ac0f0'], tree(p) { p.rect('#6a4a3a', 9, 18, 3, 5); p.poly('#2a6a7a', 10.500, 0, 20, 19, 1, 19); p.poly('#ffffff', 10.500, 0, 14, 7, 11, 6, 7, 7); p.poly('#ffffff', 5, 12, 11, 11, 17, 13, 18, 16, 10, 14, 3, 15); }},
    ghost:{a:'#5a4a5e', b:'#524356', path:'#7a6468', water:'#1f2a5a', flower:['#8a7a8a', '#3a2f44', '#9a8a70'], tree(p) { p.rect('#7a5230', 3, 7, 15, 15); p.rect('#5a3a20', 3, 7, 15, 2); p.rect('#5a3a20', 3, 20, 15, 2); p.line('#5a3a20', 2, 5, 10, 16, 19); p.rect('#9a6a40', 3, 12, 15, 1); p.ell('#d8d4c0', 10.500, 5, 3.500, 3); p.rect(INK, 9, 4, 1, 2); p.rect(INK, 12, 4, 1, 2); }},
    lava:{a:'#4a3040', b:'#432a3a', path:'#6e4a50', water:'#ff5a1f', flower:['#8a3a3a', '#2a1824', '#c8501f'], tree(p) { p.poly('#2a1a28', 1, 22, 4, 9, 9, 3, 15, 6, 20, 22); p.poly('#4f3348', 4, 20, 7, 10, 10, 5, 12, 12, 10, 21); p.line('#ff7a1a', 1.500, 14, 9, 12, 14, 16, 20); }},
    cruise:{a:'#e0b070', b:'#d6a464', path:'#c0304a', water:'#3ac8f0', flower:['#c89450', '#eec48a', '#c89450'], tree(p) { p.rect('#f0f0ff', 9, 8, 3, 14); p.poly('#ff5ad1', 0, 10, 10.500, 1, 21, 10); p.poly('#ffffff', 5, 10, 10.500, 1, 9, 10); p.poly('#ffffff', 13, 10, 10.500, 1, 17, 10); p.ell('#c8d0e8', 10.500, 21, 5, 2); }},
  };
  const tree = th => pix('tree' + th, 21, 24, TH[th].tree);
  // Paints one room's floor. Water shimmer and trees are drawn live on top.
  function floor(theme, grid, seed) {
    const t = TH[theme], c = canvas(320, 192), g = c.getContext('2d'); let s = seed * 7919 + 13; const r = () => (s = s * 16807 % 2147483647) / 2147483647, px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    grid.forEach((row, y) => row.forEach((ch, x) => { const X = x * 16, Y = y * 16;
      px((x + y) % 2 ? t.a : t.b, X, Y, 16, 16);
      if (theme === 'cruise' || theme === 'ghost') { for (const k of [0, 5, 10]) px(dark(t.a, .18), X, Y + k, 16, 1); px(dark(t.a, .3), X + (y % 2 ? 4 : 11), Y, 1, 5); }
      else for (let i = 0; i < 3; i++) { const a = X + 1 + r() * 13 | 0, b = Y + 1 + r() * 13 | 0; px(dark(t.a, .12), a, b, 2, 1); px(light(t.a, .2), a, b + 1, 1, 1); }
      if (ch === ',') { const e = (a, b) => (grid[b] || [])[a] === ','; px(t.path, X, Y, 16, 16); for (let i = 0; i < 4; i++) px(dark(t.path, .14), X + 1 + r() * 13 | 0, Y + 1 + r() * 13 | 0, 2, 1); const ed = theme === 'cruise' ? '#ffd23f' : dark(t.path, .25); if (!e(x, y - 1) && y) px(ed, X, Y, 16, 1); if (!e(x, y + 1) && y < 11) px(ed, X, Y + 15, 16, 1); if (!e(x - 1, y) && x) px(ed, X, Y, 1, 16); if (!e(x + 1, y) && x < 19) px(ed, X + 15, Y, 1, 16); }
      if (ch === '*') for (let i = 0; i < 3; i++) { const a = X + 2 + r() * 10 | 0, b = Y + 2 + r() * 10 | 0, f = t.flower[r() * 3 | 0]; if (theme === 'cruise' || theme === 'ghost') px(f, a, b, 3, 1); else { px(f, a + 1, b, 1, 3); px(f, a, b + 1, 3, 1); px('#fff6c0', a + 1, b + 1); } }
      if (ch === 'o') { px('#b8e4ff', X, Y, 16, 16); px('#d8f2ff', X, Y, 16, 1); px('#ffffff', X + 3 + r() * 5 | 0, Y + 4, 4, 1); px('#9ad0f4', X + 6, Y + 11, 6, 1); }
      if (ch === '~' || ch === '=') { px(t.water, X, Y, 16, 16); const w = (a, b) => '~='.includes((grid[b] || [])[a] || '~'); if (!w(x, y - 1)) { px(dark(t.water, .35), X, Y, 16, 3); px(light(t.water, .6), X, Y + 3, 16, 1); } if (!w(x - 1, y)) px(dark(t.water, .25), X, Y, 1, 16); if (!w(x + 1, y)) px(dark(t.water, .25), X + 15, Y, 1, 16); if (!w(x, y + 1)) px(light(t.water, .5), X, Y + 15, 16, 1); }
      if (ch === '=') { px('#a86a32', X, Y + 1, 16, 14); for (let i = 0; i < 4; i++) px('#7a4a20', X + i * 4, Y + 1, 1, 14); px('#d09050', X, Y + 1, 16, 1); px('#5a3414', X, Y + 15, 16, 1); }
    }));
    return c;
  }
  const statue = (c, f = 0) => pix('statue' + c + f, 34, 34, p => { const s = '#8f93a8', d = '#5d617a', l = '#c0c4d8'; p.rect(d, 3, 27, 28, 6); p.rect(s, 5, 24, 24, 5); p.mirror(() => { p.poly(d, 12, 18, 2, 8, 2, 22, 7, 19, 11, 25); p.poly(l, 11, 8, 7, 0, 15, 5); }); p.ell(s, 17, 20, 8, 8); p.poly(s, 8, 6, 26, 6, 24, 16, 20, 20, 14, 20, 10, 16); p.rect(l, 12, 6, 9, 2); const e = f ? '#ffffff' : c; p.poly(e, 11, 10, 16, 13, 11, 14); p.poly(e, 23, 10, 18, 13, 23, 14); p.rect(d, 13, 17, 8, 1); });
  const door = (c, on = 0) => pix('door' + c + on, 34, 34, p => { p.rect('#3a2448', 1, 2, 32, 31); p.rect('#5a3a6a', 4, 5, 26, 28); p.line('#3a2448', 1, 17, 5, 17, 33); p.mirror(() => { p.poly('#1a1030', 7, 12, 15, 15, 8, 18); p.poly('#ff3b1f', 9, 14, 13, 15, 9, 16); }); for (let i = 0; i < 3; i++) p.ell(i < on ? c : '#1a1030', 9 + i * 8, 25, 2.600, 2.600); for (const x of [3, 9, 15, 21, 27]) p.poly('#1a1030', x, 2, x + 4, 2, x + 2, 9); });
  const shrine = (c, done) => pix('shrine' + c + done, 24, 24, p => { p.rect('#7a7f9a', 3, 17, 18, 6); p.rect('#a8adc8', 5, 14, 14, 4); p.rect('#d4d8ec', 5, 14, 14, 1); p.rect(done ? '#5d617a' : c, 9, 19, 6, 2); });
  const chest = open => pix('chest' + open, 20, 18, p => { p.rect('#8a4f1f', 2, 8, 16, 9); p.rect('#ffd23f', 2, 11, 16, 1); if (open) { p.rect('#3a1f0a', 2, 5, 16, 4); p.rect('#a8652e', 2, 1, 16, 4); } else { p.ell('#a8652e', 10, 8, 8, 5); p.rect('#a8652e', 2, 7, 16, 3); } p.rect('#ffd23f', 8, 9, 4, 4); p.rect(INK, 9, 10, 2, 2); });
  const sign = () => pix('sign', 20, 20, p => { p.rect('#7a4a22', 8, 10, 4, 9); p.rect('#c98a4a', 2, 3, 16, 9); p.rect('#7a4a22', 4, 5, 12, 1); p.rect('#7a4a22', 4, 8, 9, 1); });
  const wheel = () => pix('wheel', 26, 28, p => { p.rect('#7a4a22', 11, 14, 4, 13); p.ell('#a8652e', 13, 11, 9, 9); p.ell('#f0d8a8', 13, 11, 6, 6); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.line('#a8652e', 2, 13, 11, 13 + 11 * Math.cos(a), 11 + 11 * Math.sin(a)); } p.ell('#ffd23f', 13, 11, 2.500, 2.500); });
  // The two cruise ships, side on. big: S.S. Rainbow Queen. small: S.S. Soggy Waffle
  const ship = (big, evil) => pix('ship' + big + evil, big ? 200 : 90, big ? 84 : 56, p => {
    if (big) { const w = evil ? '#8a84a0' : '#ffffff', r = evil ? '#3a1a3a' : '#ff5ad1'; p.poly(r, 2, 52, 198, 48, 184, 80, 18, 80); p.rect('#1e2a5a', 18, 74, 168, 7); p.rect(w, 20, 38, 156, 14); p.rect(w, 30, 27, 132, 11); p.rect(w, 44, 17, 100, 10); for (const [y, a, b] of [[43, 24, 172], [31, 34, 158], [21, 48, 140]]) for (let x = a; x < b; x += 8) p.rect(evil ? '#ff3b1f' : '#3ab0f0', x, y, 4, 4); for (const [x, c] of [[62, '#ff3b5c'], [88, '#ffd91f'], [114, '#3a8dff']]) { p.poly(evil ? '#2a1030' : c, x, 17, x + 3, 3, x + 15, 3, x + 15, 17); p.rect(INK, x + 3, 3, 12, 3); } p.line('#c8d0e8', 1, 176, 48, 176, 22); p.poly(evil ? '#1a0a20' : '#ffd23f', 176, 22, 192, 26, 176, 31); }
    else { p.poly('#e8a53c', 3, 34, 87, 30, 78, 52, 12, 52); for (let x = 16; x < 76; x += 9) for (const y of [37, 44]) p.rect('#a8661a', x, y, 5, 4); p.rect('#ffffff', 20, 20, 42, 13); for (let x = 24; x < 58; x += 9) p.ell('#3ab0f0', x + 2, 26, 2.500, 2.500); p.rect('#ff5ad1', 20, 18, 42, 3); p.poly('#e0314a', 36, 18, 38, 6, 47, 6, 47, 18); p.rect('#ffffff', 38, 10, 9, 3); p.line('#7a4a22', 1.500, 70, 31, 70, 10); p.poly('#ffd23f', 70, 10, 82, 14, 70, 18); p.rect('#8a93a8', 64, 26, 6, 6); }
  });

  // ---- 5 x 7 letters for the big retro words ----
  const GL = {A:'0E11111F111111', B:'1E11111E11111E', C:'0F10101010100F', D:'1E11111111111E', E:'1F10101E10101F', F:'1F10101E101010', G:'0F10101711110F', H:'1111111F111111', I:'0E04040404040E', J:'0702020212120C', K:'11121418141211', L:'1010101010101F', M:'111B1515111111', N:'11191513111111', O:'0E11111111110E', P:'1E11111E101010', Q:'0E11111115120D', R:'1E11111E141211', S:'0F10100E01011E', T:'1F040404040404', U:'1111111111110E', V:'11111111110A04', W:'1111111515150A', X:'11110A040A1111', Y:'11110A04040404', Z:'1F01020408101F',
    0:'0E11131519110E', 1:'040C040404040E', 2:'0E11010204081F', 3:'1F02040201110E', 4:'02060A121F0202', 5:'1F101E0101110E', 6:'0608101E11110E', 7:'1F010204080808', 8:'0E11110E11110E', 9:'0E11110F01020C', '!':'04040404040004', '.':'00000000000004', '?':'0E110102040004', '-':'0000001F000000', "'":'04040800000000', ',':'00000000040408', ':':'00040000000400', '/':'01010204081010', '+':'0004041F040400'};
  function text(g, str, x, y, color = '#ffffff', size = 1, center = false, shadow = INK) {
    str = String(str).toUpperCase().replace(/’/g, "'"); if (center) x = Math.round(x - (str.length * 6 - 1) * size / 2);
    const go = (c, dx, dy) => { [...str].forEach((ch, i) => { const b = GL[ch]; if (!b) return; g.fillStyle = typeof c === 'function' ? c(i) : c; for (let r = 0; r < 7; r++) { const v = parseInt(b.substr(r * 2, 2), 16); for (let k = 0; k < 5; k++) if (v >> 4 - k & 1) g.fillRect(x + dx + (i * 6 + k) * size, y + dy + r * size, size, size); } }); };
    if (shadow) { go(shadow, size, size); if (size > 1) for (const [a, b] of [[-1, 0], [0, -1], [-1, -1], [1, -1], [-1, 1], [1, 1], [1, size + 1], [size + 1, 1]]) go(shadow, a, b); } go(color, 0, 0);
  }
  const url = c => c.url || (c.url = c.toDataURL());
  return {pix, hero, unicorn, dragon, foe, friend, icon, crystal, tree, floor, statue, door, shrine, chest, sign, wheel, ship, text, url, canvas, TH, SKIN, HAIR, DRESS, STYLES, INK, dark, light, setEmperor:b => { W8 = b; }};
})();
