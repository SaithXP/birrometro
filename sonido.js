'use strict';
/* Música y efectos del Wrapped. Se generan en el móvil nota a nota: ni archivos ni derechos de nadie. */
const AU = { c: null, out: null, iv: 0, st: 0, nx: 0, mood: 1 }, STEP = 60 / 112 / 4, hz = n => 440 * 2 ** ((n - 69) / 12), noises = new WeakMap();
function osc(c, o, t, f, d, v, type = 'triangle', to = 0) {
  const a = c.createOscillator(), g = c.createGain(); a.type = type; a.frequency.setValueAtTime(f, t); if (to) a.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); a.connect(g).connect(o); a.start(t); a.stop(t + d + .02);
}
function hiss(c, o, t, d, v, f, type = 'highpass') {
  let b = noises.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; noises.set(c, b); }
  const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(o); s.start(t, Math.random() * .8); s.stop(t + d + .02);
}
const CHORD = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], TUNE = [0, , 2, , 1, , 2, 0, , 2, , 1, 2, , 1, ,], BASS = [0, 3, 6, 8, 11, 14];
/* una semicorchea. mood 0 es la tensión de los juegos; de 1 a 4 se van sumando instrumentos */
function note(c, o, t, s, mood) {
  const i = s % 16, ch = CHORD[(s >> 4) % 4];
  if (!mood) { if (i % 4 === 0) osc(c, o, t, i % 8 ? 900 : 1200, .05, .16, 'square'); if (i % 8 === 0) osc(c, o, t, hz(33), .3, .5, 'triangle'); return; }
  if (i % 4 === 0) osc(c, o, t, 150, .22, .75, 'sine', 44); if (i % 4 === 2) hiss(c, o, t, .05, .2, 8000); else if (i % 2) hiss(c, o, t, .03, .07, 9000); if (i % 8 === 4) hiss(c, o, t, .13, .28, 1700, 'bandpass');
  if (mood > 1 && BASS.includes(i)) osc(c, o, t, hz(ch[0] - 24), .2, .42, 'triangle');
  if (mood > 2 && (i === 2 || i === 6 || i === 10 || i === 13)) ch.forEach(n => osc(c, o, t, hz(n + 12), .16, .075, 'square'));
  if (mood > 3 && TUNE[i] != null) osc(c, o, t, hz(ch[TUNE[i]] + 24), .17, .12, 'triangle');
}
const FX = {
  tap: (c, o, t) => osc(c, o, t, 660, .09, .6), pass: (c, o, t) => { hiss(c, o, t, .22, .9, 1400, 'bandpass'); },
  ok: (c, o, t) => [72, 76, 79, 84].forEach((n, i) => osc(c, o, t + i * .08, hz(n), .28, .34)), no: (c, o, t) => [58, 57, 56, 51].forEach((n, i) => osc(c, o, t + i * .17, hz(n), i > 2 ? .5 : .17, .2, 'sawtooth')),
  roll: (c, o, t) => { for (let i = 0; i < 44; i++) hiss(c, o, t + i * .05, .06, .05 + i * .005, 900, 'bandpass'); hiss(c, o, t + 2.25, .9, .4, 5000); }, win: (c, o, t) => [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => osc(c, o, t + i * .07, hz(n), .5, .24)), pour: (c, o, t) => hiss(c, o, t, .1, .9, 1100 + Math.random() * 500, 'bandpass'),
};
/* los navegadores solo dejan sonar tras un toque: se llama desde el botón que abre el Wrapped o la sala */
function prime() {
  try {
    if (!AU.c) { AU.c = new (window.AudioContext || window.webkitAudioContext)(); const k = AU.c.createDynamicsCompressor(); AU.out = AU.c.createGain(); AU.out.connect(k).connect(AU.c.destination); }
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
$('wrap').addEventListener('close', () => { music(false); AU.c?.suspend?.().catch?.(() => { }); });
document.addEventListener('visibilitychange', () => { if (AU.c && $('wrap').open) (document.hidden ? AU.c.suspend() : AU.c.resume()).catch?.(() => { }); });
