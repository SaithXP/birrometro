'use strict';
/* Juegos del Wrapped. Cada móvil guarda sus respuestas: en grupo no hace falta red, se comparan enseñando las pantallas. */
let ANS = {}, SEEN = {}, QS = {};
/* azar con semilla: todos los móviles de la sala sacan las mismas preguntas en el mismo orden */
const dice = seed => { let h = 7; for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 2654435761) >>> 0; return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* opts: textos; good: los que valen (puede haber empate) */
const quiz = (id, q, opts, good, x = '') => { QS[id] = good; return `<div class="play">Pregunta de barra</div><h2>${q}</h2>${x}<div class="qz" data-q="${id}">${opts.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join('')}</div><p class="say" role="status">&nbsp;</p>`; };
const among = (all, good, r, n = 4) => mix([good, ...mix(all.filter(x => x !== good), r).slice(0, n - 1)], r);
/* cuatro cantidades redondas, con la buena en cualquier puesto */
function amounts(n, r) { const nice = v => v < 40 ? Math.round(v) : v < 200 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10, p = Math.floor(r() * 4), a = [0, 1, 2, 3].map(i => nice(n * 1.35 ** (i - p))); return new Set(a).size === 4 && a[0] > 0 ? [a.map(v => 'Unas ' + es(v)), [p]] : null; }
const right = id => ANS[id] != null && QS[id].includes(ANS[id]);
const points = () => { const q = Object.keys(QS); return [q.filter(right).length, q.length]; };

function setup() {
  const z = document.querySelector('#sl .qz'), id = z?.dataset.q;
  if (z) { const mark = () => $$('button', z).forEach((b, i) => b.setAttribute('aria-pressed', ANS[id] === i)); mark(); z.onclick = e => { const b = e.target.closest('button'); if (!b || SEEN[id]) return; ANS[id] = +b.dataset.o; mark(); fx('tap'); if (!SY) reveal(); }; if (SEEN[id]) paintQ(z, id); }
  if ($('tir')) tap();
}
function paintQ(z, id) {
  const B = $$('button', z); B.forEach((b, i) => { b.disabled = true; b.classList.toggle('ok', QS[id].includes(i)); b.classList.toggle('no', ANS[id] === i && !QS[id].includes(i)); });
  const s = document.querySelector('#sl .say'); s.textContent = right(id) ? '¡Eso es!' : ANS[id] == null ? 'Se acabó el tiempo.' : 'Pues no.';
}
function reveal() { const z = document.querySelector('#sl .qz'), id = z?.dataset.q; if (!z || SEEN[id]) return; SEEN[id] = true; paintQ(z, id); fx(right(id) ? 'ok' : 'no'); navigator.vibrate?.(right(id) ? [40, 40, 80] : 200); }

/* tirar la caña: mantener pulsado y soltar en la raya */
const GOAL = 82;
const pourSlide = () => `<div class="play">Detrás de la barra</div><h2>Tira la caña perfecta</h2><p>Mantén pulsado el botón y suelta en la raya. Solo hay un intento.</p><div class="gl"><i></i><u style="bottom:${GOAL}%"></u></div><button class="btn wide amb" id="tir">Mantén pulsado</button><p class="say" role="status">&nbsp;</p>`;
function tap() {
  const b = $('tir'), i = document.querySelector('.gl i'), s = document.querySelector('#sl .say'); let t0 = 0, lv = 0, last = 0;
  const end = () => { b.disabled = true; i.style.height = ANS.cana.lv + '%'; const p = ANS.cana.p; b.textContent = `${p} de 100`; s.textContent = ANS.cana.lv >= 100 ? 'Se ha derramado. Friega tú.' : p > 95 ? 'Tienes futuro detrás de la barra.' : p > 75 ? 'Muy buena mano.' : ANS.cana.lv < GOAL ? 'Te has quedado corto.' : 'Te has pasado.'; };
  if (ANS.cana) return end(); if (SEEN.cana) return;
  const stop = () => { if (!t0) return; t0 = 0; ANS.cana = { lv, p: lv >= 100 ? 0 : Math.max(0, Math.round(100 - Math.abs(lv - GOAL) * 4)) }; end(); fx(ANS.cana.p > 75 ? 'ok' : 'no'); };
  const fill = t => { if (!t0 || !b.isConnected) return; const x = Math.max(0, performance.now() - t0) / 1000; lv = Math.min(100, x * 24 + x * x * 9); i.style.height = lv + '%'; if (t - last > 70) { last = t; fx('pour'); } if (lv >= 100) return stop(); requestAnimationFrame(fill); };
  const go = () => { if (t0 || ANS.cana) return; t0 = performance.now(); requestAnimationFrame(fill); };
  b.onpointerdown = e => { go(); try { b.setPointerCapture(e.pointerId); } catch { } }; b.onpointerup = b.onpointercancel = stop; b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) go(); }; b.onkeyup = stop; b.onblur = stop;
}
const scoreSlide = group => () => { const [a, n] = points(), c = ANS.cana; return `<div class="in ctr"><h2>${group ? 'Levantad los móviles' : a === n ? 'Te conoces al dedillo' : a ? 'Te conoces a medias' : 'No te conoces nada'}</h2><div class="n s">${a} de ${n}</div><h2>${n === 1 ? 'acierto' : 'aciertos'}</h2><p>${c ? `Y tu caña, ${c.p} de 100.` : 'La caña se ha quedado sin tirar.'}${group ? ' Quien menos haya acertado, que cuente un chiste. Si hay empate, decide la caña.' : ''}</p></div>`; };
