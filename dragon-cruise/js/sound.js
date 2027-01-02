// Chip music, sound effects and the reading voice. All sounds are made by code, so there are no sound files.
const Sound = (() => {
  let ac, out, musicOut, timer, song, step, next, on = {music:true, sound:true};
  const N = {c:0, d:2, e:4, f:5, g:7, a:9, b:11}, hz = (t, up = 0) => { const m = t.match(/^([a-g])(#?)(\d)$/); return 440 * 2 ** ((N[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1) + up - 69) / 12); };
  // One word is half a beat. - holds the note, . is a rest.
  const S = {
    sea:[132, 'g4 - c5 - e5 - g5 - e5 - c5 d5 e5 - . . a5 - g5 - e5 - c5 - d5 - e5 d5 g4 - . . g4 - c5 - e5 - g5 - e5 - c5 d5 e5 - . . f5 - e5 - d5 - b4 - c5 - - - c5 - . .',
      'c3 . g3 . c3 . g3 . c3 . g3 . c3 . g3 . f2 . c3 . f2 . c3 . g2 . d3 . g2 . b2 . c3 . g3 . c3 . g3 . a2 . e3 . a2 . e3 . f2 . c3 . g2 . d3 . c3 . g3 . c3 . . .'],
    quest:[144, 'c5 . c5 d5 e5 - g5 - e5 - d5 c5 d5 - g4 - a4 . a4 b4 c5 - e5 - d5 - - - . . g4 a4 c5 . c5 d5 e5 - g5 - a5 - g5 e5 g5 - - - f5 - e5 d5 e5 - c5 - d5 - b4 - c5 - . .',
      'c3 c3 g3 . c3 . g3 . g2 g2 d3 . g2 . d3 . a2 a2 e3 . a2 . e3 . g2 g2 d3 . g2 . b2 . c3 c3 g3 . c3 . g3 . f2 f2 c3 . f2 . c3 . f2 f2 c3 . a2 . e3 . g2 . b2 . c3 . . .'],
    sand:[120, 'e5 - f5 e5 d#5 - e5 - b4 - . . c5 b4 a4 b4 c5 - b4 a4 g#4 - a4 b4 e4 - - - . . . . e5 - f5 e5 d#5 - e5 - a5 - g#5 - f5 e5 d5 c5 b4 - c5 d5 c5 b4 a4 g#4 a4 - - - . . . .',
      'a2 . e3 . a2 a2 e3 . a2 . e3 . a2 a2 e3 . d3 . a3 . d3 d3 a3 . e2 . b2 . e2 e2 g#2 . a2 . e3 . a2 a2 e3 . d3 . a3 . d3 d3 a3 . e3 . b3 . e3 . g#3 . a2 . e3 . a2 . . .'],
    spooky:[104, 'a4 - - c5 b4 - - . g#4 - - b4 a4 - - . e5 - - d#5 e5 - - . d5 c5 b4 a4 g#4 - - . a4 - - c5 b4 - - . g#4 - - b4 e5 - - . f5 - e5 - d5 - c5 - b4 - g#4 - a4 - - .',
      'a2 . . e3 . . a2 . e2 . . b2 . . e2 . c3 . . g3 . . c3 . e2 . . b2 . . g#2 . a2 . . e3 . . a2 . e2 . . b2 . . e2 . d3 . . a3 . . d3 . e2 . . b2 . . a2 .'],
    boss:[172, 'e5 e5 . e5 . g5 - e5 a#4 a#4 . a#4 . c5 - b4 e5 e5 . e5 . g5 - a5 a#5 - a5 - g5 - f#5 - e5 e5 . e5 . g5 - e5 b5 - a5 - g5 - f#5 - g5 f#5 e5 d#5 e5 - b4 - e5 - . . d#5 - . .',
      'e2 e2 e3 e2 e2 e2 e3 e2 a#2 a#2 a#3 a#2 a#2 a#2 b2 b2 e2 e2 e3 e2 e2 e2 e3 e2 a#2 a#2 a#3 a#2 b2 b2 b3 b2 e2 e2 e3 e2 e2 e2 e3 e2 c3 c3 c3 c3 a2 a2 a2 a2 e2 e2 e3 e2 e2 e2 e3 e2 b2 b2 b3 b2 b2 b2 b2 b2'],
    think:[96, 'c5 . e5 . g5 . e5 . a4 . c5 . e5 . . . f4 . a4 . c5 . a4 . g4 . b4 . d5 . . .', 'c3 . . . g3 . . . a2 . . . e3 . . . f2 . . . c3 . . . g2 . . . b2 . . .'],
    win:[150, 'c5 c5 c5 c5 - - g#4 - a#4 - c5 - a#4 c5 - - - - . . . . . . c5 d5 e5 f5 g5 - c6 - g5 - e5 - g5 - - -', 'c3 . c3 . c3 . g#2 . a#2 . c3 . . c3 c3 . c3 . . . . . . . f2 . g2 . c3 . c3 . c3 . g3 . c3 . . .'],
  };
  const TUNE = {title:['sea', 0], deck:['sea', 0], rose:['quest', 0], dune:['sand', 0], beach:['sea', 5, 168], jungle:['sand', -4, 112], ice:['spooky', 7, 132], ghost:['spooky', 0], lava:['boss', -3, 132], cruise:['quest', 3, 160], boss:['boss', 0], final:['boss', 2, 188], think:['think', 0], win:['win', 0]};

  function start() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); } catch (e) { return; }
      out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); musicOut = ac.createGain(); musicOut.gain.value = .3; musicOut.connect(out); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function tone(type, f, t, len, vol, to = out, f2) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + .02);
  }
  let noiseBuf;
  function noise(t, len, vol, freq, freq2, to = out) {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; q.type = 'lowpass'; q.frequency.setValueAtTime(freq, t); q.frequency.exponentialRampToValueAtTime(freq2 || freq, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(q); q.connect(g); g.connect(to); s.start(t); s.stop(t + len);
  }
  function tick() {
    if (!ac || ac.state !== 'running' || !song || !on.music) return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const i = step % song.len, play = (line, type, vol, up) => { const t = line[i % line.length]; if (!/^[a-g]/.test(t)) return; let n = 1; while (line[(i + n) % line.length] === '-' && n < 8) n++; tone(type, hz(t, up), next, song.beat * n * .95, vol, musicOut); };
      play(song.a, 'square', .22, song.up); play(song.b, 'triangle', .6, song.up); if (song.echo && i % 2 === 0) noise(next, .04, i % 8 === 4 ? .22 : .1, 6000, 3000, musicOut);
      next += song.beat; step++; if (song.once && step >= song.len) { song = null; break; }
    }
  }
  function music(name) {
    if (!name) { song = null; return; } if (song && song.name === name) return;
    const [key, up, tempo] = TUNE[name], [t, a, b] = S[key], A = a.split(' '), B = b.split(' ');
    song = {name, up, a:A, b:B, len:A.length, beat:30 / (tempo || t), once:name === 'win', echo:name !== 'think'}; step = 0; next = 0; if (!timer) timer = setInterval(tick, 60);
  }
  const FX = {
    step(t) { tone('square', 180, t, .03, .04); }, blip(t) { tone('square', 520 + Math.random() * 120, t, .035, .07); }, tap(t) { tone('square', 660, t, .05, .12); },
    shoot(t) { tone('square', 900, t, .12, .12, out, 1800); }, pop(t) { noise(t, .15, .3, 3000, 400); tone('square', 400, t, .15, .15, out, 90); }, bonk(t) { tone('triangle', 220, t, .18, .5, out, 70); },
    star(t) { tone('square', 988, t, .07, .12); tone('square', 1319, t + .07, .18, .12); }, item(t) { [523, 659, 784, 1047].forEach((f, i) => tone('square', f, t + i * .08, .16, .15)); },
    good(t) { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('square', f, t + i * .09, .22, .15); tone('triangle', f / 2, t + i * .09, .25, .3); }); }, miss(t) { tone('triangle', 330, t, .14, .4, out, 290); tone('triangle', 262, t + .15, .25, .4, out, 220); },
    door(t) { noise(t, .7, .5, 300, 80); tone('square', 110, t, .5, .12, out, 220); }, warn(t) { tone('square', 740, t, .07, .07); }, fire(t) { noise(t, .35, .28, 1800, 200); }, boom(t) { noise(t, .6, .6, 900, 60); tone('triangle', 120, t, .5, .5, out, 30); },
    roar(t) { noise(t, 1.5, .8, 700, 90); tone('sawtooth', 95, t, 1.5, .35, out, 38); tone('sawtooth', 142, t + .05, 1.3, .25, out, 50); tone('square', 61, t, 1.6, .2, out, 30); },
    zap(t) { noise(t, .25, .5, 8000, 900); tone('sawtooth', 1200, t, .2, .15, out, 90); }, beam(t) { [0, 1, 2, 3, 4, 5, 6].forEach(i => tone('square', 440 * 2 ** (i * 2 / 12), t + i * .07, .4, .1, out, 880 * 2 ** (i * 2 / 12))); }, splash(t) { noise(t, .4, .4, 2500, 300); },
  };
  const fx = name => { if (on.sound && ac && ac.state === 'running') FX[name](ac.currentTime); };
  // Reading aloud uses the device's own voice
  function say(text) {
    const v = window.speechSynthesis; if (!v) return false; v.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/²/g, ' squared ').replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/…/g, ', ').replace(/\*/g, '')); u.lang = 'en-US'; u.rate = .92; v.speak(u); return true;
  }
  const hush = () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); };
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend(); hush(); } else ac.resume().catch(() => {}); });
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, start, true);
  return {music, fx, say, hush, on};
})();
