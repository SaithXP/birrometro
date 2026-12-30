'use strict';
/* Música y efectos del Wrapped: una rumba de bar. Se genera en el móvil nota a nota: ni archivos ni derechos de nadie. */
const AU = { c: null, out: null, iv: 0, st: 0, nx: 0, mood: 1 }, STEP = 60 / 106 / 4, hz = n => 440 * 2 ** ((n - 69) / 12), noises = new WeakMap();
function osc(c, o, t, f, d, v, type = 'triangle', to = 0) {
  const a = c.createOscillator(), g = c.createGain(); a.type = type; a.frequency.setValueAtTime(f, t); if (to) a.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); a.connect(g).connect(o); a.start(t); a.stop(t + d + .02);
}
function hiss(c, o, t, d, v, f, type = 'highpass') {
  let b = noises.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; noises.set(c, b); }
  const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(o); s.start(t, Math.random() * .8); s.stop(t + d + .02);
}
/* una cuerda de guitarra: un golpe de ruido que da vueltas y se va apagando (Karplus-Strong) */
const strings = new Map();
function cuerda(c, n) {
  const sr = c.sampleRate, id = n + '|' + sr; let b = strings.get(id); if (b) return b;
  const d = sr / hz(n) - .5, N = Math.floor(d), fr = d - N, len = Math.floor(sr * 1.5), x = new Float32Array(len), dc = .9965 - Math.max(0, n - 52) * .00012, p = Math.floor(N * .22); let lp = 0, was = 0;
  const e = Array.from({ length: N + 1 }, () => lp += .42 * (Math.random() * 2 - 1 - lp)); for (let k = 0; k <= N; k++) x[k] = e[k] - .8 * (k >= p ? e[k - p] : 0);
  for (let k = N + 1; k < len; k++) { const y = (1 - fr) * x[k - N] + fr * x[k - N - 1]; x[k] = dc * .5 * (y + was); was = y; }
  let mx = 0; for (const v of x) mx = Math.max(mx, Math.abs(v)); for (let k = 0; k < len; k++) x[k] *= Math.min(1, k / 40) * Math.min(1, (len - k) / 2000) / mx;
  b = c.createBuffer(1, len, sr); b.copyToChannel(x, 0); strings.set(id, b); return b;
}
/* cada golpe se prepara una vez y se reutiliza: así el móvil solo tiene que reproducirlo */
function taller(c, id, sec, fill) { id += '|' + c.sampleRate; let b = strings.get(id); if (!b) { b = c.createBuffer(1, Math.floor(c.sampleRate * sec), c.sampleRate); fill(b.getChannelData(0), c.sampleRate); strings.set(id, b); } return b; }
function suena(c, o, t, b, v, d) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.setValueAtTime(v, t); if (d) { g.gain.setValueAtTime(v, t + d * .55); g.gain.exponentialRampToValueAtTime(.0001, t + d); } s.connect(g).connect(o); s.start(t); if (d) s.stop(t + d + .02); }
/* ruido por un filtro de banda, con su caída */
function soplo(x, sr, at, d, v, f, q = 1) { const w = 2 * Math.PI * f / sr, a = Math.sin(w) / (2 * q), k = 1 + a; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const n0 = Math.floor(at * sr), n = Math.min(x.length - n0, Math.floor(d * sr)); for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1, y = (a * r - a * x2 + 2 * Math.cos(w) * y1 - (1 - a) * y2) / k; x2 = x1; x1 = r; y2 = y1; y1 = y; x[n0 + i] += y * v * .0001 ** (i / n); } }
const pluck = (c, o, t, n, v, d = 1.3) => suena(c, o, t, cuerda(c, n), v, d);
/* rasgueo: hacia abajo de grave a agudo, hacia arriba al revés */
function strum(c, o, t, ch, v, up, d) {
  const b = taller(c, 'r' + ch.join() + (up ? 'u' : 'd'), 1.3, (x, sr) => (up ? [...ch].reverse().slice(0, 4) : ch).forEach((n, k) => { const y = cuerda(c, n).getChannelData(0), z = Math.floor(k * .008 * sr), g = (up ? .8 : 1) * (1 - k * .05); for (let i = z; i < x.length; i++) x[i] += y[i - z] * g; })); suena(c, o, t, b, v, d);
}
const palma = (c, o, t, v) => { const k = Math.floor(Math.random() * 5); suena(c, o, t, taller(c, 'p' + k, .11, (x, sr) => { const f = 1150 + k * 90; soplo(x, sr, 0, .018, 1, f * 1.2); soplo(x, sr, .011, .09, .95, f); soplo(x, sr, .004, .03, .3, 4200); }), v); };
const cajon = (c, o, t, v, slap) => suena(c, o, t, taller(c, slap ? 'cs' : 'cb', .26, (x, sr) => { let p = 0; const n = x.length; for (let i = 0; i < n; i++) { const u = i / sr; p += 2 * Math.PI * (slap ? 130 + 80 * Math.exp(-u * 40) : 52 + 60 * Math.exp(-u * 22)) / sr; x[i] = Math.sin(p) * (slap ? .5 * Math.exp(-u * 55) : Math.exp(-u * 15)) * Math.min(1, i / 60) * Math.min(1, (n - i) / 500); } if (slap) soplo(x, sr, 0, .11, .9, 2300); else soplo(x, sr, 0, .03, .3, 700); }), v);
const chin = (c, o, t, v, f = 1) => [[2093, .5], [3322, .32], [5120, .16]].forEach(([h, d], k) => osc(c, o, t, h * f, d, v / (k + 1.300), 'sine'));
/* rumba: ocho compases, la cadencia andaluza y vuelta */
const Am = [45, 52, 57, 60, 64], Mi = [40, 47, 52, 56, 59, 64], CHORD = [Am, [43, 50, 55, 59, 62, 67], [41, 48, 53, 57, 60, 65], Mi, Am, [50, 57, 62, 65], [40, 47, 50, 56, 59, 64], Mi];
const TUNE = [[0, 76, 3, 74, 6, 72, 8, 71, 10, 72, 12, 69], [2, 71, 4, 72, 6, 74, 10, 71, 12, 67], [0, 72, 3, 71, 6, 69, 8, 67, 10, 69, 12, 65], [0, 68, 2, 69, 4, 71, 6, 68, 8, 64, 12, 71, 14, 74], [0, 76, 2, 76, 3, 77, 6, 76, 10, 74, 12, 72], [0, 74, 3, 77, 6, 74, 8, 72, 10, 74, 12, 69], [0, 71, 1, 72, 2, 71, 4, 69, 6, 68, 8, 71, 10, 74, 12, 72, 14, 71], [0, 68, 2, 71, 4, 74, 6, 76, 8, 77, 10, 76]];
const RAS = { 0: [1, 0], 3: [.7, 1], 6: [.95, 1], 7: [.5, 0], 8: [.85, 0], 11: [.7, 1], 14: [.9, 1], 15: [.45, 0] }, CLAVE = [0, 3, 6, 10, 12];
/* una semicorchea. mood 0 es la tensión de las preguntas; de 1 a 4 se va animando el bar */
function note(c, o, t, s, mood) {
  const i = s % 16, bar = (s >> 4) % 8, ch = CHORD[bar];
  if (!mood) { if (i === 0 || i === 3) cajon(c, o, t, i ? .3 : .6); if (i % 4 === 0) palma(c, o, t, .16); if (i === 0) pluck(c, o, t, bar % 2 ? 41 : 40, .5); if (i > 7 && i % 2 === 0) pluck(c, o, t, bar % 2 ? 53 : 52, .1 + i * .012, .3); return; }
  const fin = bar === 7 && i > 11; if (fin) strum(c, o, t, ch, .2 + (i - 11) * .035, i % 2, .5); else if (RAS[i]) strum(c, o, t, ch, .23 * RAS[i][0], RAS[i][1], i === 6 || i === 14 ? .22 : .7); else if (i === 4 || i === 12) { strum(c, o, t, ch, .15, 0, .05); hiss(c, o, t, .04, .2, 2600, 'bandpass'); }
  if (CLAVE.includes(i)) palma(c, o, t, mood > 1 ? .5 : .34); if (mood > 2 && i % 4 === 2) palma(c, o, t + .006, .22);
  if (mood > 1) { if (i === 0 || i === 6 || i === 11) cajon(c, o, t, i ? .5 : .75); if (i === 4 || i === 12) cajon(c, o, t, .5, 1); if (mood > 2 && i % 2) hiss(c, o, t, .025, .07, 3000, 'bandpass'); }
  if (mood > 2) { const r = ch[0] < 43 ? ch[0] : ch[0] - 12, b = { 0: r, 6: r + 7, 8: r, 14: r + 7 }[i]; if (b) osc(c, o, t, hz(b), i ? .24 : .34, .42, 'triangle'); }
  if (mood > 3) for (let k = 0; k < TUNE[bar].length; k += 2) if (TUNE[bar][k] === i) { pluck(c, o, t, TUNE[bar][k + 1], .5, .7); pluck(c, o, t + .004, TUNE[bar][k + 1] - 12, .2, .6); }
}
const vivas = (c, o, t, d) => { for (let k = 0; k < d * 46; k++) { const x = Math.random() * d; palma(c, o, t + x, .13 * Math.sin(Math.PI * Math.min(1, (x + .15) / d)) + .02); } };
const FX = {
  tap: (c, o, t) => chin(c, o, t, .3), pass: (c, o, t) => { hiss(c, o, t, .42, .55, 1300, 'bandpass'); for (let k = 0; k < 6; k++) osc(c, o, t + .04 + k * .06, 380 + k * 85, .06, .16, 'sine', 560 + k * 110); },
  ok: (c, o, t) => { [45, 52, 57, 61, 64, 69].forEach((n, k) => pluck(c, o, t + k * .022, n, .5)); chin(c, o, t + .16, .24); chin(c, o, t + .2, .16, 1.12); }, no: (c, o, t) => [53, 52, 47, 40].forEach((n, k) => pluck(c, o, t + k * .17, n, .75, k > 2 ? 1.2 : .2)),
  roll: (c, o, t) => { for (let k = 0; k < 44; k++) cajon(c, o, t + k * .05, .12 + k * .009, k % 3 === 0); chin(c, o, t + 2.25, .4); }, win: (c, o, t) => { [45, 52, 57, 61, 64, 69].forEach((n, k) => pluck(c, o, t + k * .03, n, .5)); chin(c, o, t + .1, .3); chin(c, o, t + .24, .24, .9); chin(c, o, t + .33, .2, 1.1); vivas(c, o, t + .15, 1.6); }, pour: (c, o, t) => hiss(c, o, t, .1, .9, 1100 + Math.random() * 500, 'bandpass'),
};
/* un poco de eco, como en un bar pequeño */
function sala(c, a, z) { const n = Math.floor(c.sampleRate * .55), b = c.createBuffer(2, n, c.sampleRate), v = c.createConvolver(), w = c.createGain(); for (let k = 0; k < 2; k++) { const x = b.getChannelData(k); for (let q = 0; q < n; q++) x[q] = (Math.random() * 2 - 1) * (1 - q / n) ** 4; } v.buffer = b; w.gain.value = .3; a.connect(v).connect(w).connect(z); }
/* los navegadores solo dejan sonar tras un toque: se llama desde el botón que abre el Wrapped o la sala */
function prime() {
  try {
    if (!AU.c) { AU.c = new (window.AudioContext || window.webkitAudioContext)(); const k = AU.c.createDynamicsCompressor(); AU.out = AU.c.createGain(); AU.out.connect(k).connect(AU.c.destination); sala(AU.c, AU.out, k); }
    AU.out.gain.value = S.mute ? 0 : .8; AU.c.resume?.().catch?.(() => { });
  } catch { AU.c = null; }
}
const fx = n => { if (AU.c && !S.mute) try { FX[n](AU.c, AU.out, AU.c.currentTime + .01); } catch { } };
function music(on) {
  clearInterval(AU.iv); AU.iv = 0; if (!on || !AU.c) return; AU.st = 0; AU.nx = AU.c.currentTime + .1;
  AU.iv = setInterval(() => { const c = AU.c; if (c.state !== 'running') { AU.nx = c.currentTime + .1; return; } if (AU.nx < c.currentTime) AU.nx = c.currentTime + .03; while (AU.nx < c.currentTime + .25) { if (!S.mute) note(c, AU.out, AU.nx, AU.st, AU.mood); AU.st++; AU.nx += STEP; } }, 50);
}
const ICON = m => `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/>${m ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4.500 4.500 0 010 6M18.500 6.500a8 8 0 010 11"/>'}</svg>`;
const paintMute = () => { $('wa').innerHTML = ICON(S.mute); $('wa').setAttribute('aria-label', S.mute ? 'Poner sonido' : 'Quitar sonido'); };
$('wa').onclick = () => { S.mute = !S.mute; store(); prime(); paintMute(); }; paintMute();
onClose('wrap', () => { music(false); AU.c?.suspend?.().catch?.(() => { }); });
document.addEventListener('visibilitychange', () => { if (AU.c && $('wrap').open) (document.hidden ? AU.c.suspend() : AU.c.resume()).catch?.(() => { }); });
