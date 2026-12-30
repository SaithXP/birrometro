'use strict';
/* ---------- utilidades ---------- */
const $ = i => document.getElementById(i), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const es = (n, d = 0) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
const lit = ml => { const l = ml / 1000; return es(l, l < 100 && ml % 1000 ? 1 : 0) + ' L'; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const MN = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const WD = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const cer = n => `${es(n)} ${n === 1 ? 'cerveza' : 'cervezas'}`;
const eur = c => { c = Math.round(c); return es(c / 100, c % 100 ? 2 : 0) + ' €'; };
const cents = v => num(parseFloat(String(v).replace(/[^\d.,]/g, '').replace(',', '.')) * 100, 0, 1e5);
const spent = b => b.pg ?? (b.p || 0) * b.q;
const dkey = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
const APP = window.Android; // solo existe dentro del APK
const barra = c => { document.querySelector('meta[name=theme-color]').content = c; APP?.barra(c); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DISP = "'Alfa Slab One',Rockwell,'Roboto Slab',Georgia,serif", fonts = () => Promise.all([`400 40px ${DISP}`, "700 40px 'Oleo Script'", "700 40px 'Cabin Sketch'"].map(f => document.fonts?.load(f, '0aé'))).catch(() => { });
const VASO = 5000; // mililitros que caben en el vaso del juego

/* ---------- tipos: nombre, plural, ml, dibujo, personalidad ---------- */
/* dibujos por capas: color, sombra a la derecha, brillo a la izquierda */
const SH = 'fill="#21150f" fill-opacity=".2" stroke="none"', HL = 'stroke="#fff" stroke-opacity=".75" stroke-width="2.2"', BEER = '#F7AB00', FOAM = '#FFF6E0';
const bottle = (w, y, v) => { const n = w * .54, a = 20 - n / 2, b = 20 - w / 2, h = 34 - y, l = y + 19 + h * .24, q = `M${a} ${y}h${n}v11q0 4 ${(w - n) / 2} 8v${50 - y - 19}q0 3-3 3H${b + 3}q-3 0-3-3V${y + 19}q${(w - n) / 2}-4 ${(w - n) / 2}-8z`; return `<path d="${q}" fill="${v}"/><path d="M${20 + n * .18} ${y}h${n * .32}v11q0 4 ${(w - n) / 2} 8v${50 - y - 19}q0 3-3 3h-${w * .16}q3 0 3-3V${y + 19}q0-3-${w * .12}-8z" ${SH}/><path d="M${b} ${l}h${w}v${h * .47}H${b}z" fill="${FOAM}"/><path d="M${b + 1.2} ${l + h * .17}h${w - 2.4}v${h * .14}H${b + 1.2}z" fill="#C5301C" stroke="none"/><path d="M${b + 3.600} ${y + 21}v${Math.max(1, l - y - 24)}M${a + 2.700} ${y + 6}v4" ${HL}/><path d="M${a - 1.200} ${y - 1.500}h${n + 2.400}v4.500h-${n + 2.400}z" fill="#F7AB00"/>`; };
const foam = (t, y) => `<path d="M${20 - t / 2} ${y + 7}V${y + 1}q-1.500-5 3.500-5 1.500-4 ${t * .28}-2.500 ${t * .16}-3 ${t * .32} 0 6-1 5 4 3 1 1.200 3.500v6q-3 2.500-${t / 4} 1t-${t / 4} 0-${t / 4} .5-${t / 4 - .8}-1z" fill="${FOAM}"/>`;
const glass = (t, b, y) => `<path d="M${20 - t / 2} ${y}h${t}L${20 + b / 2} 53H${20 - b / 2}z" fill="${BEER}"/><path d="M${20 + t * .2} ${y}h${t * .3}L${20 + b / 2} 53h-${b * .28}z" ${SH}/><path d="M${20 - t / 2 + 4} ${y + 13}L${20 - b / 2 + 3.700} 46" ${HL}/>${foam(t, y)}`;
const can = (w, y, v) => { const x = 20 - w / 2, h = 49 - y; return `<path d="M${x + 2} ${y}h${w - 4}l2 4v${h - 4}l-2 4H${x + 2}l-2-4V${y + 4}z" fill="${v}"/><path d="M${x} ${y + h * .42}l${w}-${h * .16}v${h * .34}l-${w} ${h * .16}z" fill="${FOAM}" stroke="none"/><path d="M${20 + w * .22} ${y}h${w * .28 - 2}l2 4v${h - 4}l-2 4h-${w * .28 - 2}z" ${SH}/><path d="M${x + 2} ${y}h${w - 4}l2 4H${x}z" fill="#DDE3E6"/><path d="M${x + 4} ${y + 9}v${h - 15}" ${HL}/><path d="M${x} ${y + 4}h${w}"/>`; };
const VE = '#1F7A4A', MA = '#8A4B16';
const K = {
  cana: ['Caña', 'Cañas', 200, glass(17, 13, 27), 'De caña en caña'],
  botellin: ['Botellín', 'Botellines', 200, bottle(16, 18, MA), 'Botellinero'],
  tercio: ['Tercio', 'Tercios', 330, bottle(18, 6, VE), 'Terciopelo'],
  lata: ['Lata', 'Latas', 330, can(20, 21, '#C5301C'), 'Dar la lata'],
  copa: ['Copa', 'Copas', 250, '<path d="M20 34v18"/><path d="M9 12h22q0 21-11 22Q9 33 9 12z" fill="#F7AB00"/><path d="M25 12h6q0 18-9 21.500 4-6 3-21.500z" ' + SH + '/><path d="M13 21q.5 5 3 7.500" ' + HL + '/>' + foam(22, 12) + '<path d="M12 53q1-3 8-3t8 3z" fill="#DDE3E6"/>', 'Copa y puro'],
  doble: ['Doble', 'Dobles', 400, glass(21, 15, 11), 'Doble o nada'],
  jarra: ['Jarra', 'Jarras', 500, '<path d="M27 21h5q4 0 4 4v12q0 4-4 4h-5" stroke-width="6.500"/><path d="M27 21h5q4 0 4 4v12q0 4-4 4h-5" stroke="#DDEBE6" stroke-width="2.200"/><path d="M6 13h21v37q0 3-3 3H9q-3 0-3-3z" fill="#F7AB00"/><path d="M20.500 13H27v37q0 3-3 3h-5q1.500 0 1.500-3z" ' + SH + '/><path d="M10.500 26v20M16 27v18" ' + HL + '/><g transform="translate(-3.500 0)">' + foam(21, 13) + '</g>', 'Jarra y pedal'],
  pinta: ['Pinta', 'Pintas', 568, '<path d="M8 8h24q-1 11-4 18l-1 27H13l-1-27Q9 19 8 8z" fill="#F7AB00"/><path d="M25 8h7q-1 11-4 18l-1 27h-5l1-27q2-7 2-18z" ' + SH + '/><path d="M12.500 19q.7 4 3 8l.5 18" ' + HL + '/>' + foam(24, 8), 'Pintoresco'],
  yonkilata: ['Yonkilata', 'Yonkilatas', 500, can(20, 8, '#1B4A98'), 'Medio litro de fe'],
  litrona: ['Litrona', 'Litronas', 1000, bottle(24, 4, MA), 'Alma de parque'],
  otra: ['Otra', 'Otras', 330, glass(22, 18, 20) + '<path d="M16.500 32q0-4 3.500-4t3.500 3.500q0 2-3.500 4.500M20 42v.1" stroke-width="3"/>', 'Inclasificable'],
};
const draw = (k, i = 0) => `<svg viewBox="0 0 40 56" style="--i:${i}" aria-hidden="true" fill="none" stroke="#21150F" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${K[k][3]}</svg>`;
const kn = (k, n = 1) => K[k][n === 1 ? 0 : 1];
const BRANDS = ['Mahou', 'Estrella Galicia', 'Cruzcampo', 'San Miguel', 'Estrella Damm', 'Amstel', 'Heineken', 'Alhambra', 'Ámbar', '1906', 'El Águila', 'Super Bock', 'Victoria', 'Desperados', 'Voll-Damm', 'Moritz', 'Keler', 'Guinness', 'Paulaner', 'Budweiser', 'Coronita', 'Leffe'];

/* ---------- datos guardados ---------- */
const KEY = 'birrometro';
let S = { me: { id: uid(), name: '' }, beers: [], pals: {}, sites: {} };
let SANE = false; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.me) { S = { ...S, ...s }; SANE = Array.isArray(S.beers); } } catch { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); foto(); return true; } catch { toast('No queda sitio para guardar. Haz una copia desde Ajustes.'); return false; } };
const txt = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const num = (v, a, b, d = 0) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const cleanBeer = b => {
  if (!b || typeof b !== 'object' || !Number.isFinite(b.t) || Math.abs(b.t) > 8e14) return null;
  const k = Object.hasOwn(K, b.k) ? b.k : 'otra';
  return { id: txt(b.id, 40) || uid(), t: b.t, q: num(b.q, 1, 99, 1), k, ml: num(b.ml, 50, 5000, K[k][2]), b: txt(b.b, 40), s: txt(b.s, 50), w: txt(b.w, 60), n: txt(b.n, 100), r: num(b.r, 0, 5), p: num(b.p, 0, 1e5), ...(Number.isFinite(b.pg) ? { pg: num(b.pg, 0, 1e7) } : {}), ...(b.g ? { g: txt(b.g, 12) } : {}), ...(b.f ? { f: 1 } : {}), ...(b.nd ? { nd: 1 } : {}) };
};

/* ---------- widget de Android ---------- */
/* el widget enseña esta foto de los datos y guarda aparte lo que se apunta desde él, hasta que se abre la app */
function foto() { try { APP?.widget?.(JSON.stringify({ y: now(), n: S.beers.reduce((a, b) => a + (new Date(b.t).getFullYear() === now() ? b.q : 0), 0), u: usual().slice(0, 2).map(b => ({ k: b.k, ml: b.ml, b: b.b, t: b.b || kn(b.k), s: b.b ? kn(b.k) : '' })) })); } catch { } }
function recoger() {
  let a; try { a = JSON.parse(APP.pendientes()); } catch { return; } if (!Array.isArray(a) || !a.length) return;
  const old = S.beers, ids = new Set(old.map(b => b.id)); S.beers = [...old]; let n = 0;
  for (const x of a) { const b = cleanBeer(x); if (!b || ids.has(b.id)) continue; const l = S.beers.filter(o => !o.nd && o.t <= b.t).sort((p, q) => q.t - p.t)[0]; if (l && b.t - l.t < 6 * 36e5) { b.s = l.s; b.w = l.w; } b.p = price(b.k, b.ml, b.b, b.s); S.beers.push(b); n++; }
  if (n && !store()) { S.beers = old; return; } APP.apuntadas(a.length); if (n) { render(); toast(`${cer(n)} desde el widget`); }
}

/* Todas las cuentas de un año salen de aquí */
const topOf = o => Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
function calc(y) {
  const B = S.beers.filter(b => new Date(b.t).getFullYear() === y), r = { y, B, n: 0, l: 0, m: Array(12).fill(0), wd: Array(7).fill(0), dated: 0 };
  const b = {}, k = {}, s = {}, d = {}, w = {}; let tall = 0;
  for (const x of B) {
    const D = new Date(x.t); r.n += x.q; r.l += x.q * x.ml; r.m[D.getMonth()] += x.q;
    if (x.b) b[x.b] = (b[x.b] || 0) + x.q; k[x.k] = (k[x.k] || 0) + x.q; if (x.s) s[x.s] = (s[x.s] || 0) + x.q; if (x.w) w[x.w] = (w[x.w] || 0) + x.q;
    if (!x.nd) { r.dated += x.q; r.wd[(D.getDay() + 6) % 7] += x.q; d[dkey(x.t)] = (d[dkey(x.t)] || 0) + x.q; }
    if (x.k === 'tercio') tall += x.q * .23; if (x.k === 'botellin') tall += x.q * .18; if (x.k === 'litrona') tall += x.q * .29;
  }
  const sites = new Map(); for (const v of [...Object.keys(s), ...(S.sites[y] || [])]) sites.set(v.toLowerCase(), v);
  return Object.assign(r, { b: topOf(b), k: topOf(k), s: topOf(s), w: topOf(w), d: topOf(d), sites: [...sites.values()], tall, best: r.m.indexOf(Math.max(...r.m)) });
}
const now = () => new Date().getFullYear();
/* El Wrapped de un año está oculto hasta que el dueño de la app añade ese año a wrapped.json, en GitHub.
   Entrar en una sala también lo abre, por si ese móvil no tiene conexión. */
const REMOTE = (APP ? 'https://saithxp.github.io/birrometro/' : '') + 'wrapped.json';
const wrapOpen = y => (S.open || [2025]).includes(y) || (S.room || []).includes(y);
const vnum = v => { const [a, b] = String(v).split('.').map(Number); return a * 1000 + (b || 0) || 0; };
let asked = 0, newer = false;
async function askOpen() {
  if (Date.now() - asked < 3e5) return; asked = Date.now();
  try {
    const d = await (await fetch(REMOTE + '?' + Date.now(), { cache: 'no-store' })).json(); if (!Array.isArray(d.abiertos)) return;
    const a = d.abiertos.map(Number).filter(y => y > 2000 && y < 2100), fresh = a.filter(y => !wrapOpen(y) && calc(y).n); S.open = a; store(); newer = !!APP?.actualizar && vnum(d.version) > vnum(APP.version()); render();
    if (fresh.length) { toast(`Ya puedes ver tu Wrapped ${fresh.at(-1)}`); navigator.vibrate?.([60, 60, 60, 60, 160]); }
  } catch { asked = 0; }
}
/* el Wrapped que toca enseñar: el de este año si está abierto; en enero y febrero, el del año pasado */
const wyear = () => { const y = now(), w = wrapOpen(y) ? y : new Date().getMonth() < 2 ? y - 1 : 0; return w && wrapOpen(w) && calc(w).n ? w : 0; };

/* ---------- cambio de año ---------- */
/* No se borra nada: el vaso cuenta solo el año en curso y los anteriores se quedan guardados */
const past = () => [...new Set(S.beers.map(b => new Date(b.t).getFullYear()))].filter(y => y < now()).sort((a, b) => b - a);
function newYear() {
  const y = now(); if (!S.yr) { S.yr = S.beers.some(b => new Date(b.t).getFullYear() >= y) ? y : past()[0] ?? y; store(); } if (S.yr === y) return; if (document.querySelector('dialog[open]')) return; // con algo abierto, espera
  const old = S.yr, c = calc(old); S.yr = y; Yr = y; mon = new Date().getMonth(); day = 0; lastMl = yearMl(); store(); go('home'); if (y < old || !c.n) return;
  $('nyt').textContent = `¡Feliz ${y}!`; $('nyp').textContent = `El vaso vuelve a cero. Tu ${old} queda guardado: ${cer(c.n)}, ${lit(c.l)}.`; $('nyb').textContent = `Empezar ${y}`; $('nys').textContent = `Ver mi ${old}`; $('nys').onclick = () => { $('ny').close(); seeYear(old); }; $('ny').showModal();
}
function seeYear(y) { const c = calc(y); go('cal'); Yr = y; day = 0; mon = Math.max(0, c.m.findLastIndex ? c.m.findLastIndex(v => v) : 11 - [...c.m].reverse().findIndex(v => v)); render(); $('cal').scrollTop = 0; }
function openYears() {
  const Y = [now(), ...past()], C = Y.map(calc), mx = Math.max(1, ...C.map(c => c.n));
  $('ysl').innerHTML = Y.map((y, i) => `<button data-y="${y}">${mini(C[i].n / mx * .92)}<span><b>${y}</b><small>${C[i].n ? `${cer(C[i].n)}, ${lit(C[i].l)}` : 'Ninguna todavía'}${i ? '' : '. En curso'}</small></span><strong aria-hidden="true">›</strong></button>`).join('');
  $('ysl').onclick = e => { const b = e.target.closest('[data-y]'); if (b) { $('ys').close(); seeYear(+b.dataset.y); } }; $('ys').showModal();
}
let Yr = now(), mon = new Date().getMonth(), day = 0, per = 'y', tab = 'home', metric = 'c', rival = '';
const years = () => { const a = new Set([now(), ...S.beers.map(b => new Date(b.t).getFullYear())]); for (const p of Object.values(S.pals)) p.ys.forEach(x => a.add(x.y)); return [...a].sort(); };

/* Al cerrar una ventana se limpia en el acto: el aviso del navegador puede llegar casi un segundo después, con la música aún sonando */
function onClose(id, f) {
  const d = $(id), run = d.end ??= []; run.push(f); if (run.length > 1) return; const c = d.close.bind(d), all = () => run.forEach(x => x());
  d.close = () => { if (d.open) { c(); all(); } }; d.addEventListener('close', () => { if (!d.open) all(); });
}

/* ---------- aviso ---------- */
let tt; function toast(m, undo) { const T = $('toast'), b = T.lastElementChild; T.firstElementChild.textContent = m; b.hidden = !undo; b.onclick = () => { T.hidden = true; undo?.(); }; T.hidden = false; try { T.hidePopover(); T.showPopover(); } catch { } clearTimeout(tt); tt = setTimeout(() => T.hidden = true, undo ? 6000 : 4000); }

/* ---------- el vaso ---------- */
const G = { N: 36, h: new Float32Array(36), v: new Float32Array(36), lv: 0, to: 0, pour: 0, bub: [], drop: [], label: 0, num: 0, pop: 0, run: 0, t: 0 };
const yearMl = () => S.beers.reduce((a, b) => a + (new Date(b.t).getFullYear() === now() ? b.q * b.ml : 0), 0);
let lastMl = 0;
/* un paso de física, siempre a 60 por segundo aunque la pantalla vaya más lenta o más rápida */
function tick() {
  const { h, v, N } = G; G.t++; G.pop *= .93; const gap = G.label - G.num; G.num = Math.abs(gap) < 1.2 ? G.label : G.num + gap * .1;
  G.lv += Math.max(-.02, Math.min(.011, (G.to - G.lv) * .06));
  if (G.pour > 0) { G.pour--; v[17] += 1.5; v[18] += 1.5; v[12] -= .7; v[23] -= .7; }
  for (let i = 0; i < N; i++) { v[i] += -.018 * h[i] + .16 * ((h[i - 1] ?? h[i]) + (h[i + 1] ?? h[i]) - 2 * h[i]); v[i] *= .965; }
  for (let i = 0; i < N; i++) h[i] = Math.max(-26, Math.min(26, h[i] + v[i]));
  if (G.lv > .002 && G.bub.length < 26 && Math.random() < .16) G.bub.push({ x: (Math.random() - .5) * .86, y: 0, r: 1.5 + Math.random() * 4, s: .5 + Math.random() * 1.1 });
  for (const b of G.bub) { b.y += b.s; b.x += Math.sin(G.t * .05 + b.r * 9) * .0015; }
  for (const d of G.drop) { d.x += d.vx; d.y += d.vy; d.vy += .0007; } G.drop = G.drop.filter(d => d.y < 1.1);
  if (G.full && !G.wait && G.lv > .97) {
    for (let i = 0; i < 60; i++) G.drop.push({ x: .2 + Math.random() * .6, y: .14, vx: (Math.random() - .5) * .014, vy: -.008 - Math.random() * .016, r: 3 + Math.random() * 6, c: Math.random() < .5 ? '#FFF6E0' : '#F7AB00' });
    G.wait = 60; G.pour = 0; toast(G.full.n === 1 ? "¡Primer vaso lleno del año!" : `¡Vaso lleno! Ya van ${G.full.n} este año`); navigator.vibrate?.([60, 50, 120]);
  } else if (G.wait && !--G.wait) { G.to = G.full.lv; G.full = null; }
}
function pourTo(ml, animate) {
  const lv = ml % VASO / VASO, full = Math.floor(ml / VASO) > Math.floor(lastMl / VASO), more = ml > lastMl; lastMl = ml; G.full = null; G.wait = 0;
  if (!animate || calm) { G.to = lv; if (calm) G.lv = lv; }
  else if (full) { G.pour = 150; G.to = 1; G.full = { lv, n: Math.floor(ml / VASO) };
  } else { G.to = lv; if (more) { G.pour = 55; navigator.vibrate?.(35); } }
  if (calm) frame();
}
const cv = $('cv'), cx = cv.getContext('2d');
/* siempre las mismas gotas de vaho en el cristal */
const DEW = Array.from({ length: 34 }, (_, i) => { const r = n => (Math.sin(i * 91.7 + n * 37.3) * 43758.5 % 1 + 1) % 1; return [r(1) * .92 - .46, r(2), 1 + r(3) * 2.3]; });
function frame() {
  const W = cv.clientWidth, H = cv.clientHeight, dp = Math.min(3, devicePixelRatio || 1); if (!W || !H) return;
  if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
  cx.setTransform(dp, 0, 0, dp, 0, 0); cx.clearRect(0, 0, W, H); cx.lineJoin = cx.lineCap = 'round';
  const tp = H * .11, bt = H - 17, gh = bt - tp, tw = Math.min(W * .66, gh * .8), bw = tw * .9, mx = W / 2 - tw * .11, wl = tw * .045, gb = gh * .075, TAU = 7, ell = tw * .045;
  const L = y => { const k = (y - tp) / gh; return (tw + (bw - tw) * k) / 2; }, hg = (a, x0, x1) => { const g = cx.createLinearGradient(x0, 0, x1, 0); a.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  const { h, N } = G, fl = bt - gb, sy = fl - (gh * .86) * G.lv, X = i => mx - tw / 2 + tw * i / (N - 1), Sy = i => sy - h[i] + (calm ? 0 : Math.sin(G.t * .035 + i * .28) * 2.2);
  /* vaso: boca en elipse, culo redondeado */
  const shape = (d, b) => { const t = tw / 2 - d, u = bw / 2 - d, r = Math.max(6, 20 - d); cx.beginPath(); cx.moveTo(mx - t, tp); cx.ellipse(mx, tp, t, ell, 0, Math.PI, 0, true); cx.lineTo(mx + u, b - r); cx.quadraticCurveTo(mx + u, b, mx + u - r, b + 1); cx.quadraticCurveTo(mx, b + ell * .8, mx - u + r, b + 1); cx.quadraticCurveTo(mx - u, b, mx - u, b - r); cx.closePath(); };
  /* sombra y posavasos */
  cx.fillStyle = '#1a0a0299'; cx.beginPath(); cx.ellipse(mx + 6, bt + 7, bw * .74, 10, 0, 0, TAU); cx.fill();
  cx.fillStyle = '#b9a57a'; cx.beginPath(); cx.ellipse(mx, bt + 5, bw * .65, 9.500, 0, 0, TAU); cx.fill(); cx.fillStyle = '#FFF6E0'; cx.beginPath(); cx.ellipse(mx, bt + 2.500, bw * .65, 9.500, 0, 0, TAU); cx.fill(); cx.strokeStyle = '#C5301C'; cx.lineWidth = 2.500; cx.beginPath(); cx.ellipse(mx, bt + 2.500, bw * .61, 7.500, 0, 0, TAU); cx.stroke();
  /* asa: tubo de vidrio */
  const hx = mx + L(tp + gh * .3) - 5, hw = tw * .3, asa = d => { const a = tp + gh * .2, b = tp + gh * .72; cx.beginPath(); cx.moveTo(hx, a); cx.lineTo(hx + hw * .5, a); cx.quadraticCurveTo(hx + hw, a, hx + hw, a + gh * .14); cx.lineTo(hx + hw * .95, b - gh * .16); cx.quadraticCurveTo(hx + hw * .9, b, hx + hw * .45, b); cx.lineTo(hx - 4, b); }, tk = Math.max(17, tw * .115);
  asa(); cx.strokeStyle = '#06231c80'; cx.lineWidth = tk + 5; cx.stroke(); cx.strokeStyle = '#dff3ea'; cx.lineWidth = tk + 1; cx.stroke(); cx.strokeStyle = '#6fa593'; cx.lineWidth = tk * .72; cx.stroke(); cx.strokeStyle = '#a9d0c0'; cx.lineWidth = tk * .4; cx.stroke();
  cx.save(); cx.translate(-tk * .2, -tk * .22); asa(); cx.strokeStyle = '#ffffffd9'; cx.lineWidth = tk * .13; cx.stroke(); cx.restore();
  /* pared de vidrio */
  shape(0, bt); cx.fillStyle = hg([[0, '#e4f5ee'], [.05, '#86b3a3'], [.12, '#b9dace66'], [.5, '#cfe9df3d'], [.88, '#a5cbbd66'], [.95, '#6d9c8b'], [1, '#d6eee4']], mx - tw / 2, mx + tw / 2); cx.fill();
  /* por dentro */
  cx.save(); shape(wl, fl); cx.clip(); cx.fillStyle = '#0b3a2f40'; cx.fillRect(0, 0, W, H);
  if (G.pour > 0) { const sw = 17 + Math.sin(G.t * .6) * 2; cx.fillStyle = hg([[0, '#D98200'], [.4, '#FFD36B'], [1, '#D98200']], mx - sw / 2, mx + sw / 2); cx.fillRect(mx - sw / 2, 0, sw, Math.max(0, sy + 10)); }
  if (G.lv > .002) {
    cx.beginPath(); cx.moveTo(X(0), bt + 9); for (let i = 0; i < N; i++) cx.lineTo(X(i), Sy(i)); cx.lineTo(X(N - 1), bt + 9); cx.closePath(); cx.fillStyle = hg([[0, '#A85400'], [.13, '#E08A00'], [.36, '#FFBE2E'], [.5, '#FFD15C'], [.66, '#FBB01A'], [.88, '#D98200'], [1, '#9C4D00']], mx - tw / 2, mx + tw / 2); cx.fill();
    const lz = cx.createLinearGradient(0, sy, 0, fl); lz.addColorStop(0, '#fff3c44d'); lz.addColorStop(.35, '#fff3c400'); lz.addColorStop(1, '#7a35004d'); cx.fillStyle = lz; cx.fillRect(mx - tw / 2, sy, tw, fl - sy + 12);
    G.bub = G.bub.filter(b => fl - 4 - b.y > sy + 8); for (const b of G.bub) { const x = mx + b.x * bw * .94, y = fl - 4 - b.y; cx.fillStyle = '#fff2c466'; cx.beginPath(); cx.arc(x, y, b.r, 0, TAU); cx.fill(); cx.fillStyle = '#ffffffd9'; cx.beginPath(); cx.arc(x - b.r * .3, y - b.r * .35, b.r * .34, 0, TAU); cx.fill(); }
    const fo = Math.min(gh * .1, 9 + G.lv * gh * .3), fg = cx.createLinearGradient(0, sy - fo, 0, sy + fo * .6); fg.addColorStop(0, '#FFFDF6'); fg.addColorStop(.6, '#FFF1D0'); fg.addColorStop(1, '#F0CF93'); cx.fillStyle = fg;
    cx.beginPath(); cx.moveTo(X(0), Sy(0) + fo * .35); for (let i = 0; i < N; i++) cx.lineTo(X(i), Sy(i) + fo * (.36 + .17 * Math.sin(i * 1.1))); for (let i = N - 1; i >= 0; i--) cx.lineTo(X(i), Sy(i) - fo * .62); cx.closePath(); cx.fill();
    for (let i = 0; i < N; i += 2) { cx.beginPath(); cx.arc(X(i), Sy(i) - fo * .55, fo * (.34 + .26 * Math.abs(Math.sin(i * 2.3))), 0, TAU); cx.fill(); }
    for (let i = 1; i < N; i += 2) { const r = fo * (.07 + .07 * Math.abs(Math.sin(i * 5.1))), y = Sy(i) - fo * (.1 + .5 * Math.abs(Math.sin(i * 3.7))); cx.fillStyle = '#d9ae6a5c'; cx.beginPath(); cx.arc(X(i), y, r, 0, TAU); cx.fill(); cx.fillStyle = '#ffffffb3'; cx.beginPath(); cx.arc(X(i) - r * .3, y - r * .4, r * .45, 0, TAU); cx.fill(); }
  }
  cx.restore();
  /* caras talladas del cristal */
  cx.save(); shape(0, bt); cx.clip(); const n = 5, ft = tp + gh * .15, fb = bt - gb * .9;
  for (let i = 0; i < n; i++) { const a = (i + .1) / n - .5, b = (i + .9) / n - .5, x0 = mx + a * tw * .93, x1 = mx + b * tw * .93, y0 = mx + a * bw * .93, y1 = mx + b * bw * .93, r = (x1 - x0) * .42; cx.beginPath(); cx.moveTo(x0, ft + r); cx.quadraticCurveTo((x0 + x1) / 2, ft - r * .7, x1, ft + r); cx.lineTo(y1, fb - r * .6); cx.quadraticCurveTo((y0 + y1) / 2, fb + r * .4, y0, fb - r * .6); cx.closePath(); cx.fillStyle = hg([[0, '#ffffff38'], [.28, '#ffffff0a'], [.8, '#00000000'], [1, '#3a16002e']], x0, x1); cx.fill(); cx.strokeStyle = '#ffffff40'; cx.lineWidth = 1.500; cx.stroke(); }
  /* culo grueso y vaho */
  cx.fillStyle = hg([[0, '#6d9c8b'], [.2, '#e8f7f1e6'], [.5, '#a9cfc0cc'], [.8, '#f1fbf7e6'], [1, '#6d9c8b']], mx - bw / 2, mx + bw / 2); cx.beginPath(); cx.moveTo(mx - bw / 2, fl + 5); cx.quadraticCurveTo(mx, fl + ell * 1.300 + 4, mx + bw / 2, fl + 5); cx.lineTo(mx + bw / 2, bt + 14); cx.lineTo(mx - bw / 2, bt + 14); cx.fill(); if (G.lv > .02) { cx.fillStyle = '#f7ab0059'; cx.fill(); }
  if (G.lv > .05) for (const [x, y, r] of DEW) { const Y = fl - y * (fl - sy) * .96; cx.fillStyle = '#fff6'; cx.beginPath(); cx.arc(mx + x * bw, Y, r, 0, TAU); cx.fill(); cx.fillStyle = '#6b33004d'; cx.beginPath(); cx.arc(mx + x * bw + r * .3, Y + r * .4, r * .7, 0, TAU); cx.fill(); }
  cx.fillStyle = '#ffffff80'; cx.beginPath(); cx.roundRect(mx - tw * .425, tp + gh * .13, tw * .04, gh * .66, 9); cx.fill(); cx.fillStyle = '#ffffff40'; cx.beginPath(); cx.roundRect(mx - tw * .365, tp + gh * .16, tw * .016, gh * .5, 9); cx.fill(); cx.beginPath(); cx.roundRect(mx + tw * .4, tp + gh * .16, tw * .02, gh * .6, 9); cx.fill(); cx.restore();
  /* boca */
  cx.strokeStyle = '#f2fbf7'; cx.lineWidth = 3.500; cx.beginPath(); cx.ellipse(mx, tp, tw / 2 - 1, ell, 0, 0, TAU); cx.stroke(); cx.strokeStyle = '#06231c4d'; cx.lineWidth = 1.500; shape(0, bt); cx.stroke();
  if (G.pour > 0) { cx.fillStyle = hg([[0, '#D98200'], [.4, '#FFD36B'], [1, '#D98200']], mx - 8, mx + 8); cx.fillRect(mx - 8, 0, 16, tp + ell); }
  /* chapa esmaltada con la cifra: se lee igual con el vaso lleno o vacío */
  const s = es(Math.round(G.num)), by = tp + gh * .54, rx = bw * .425, ry = Math.min(gh * .215, rx * .66), k = 1 + .1 * Math.sin(Math.min(1, G.pop) * Math.PI), el = (a, b, c) => { cx.beginPath(); cx.ellipse(0, 0, a, b, 0, 0, TAU); cx.fillStyle = c; cx.fill(); };
  cx.save(); cx.translate(mx, by); cx.scale(k, k); cx.save(); cx.translate(0, 5); el(rx, ry, '#3a160066'); cx.restore(); el(rx, ry, '#FFF6E0'); el(rx - 4, ry - 4, '#8F1D0E'); const rg = cx.createRadialGradient(-rx * .3, -ry * .6, 2, 0, 0, rx); rg.addColorStop(0, '#E2523B'); rg.addColorStop(.55, '#C5301C'); rg.addColorStop(1, '#A02410'); el(rx - 6, ry - 6, rg); cx.strokeStyle = '#F3C566'; cx.lineWidth = 1.800; cx.beginPath(); cx.ellipse(0, 0, rx - 11, ry - 11, 0, 0, TAU); cx.stroke();
  let f = ry * 1.02; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.font = `400 ${f}px ${DISP}`; const mw = cx.measureText(s).width; if (mw > rx * 1.420) f *= rx * 1.420 / mw; cx.font = `400 ${f}px ${DISP}`; cx.fillStyle = '#6d1405'; cx.fillText(s, 0, f * .27 + 3); cx.fillStyle = '#FFF6E0'; cx.fillText(s, 0, f * .27);
  cx.font = `700 ${Math.max(14, Math.min(23, ry * .27))}px 'Oleo Script',${DISP}`; cx.fillStyle = '#FFD873'; cx.fillText(G.label === 1 ? 'cerveza' : 'cervezas', 0, ry * .62); cx.restore();
  for (const d of G.drop) { cx.fillStyle = d.c; cx.beginPath(); cx.arc(d.x * W, d.y * H, d.r, 0, TAU); cx.fill(); }
}
let ts = 0; const loop = t => { if (tab !== 'home' || calm || $('wrap').open) { G.run = 0; return; } let n = ts ? Math.min(20, Math.round((t - ts) / 16.67 + (G.rest || 0))) : 1; if (ts) G.rest = Math.max(-1, Math.min(1, (t - ts) / 16.67 + (G.rest || 0) - n)); ts = t; while (n-- > 0) tick(); frame(); requestAnimationFrame(loop); };
const wake = () => { if (calm) return requestAnimationFrame(frame); if (!G.run) { G.run = 1; ts = 0; requestAnimationFrame(loop); } };
cv.addEventListener('pointerdown', e => { const i = Math.round(e.offsetX / cv.clientWidth * 35); for (let j = -3; j <= 3; j++) if (i + j >= 0 && i + j < 36) G.v[i + j] -= 5 - Math.abs(j); });
new ResizeObserver(() => calm && frame()).observe(cv); fonts().then(() => calm && frame());

/* lo último que has pedido y lo que más pides, sin repetir */
function usual() {
  const o = new Map(), S1 = [...S.beers].sort((a, b) => b.t - a.t).slice(0, 80), key = b => b.k + '|' + b.ml + '|' + b.b.toLowerCase(); S1.forEach(b => { const k = key(b), x = o.get(k); x ? x.n += b.q : o.set(k, { ...b, n: b.q }); });
  const a = [...o.values()].sort((x, y) => y.n - x.n), last = S1.find(b => !b.nd), f = last && o.get(key(last)); return (f ? [f, ...a.filter(x => x !== f)] : a).slice(0, 3);
}
/* si sigues en el mismo sitio (última cerveza hace menos de 6 horas), se da por hecho */
const here = () => { const l = S.beers.filter(b => !b.nd).sort((a, b) => b.t - a.t)[0], ok = l && Math.abs(Date.now() - l.t) < 6 * 36e5; return { s: ok ? l.s : '', w: ok ? l.w : '' }; };
/* lo que costó la última vez en el mismo sitio; con loose vale otra marca */
function price(k, ml, b, s, loose) {
  const f = S.beers.filter(x => x.p && x.k === k && x.ml === ml && x.s.toLowerCase() === s.trim().toLowerCase()).sort((x, y) => y.t - x.t);
  return (f.find(x => x.b.toLowerCase() === b.trim().toLowerCase()) || (loose ? f[0] : 0))?.p || 0;
}
function home(anim) {
  const t = new Date(), y = t.getFullYear(), B = S.beers.filter(b => { const d = new Date(b.t); return d.getFullYear() === y && (per === 'y' || d.getMonth() === t.getMonth() && (per === 'm' || !b.nd && d.getDate() === t.getDate())); });
  G.label = B.reduce((a, b) => a + b.q, 0); const ml = yearMl(), f = Math.floor(ml / VASO), what = { d: 'hoy', m: 'este mes', y: 'este año' }[per];
  $$('#per button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === per)); cv.setAttribute('aria-label', `${cer(G.label)} ${what}`);
  $('lvl').textContent = ml ? `Vaso ${f + 1}: ${es(Math.floor(ml % VASO / 100) / 10, 1)} de 5 L${f ? `, y ${f} ${f === 1 ? "lleno" : "llenos"}` : ""}` : 'Vaso vacío. Pulsa + para echar la primera.';
  const fav = usual(); $('fav').hidden = !fav.length; $('fav').innerHTML = fav.map((b, i) => `<button data-i="${i}" aria-label="Apuntar ${esc(kn(b.k).toLowerCase())}${b.b ? ' de ' + esc(b.b) : ''}">${draw(b.k)}<span><b>${esc(b.b || kn(b.k))}</b>${b.b ? kn(b.k) : 'Sin marca'}</span></button>`).join('');
  $('fav').onclick = e => { const x = fav[e.target.closest('[data-i]')?.dataset.i]; if (x) { const h = here(); put({ id: uid(), t: Date.now(), q: 1, k: x.k, ml: x.ml, b: x.b, ...h, n: '', r: 0, p: price(x.k, x.ml, x.b, h.s) }); } };
  const wy = wyear(); $('wr0').hidden = !wy; $('ybt').hidden = !past().length; $('wr0').textContent = `Ver mi Wrapped ${wy}`; $('wr0').onclick = () => openWrap(wy); $('upd').hidden = !newer;
  if (!anim || calm) G.num = G.label; else G.pop = 1;
  pourTo(ml, anim); wake();
}
$('per').onclick = e => { const p = e.target.dataset.p; if (p) { per = p; home(); } };
function put(b) { const was = lvls(); S.beers.push(b); if (!store()) { S.beers.pop(); return; } go('home', true); const L = fresh(was), c = spent(b); if (L.length) { navigator.vibrate?.([40, 60, 40, 60, 160]); for (let i = 0; i < 70; i++) G.drop.push({ x: .15 + Math.random() * .7, y: .1, vx: (Math.random() - .5) * .016, vy: -.004 - Math.random() * .014, r: 3 + Math.random() * 6, c: ['#C5301C', '#F7AB00', '#FFF6E0'][i % 3] }); }
  toast(L.length ? `¡Chapa de ${METAL[L[0].lv].toLowerCase()}! ${L[0].name}: ${es(L[0].prev)} ${L[0].unit(L[0].prev)}` : `${b.q > 1 ? b.q + ' ' + kn(b.k, 2).toLowerCase() : kn(b.k)}${b.b ? ' de ' + b.b : ''}${c ? ', ' + eur(c) : ''}`, () => { S.beers = S.beers.filter(x => x.id !== b.id); store(); render(); }); }

/* ---------- apuntar y editar ---------- */
let E = null; const recent = f => { const o = new Map(); for (const b of [...S.beers].sort((a, c) => c.t - a.t)) if (b[f]) o.set(b[f], (o.get(b[f]) || 0) + b.q); return [...o].sort((a, b) => b[1] - a[1]).map(x => x[0]); };
const local = t => { const d = new Date(t); return new Date(t - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
/* marca y sitio: los tuyos a la vista; el teclado solo sale si hace falta */
function pick(id, inp, all, key, other) {
  const v = inp.value.trim().toLowerCase(), free = E.free[key], hit = all.find(x => x.toLowerCase() === v); let a = free ? all.filter(x => x.toLowerCase().includes(v)).slice(0, 6) : all.slice(0, 6);
  if (!free && v && !a.some(x => x.toLowerCase() === v)) a = [hit || inp.value.trim(), ...a.slice(0, 5)]; inp.hidden = !free;
  $(id).innerHTML = a.map(x => `<button type="button" aria-pressed="${x.toLowerCase() === v}">${esc(x)}</button>`).join('') + (free ? '' : `<button type="button" class="new" data-o>${other}</button>`);
  $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('o' in b.dataset) { E.free[key] = true; inp.value = ''; pick(id, inp, all, key, other); inp.focus(); return; } inp.value = b.getAttribute('aria-pressed') === 'true' && !free ? '' : b.textContent; E.free[key] = false; pick(id, inp, all, key, other); };
  autop();
}
/* el precio se rellena solo mientras no lo toques */
function autop() { if (!E.f || E.old || E.pt) return; const p = price(E.k, +$('fm').value || K[E.k][2], $('fb').value, $('fs').value, true); $('fp').value = p ? es(p / 100, 2) : ''; }
$('fp').oninput = () => { E.pt = true; };
const picks = () => { pick('cb', $('fb'), E.bs, 'b', 'Otra marca'); pick('cs', $('fs'), E.ss, 's', 'Otro sitio'); };
function form() {
  const ks = E.all ? E.order : E.order.slice(0, 4); if (!ks.includes(E.k)) ks[3] = E.k;
  $('kinds').innerHTML = ks.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === E.k}">${draw(k)}${K[k][0]}<small>${K[k][2]} ml</small></button>`).join('');
  $('allk').hidden = E.all; $('fq').textContent = E.q; $('qm').disabled = E.q < 2; $('save').textContent = E.old ? 'Guardar cambios' : `Apuntar ${E.q > 1 ? E.q + ' ' : ''}${kn(E.k, E.q).toLowerCase()}`;
  $('stars').innerHTML = [1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" class="${i <= E.r ? 'on' : ''}" aria-label="${i} de 5" aria-pressed="${i === E.r}">★</button>`).join(''); autop();
}
function openAdd(old, t) {
  const last = S.beers.filter(b => !b.nd).at(-1) || S.beers.at(-1), fresh = last && Date.now() - last.t < 6 * 36e5 && !last.nd;
  E = old ? { ...old, old } : { id: uid(), t: t || Date.now(), q: 1, k: last?.k || 'tercio', ml: 0, b: last?.b || '', s: fresh ? last.s : '', w: fresh ? last.w : '', n: '', r: 0 };
  if (!old) E.ml = K[E.k][2]; E.f = 1; $('fp').value = E.p ? es(E.p / 100, 2) : ''; $('finv').checked = E.pg === 0;
  $('at').textContent = old ? 'Cambiar apunte' : '¿Qué ha caído?'; $('fb').value = E.b; $('fs').value = E.s; $('fw').value = E.w; $('fn').value = E.n; $('fm').value = E.ml; $('ft').value = E.t0 = local(E.t); $('del').hidden = !old; $('more').open = !!old || !!t;
  E.bs = [...new Set([...recent('b'), ...BRANDS])]; E.ss = [...new Set([...recent('s'), ...Object.values(S.sites).flat()])];
  const used = {}; S.beers.forEach(b => used[b.k] = (used[b.k] || 0) + b.q); E.order = ['tercio', 'cana', 'doble', 'botellin', 'lata', 'jarra', 'copa', 'pinta', 'litrona', 'yonkilata', 'otra'].map((k, i) => [k, i]).sort((a, b) => (used[b[0]] || 0) - (used[a[0]] || 0) || a[1] - b[1]).map(x => x[0]);
  E.all = false; E.free = { b: false, s: !E.ss.length }; form(); picks(); paintPh(); $('add').showModal(); $('add').scrollTop = 0; document.activeElement?.blur();
}
$('fb').oninput = $('fs').oninput = picks; $('allk').onclick = () => { E.all = true; form(); };
$('fb').onkeydown = $('fs').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
$('kinds').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { E.k = b.dataset.k; $('fm').value = K[E.k][2]; form(); } };
$('stars').onclick = e => { const r = +e.target.dataset.r; if (r) { E.r = E.r === r ? 0 : r; form(); } };
$('qm').onclick = () => { E.q = Math.max(1, E.q - 1); form(); }; $('qp').onclick = () => { E.q = Math.min(99, E.q + 1); form(); };
$('af').onsubmit = () => {
  const same = (v, a) => a.find(x => x.toLowerCase() === v.trim().toLowerCase()) || v, moved = $('ft').value !== E.t0;
  const b = cleanBeer({ ...E, b: same($('fb').value, E.bs), s: same($('fs').value, E.ss), w: $('fw').value, n: $('fn').value, ml: +$('fm').value || K[E.k][2], p: cents($('fp').value), pg: $('finv').checked ? 0 : E.pg > 0 ? E.pg : undefined, t: moved && $('ft').value ? +new Date($('ft').value) : E.t, nd: E.nd && !moved, f: E.ph ? 1 : E.ph === null ? 0 : E.f });
  if (!b) return; if (E.ph) fsave(b.id, E.ph); if (E.old) { S.beers = S.beers.map(x => x.id === b.id ? b : x); store(); render(); toast('Cambiado'); } else put(b);
};
$('del').onclick = () => { const o = E.old; S.beers = S.beers.filter(x => x.id !== o.id); store(); $('add').close(); render(); toast('Apunte borrado', () => { S.beers.push(o); store(); render(); }); };
$('plus').onclick = () => openAdd(null, tab === 'cal' && day ? +new Date(Yr, mon, day, 21) : 0);

/* ---------- meses y días ---------- */
const mini = f => `<svg viewBox="0 0 38 42" aria-hidden="true"><path d="M28 12h4q4 0 4 4v9q0 4-4 4h-5" fill="none" stroke="#21150F" stroke-width="5.500"/><path d="M28 12h4q4 0 4 4v9q0 4-4 4h-5" fill="none" stroke="#DDEBE6" stroke-width="2"/><path d="M4 4h24l-1.500 35h-21z" fill="#E9F1EA"/>${f ? `<path d="M${4 + 1.5 * (1 - f)} ${39 - 35 * f}h${21 + 3 * f}L26.500 39h-21z" fill="#F7AB00"/><path d="M${19 + f} ${39 - 35 * f}h${6 + 2 * f}L26.500 39H19z" fill="#21150f" fill-opacity=".18"/><path d="M${4 + 1.5 * (1 - f)} ${39 - 35 * f}h${21 + 3 * f}v${Math.min(5, 1 + 8 * f)}q-3 2-6 0t-6 0-6 0-${3 + 3 * f} 0z" fill="#fff"/>` : ''}<path d="M9 10l.8 23" stroke="#fff" stroke-opacity=".8" stroke-width="2.2" stroke-linecap="round"/><path d="M4 4h24l-1.500 35h-21z" fill="none" stroke="#21150F" stroke-width="2.600" stroke-linejoin="round"/></svg>`;
const item = b => `<button class="it" data-id="${esc(b.id)}">${b.f ? fimg(b, 'th') : draw(b.k)}<span><b>${esc(b.b || 'Sin marca')}</b><small>${[kn(b.k, b.q) + (b.ml !== K[b.k][2] ? ` de ${b.ml} ml` : ''), b.s, b.w && 'con ' + b.w, b.pg === 0 ? 'invitada' : spent(b) ? eur(spent(b)) : '', b.n, b.r && '★'.repeat(b.r)].filter(Boolean).map(esc).join(' · ')}</small></span><strong>${b.q}</strong></button>`;
function cal() {
  const c = calc(Yr), mx = Math.max(1, ...c.m);
  $('months').innerHTML = c.m.map((v, i) => `<button data-m="${i}" aria-pressed="${i === mon}" aria-label="${MN[i]}: ${cer(v)}">${mini(v / mx * .92)}<b>${v}</b>${MN[i].slice(0, 3)}</button>`).join('');
  const B = c.B.filter(b => new Date(b.t).getMonth() === mon), D = {}, ml = B.reduce((a, b) => a + b.q * b.ml, 0); B.forEach(b => { if (!b.nd) { const d = new Date(b.t).getDate(); (D[d] ??= []).push(b); } });
  const q = a => (a || []).reduce((s, b) => s + b.q, 0), nd = new Date(Yr, mon + 1, 0).getDate(), off = (new Date(Yr, mon, 1).getDay() + 6) % 7, md = Math.max(1, ...Object.values(D).map(q));
  $('mtit').textContent = MN[mon]; $('msub').textContent = B.length ? `${cer(c.m[mon])}, ${lit(ml)}` : 'Ni una cerveza apuntada.';
  $('days').innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => `<span${i ? '' : ''}>${d}</span>`).join('') + Array.from({ length: nd }, (_, i) => { const n = q(D[i + 1]); return `<button data-d="${i + 1}" aria-pressed="${day === i + 1}" aria-label="${i + 1} de ${MN[mon].toLowerCase()}: ${cer(n)}"${i ? '' : ` style="grid-column:${off + 1}"`}>${n ? `<i style="height:${25 + 60 * n / md}%"></i>` : ''}<b${n ? '' : ' style="font-weight:600"'}>${i + 1}</b></button>`; }).join('');
  const ds = Object.keys(D).map(Number).filter(d => !day || d === day).sort((a, b) => b - a), loose = day ? [] : B.filter(b => b.nd);
  $('list').innerHTML = ds.map(d => `<p class="dh">${WD[(new Date(Yr, mon, d).getDay() + 6) % 7]} ${d}: ${cer(q(D[d]))}</p>${D[d].sort((a, b) => b.t - a.t).map(item).join('')}`).join('') + (loose.length ? `<p class="dh">Sin día exacto</p>${loose.map(item).join('')}` : '') + (day && !D[day] ? '<p class="dh">Ese día, nada. Pulsa + para apuntar una.</p>' : ''); hydrate($('list'));
}
$('months').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mon = +b.dataset.m; day = 0; cal(); } };
$('days').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { day = day === +b.dataset.d ? 0 : +b.dataset.d; cal(); } };
$('list').onclick = e => { const b = e.target.closest('[data-id]'); if (b) openAdd(S.beers.find(x => x.id === b.dataset.id)); };

/* ---------- datos ---------- */
const sec = (t, h) => `<section class="sec"><h3>${t}</h3>${h}</section>`;
const bars = (a, mx, me) => `<div class="bars">${a.map(([n, v, u], i) => `<div class="bar${me === i ? ' me' : ''}" style="--i:${i}"><div class="t"><span>${esc(n)}</span><span>${u ?? es(v)}</span></div><i style="width:${v / (mx || a[0][1] || 1) * 100}%"></i></div>`).join('')}</div>`;
const cols = (v, l) => { const m = Math.max(1, ...v); return `<div class="cols" style="--n:${v.length}">${v.map((x, i) => `<div class="${x === m ? 'hi' : ''}" style="--i:${i}">${x}<i style="height:${x / m * 76}%"></i>${l[i]}</div>`).join('')}</div>`; };
const fact = (b, p) => `<div class="fact"><b${/\S{9}/.test(b) ? ' class="lg"' : ''}>${esc(b)}</b><p>${esc(p)}</p></div>`;
const daysIn = y => y === now() ? Math.ceil((Date.now() - new Date(y, 0, 1)) / 864e5) : (new Date(y, 1, 29).getMonth() === 1 ? 366 : 365);
const drinkDays = c => c.dated === c.n ? c.d.length : null;
const week = c => c.d.length >= 5 && c.dated > c.n * .3; // con pocos días sueltos, el día de la semana no dice nada
const dname = k => { const [y, m, d] = k.split('-').map(Number); return `${d} de ${MN[m].toLowerCase()}`; };
let sv = 'c'; $('sseg').onclick = e => { if (e.target.dataset.s) { sv = e.target.dataset.s; stats(); } };
function stats() {
  $$('#sseg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === sv)); $('stats').querySelector('.yr').hidden = sv === 'l'; if (sv === 'l') { $('sbody').innerHTML = logrosHtml(); return; }
  const c = calc(Yr); if (!c.n) { $('sbody').innerHTML = `<p class="empty">Todavía no hay cervezas en ${Yr}. Apunta la primera con el botón + y aquí irán saliendo tus cuentas.</p>`; return; }
  const shut = !wrapOpen(Yr);
  if (shut && S.hush) { $('sbody').innerHTML = `<p class="empty">Modo sorpresa activado. Tú apunta, que yo voy haciendo las cuentas. Tus marcas, tamaños y sitios saldrán cuando se abra el Wrapped.</p><button class="btn wide out" id="peek" style="margin-top:20px">Quitar el modo sorpresa</button>`; $('peek').onclick = () => { S.hush = false; store(); render(); }; return; }
  const dd = drinkDays(c), f = [[es(c.n), 'cervezas'], [lit(c.l), 'en total'], [c.b.length, c.b.length === 1 ? 'marca distinta' : 'marcas distintas'], [c.sites.length, c.sites.length === 1 ? 'sitio' : 'sitios'], [es(c.n / daysIn(Yr) * 7, 1), 'cervezas por semana']]; f.push(dd ? [es(daysIn(Yr) - dd), 'días sin ninguna'] : [Math.round(c.l / c.n) + ' ml', 'tamaño medio']);
  const rated = c.B.filter(b => b.r && b.b), rt = {}; rated.forEach(b => (rt[b.b] ??= []).push(b.r)); const best = Object.entries(rt).map(([n, a]) => [n, a.reduce((x, y) => x + y) / a.length]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const ph = c.B.filter(b => b.f).sort((a, b) => b.t - a.t);
  $('sbody').innerHTML = `${shut ? '' : `<button class="btn wide red" id="wr1" style="margin-top:16px">Ver mi Wrapped ${Yr}</button>`}<div class="big">${f.map(x => fact(...x)).join('')}</div>${ph.length ? `<section class="sec"><h3>Fotos</h3><div class="phs">${ph.slice(0, 9).map(b => `<button data-id="${esc(b.id)}">${fimg(b, '')}</button>`).join('')}</div>${ph.length > 9 ? `<p>Las 9 últimas de ${ph.length}. El resto, en Meses.</p>` : ''}</section>` : ''}${sec('Por meses', cols(c.m, MN.map(m => m[0])))}${week(c) ? sec('Por día de la semana', cols(c.wd, ['L', 'M', 'X', 'J', 'V', 'S', 'D'])) : ''}${c.b.length ? sec('Marcas', bars(c.b.slice(0, 8))) : ''}${sec('Tamaños', bars(c.k.map(([k, v]) => [kn(k, v), v])))}${c.s.length ? sec('Sitios', bars(c.s.slice(0, 8))) : ''}${c.w.length ? sec('Compañía', bars(c.w.slice(0, 5))) : ''}${best.length ? sec('Mejor puntuadas', bars(best.map(([n, v]) => [n, v, es(v, 1) + ' ★']), 5)) : ''}${moneyHtml(c)}`;
  hydrate($('sbody')); const pg = $('sbody').querySelector('.phs'); if (pg) pg.onclick = e => { const b = e.target.closest('[data-id]'); if (b) openAdd(S.beers.find(x => x.id === b.dataset.id)); };
  if (!shut) $('wr1').onclick = () => openWrap(Yr);
}

/* ---------- colegas ---------- */
const sumry = y => { const c = calc(y); return { y, c: c.n, l: c.l, m: c.m, b: c.b.slice(0, 5), k: c.k.slice(0, 4), bn: c.b.length, s: c.sites.length }; };
const enc = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const pairs = a => (Array.isArray(a) ? a : []).slice(0, 6).filter(Array.isArray).map(x => [txt(x[0], 40), num(x[1], 0, 99999)]).filter(x => x[0]);
function addPal(text) {
  const m = /BIRRA\.([\w-]+)/.exec(text); if (!m) throw 'Ahí no hay datos de Birrómetro. Copia el mensaje entero, hasta el final.';
  let p; try { p = dec(m[1]); } catch { throw 'El mensaje está cortado. Pídele que te lo mande otra vez.'; }
  const id = txt(p?.i, 40), name = txt(p?.n, 24); if (!/^[\w-]+$/.test(id) || !name || !Array.isArray(p.ys)) throw 'El mensaje está cortado. Pídele que te lo mande otra vez.';
  if (id === S.me.id) throw 'Esos son tus propios datos. Mándaselos a tus colegas.';
  const ys = p.ys.slice(0, 4).filter(x => x && typeof x === 'object').map(x => ({ y: num(x.y, 2000, 2100, now()), c: num(x.c, 0, 99999), l: num(x.l, 0, 1e8), m: Array.from({ length: 12 }, (_, i) => num(x.m?.[i], 0, 9999)), b: pairs(x.b), k: pairs(x.k).filter(q => Object.hasOwn(K, q[0])), bn: num(x.bn, 0, 999), s: num(x.s, 0, 9999) }));
  const had = Object.hasOwn(S.pals, id); S.pals = { ...S.pals, [id]: { name, ys, at: Date.now() } }; store(); return had ? `Datos de ${name} al día` : `${name} se une a la barra`;
}
const board = y => [{ id: 'me', name: S.me.name || 'Yo', ...sumry(y) }, ...Object.entries(S.pals).flatMap(([id, p]) => { const x = p.ys.find(q => q.y === y); return x ? [{ id, name: p.name, ...x }] : []; })];
const MET = { c: ['Cervezas', x => x.c, x => es(x.c)], l: ['Litros', x => x.l, x => lit(x.l)], bn: ['Marcas', x => x.bn, x => es(x.bn)], s: ['Sitios', x => x.s, x => es(x.s)] };
const rank = (B, m) => { const a = [...B].sort((p, q) => MET[m][1](q) - MET[m][1](p)); return bars(a.map((x, i) => [`${i + 1}. ${x.name}`, MET[m][1](x), MET[m][2](x)]), 0, a.findIndex(x => x.id === 'me')); };
const duel = (a, b) => { const mx = Math.max(1, ...a.m, ...b.m); return `<div class="vs"><span>${esc(a.name)}</span><span>${esc(b.name)}</span></div><div class="duel">${MN.map((n, i) => `<span style="--i:${i}"><i style="width:${a.m[i] / mx * 76}%"></i>${a.m[i]}</span><b>${n.slice(0, 3)}</b><span style="--i:${i}"><i style="width:${b.m[i] / mx * 76}%"></i>${b.m[i]}</span>`).join('')}</div>`; };
function awards(B) {
  const w = (t, f, say) => { const a = [...B].filter(x => x.c && f(x) > 0).sort((p, q) => f(q) - f(p)); return a[0] ? fact(a[0].name, `${t}: ${say(a[0])}`) : ''; }, kk = (x, k) => x.k.find(q => q[0] === k)?.[1] || 0;
  return [w('Paladar inquieto', x => x.bn, x => `${x.bn} marcas`), w('Culo inquieto', x => x.s, x => `${x.s} sitios`), w('Rey del verano', x => x.m[5] + x.m[6] + x.m[7], x => `${x.m[5] + x.m[6] + x.m[7]} de junio a agosto`), w('Tercios', x => kk(x, 'tercio'), x => `${kk(x, 'tercio')}, nadie más fiel`), w('Fiel a una marca', x => x.b[0] ? x.b[0][1] / x.c : 0, x => `${es(x.b[0][1] / x.c * 100)} % ${x.b[0][0]}`), w('Cabeza fría', x => 1 / x.c, x => `solo ${cer(x.c)}`)].join('');
}
function pals() {
  const B = board(Yr), others = B.slice(1), all = Object.entries(S.pals), P = $('pbody');
  if (!all.some(([i]) => i === rival) || !others.some(x => x.id === rival)) rival = others[0]?.id || '';
  const gr = S.group?.P?.length ? S.group : null, gy = wrapOpen(Yr) ? Yr : Yr === now() ? wyear() : 0;
  P.innerHTML = `<section class="gcard"><h2>Wrapped en grupo</h2><p>${gy ? `Juntaos, cread una sala y ved vuestro ${gy} todos a la vez. Sin internet, con la cámara.` : `El de ${Yr} aún no está abierto. Cuando lo esté, podréis verlo todos a la vez.`}</p><div class="row">${gy ? '<button class="btn amb" id="mkr">Crear sala</button>' : ''}<button class="btn cre" id="jnr">Unirme a una sala</button></div>${gr ? `<button class="lnk" id="agr">Volver a ver el de la barra ${gr.y}</button>` : ''}</section><section class="sec"><h3>Vuestra clasificación</h3><div class="row"><button class="btn" id="send">Pasar mis datos</button><button class="btn out" id="addp">Añadir colega</button></div>` + (others.length ? `<div class="seg" id="met" role="group" aria-label="Ordenar por">${Object.entries(MET).map(([k, m]) => `<button data-k="${k}" aria-pressed="${k === metric}">${m[0]}</button>`).join('')}</div>${rank(B, metric)}</section><section class="sec"><h3>Cara a cara</h3>${others.length > 1 ? `<div class="pal chips" style="flex-wrap:nowrap" id="riv">${others.map(x => `<button data-id="${x.id}" aria-pressed="${x.id === rival}">${esc(x.name)}</button>`).join('')}</div>` : ''}${duel(B[0], others.find(x => x.id === rival))}</section>${sec('Premios de la barra', `<div class="big">${awards(B)}</div>`)}` : `<p class="empty">${all.length ? `Ningún colega te ha pasado datos de ${Yr}.` : 'Aquí sale la clasificación con tus colegas.'}</p><p>Mandaos los datos por WhatsApp: tú les pasas los tuyos, ellos te pasan los suyos y cada uno los añade aquí. Van los totales por mes, marca y tamaño. Los nombres de tus sitios no se envían.</p></section>`) + (all.length ? `<section class="sec"><h3>En tu barra</h3>${all.map(([id, p]) => `<button class="it" data-rm="${id}" style="grid-template-columns:1fr auto"><span><b>${esc(p.name)}</b><small>Datos del ${new Date(p.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}</small></span><small><u>Quitar</u></small></button>`).join('')}</section>` : '');
  if ($('mkr')) $('mkr').onclick = () => hostRoom(gy); $('jnr').onclick = joinRoom; if (gr) $('agr').onclick = () => play(gr.y, gr.P);
  $('send').onclick = send; $('addp').onclick = () => { $('pt').value = ''; $('pe').textContent = ''; $('paste').showModal(); };
  if ($('met')) $('met').onclick = e => { if (e.target.dataset.k) { metric = e.target.dataset.k; pals(); } }; if ($('riv')) $('riv').onclick = e => { if (e.target.dataset.id) { rival = e.target.dataset.id; pals(); } };
  $$('[data-rm]', P).forEach(b => b.onclick = () => { const id = b.dataset.rm, o = S.pals[id]; delete S.pals[id]; store(); pals(); toast(`${o.name} ya no está en tu barra`, () => { S.pals[id] = o; store(); pals(); }); });
}
async function send() {
  const ys = [...new Set(S.beers.map(b => new Date(b.t).getFullYear()))].sort().slice(-3); if (!ys.length) return toast('Apunta alguna cerveza antes de presumir.');
  const code = 'BIRRA.' + enc({ v: 1, i: S.me.id, n: S.me.name || 'Anónimo', ys: ys.map(sumry) }), c = calc(ys.at(-1));
  const text = `Llevo ${cer(c.n)} en ${c.y}. Copia este mensaje entero y pégalo en Birrómetro, en Colegas > Añadir colega.\n\n${code}`;
  if (APP) return APP.compartir(text);
  try { if (navigator.share) return await navigator.share({ text }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('Copiado. Pégalo en vuestro grupo.'); } catch { toast('Este navegador no deja compartir ni copiar.'); }
}
$('pf').onsubmit = e => { e.preventDefault(); try { const m = addPal($('pt').value); $('paste').close(); render(); toast(m); } catch (x) { $('pe').textContent = typeof x === 'string' ? x : 'No he podido leerlo.'; } };

/* ---------- Wrapped ---------- */
let W = [], wi = 0, wy = 0;
/* las copas en la barra */
const shelf = a => `<div class="shelf" aria-hidden="true">${a.map(draw).join('')}</div>`;
const towers = [[3, 'un piso alto'], [12, 'un edificio de cuatro plantas'], [21, 'un bloque de siete plantas'], [46, 'la Estatua de la Libertad, sin pedestal'], [74, 'la Giralda a falta de la veleta'], [93, 'la Puerta de Europa, casi'], [324, 'la Torre Eiffel']];
function slides(y) {
  const c = calc(y), p = calc(y - 1), o = [], sl = (cl, h, x = '') => o.push([cl, `<div class="in">${h}</div>${x}`]), pc = v => es(v / c.n * 100) + ' %', bm = MN[c.best], live = y === now();
  sl('l has', `<div class="plaq"><h1>Cerveza Wrapped ${y}</h1><p>${S.me.name ? esc(S.me.name) + ', esto' : 'Esto'} es lo que ${live ? 'llevas' : 'dio de sí tu'} año${live ? ', cerveza a cerveza' : ''}.</p></div>`.replace('llevas año', 'llevas de año'), shelf(['cana', 'tercio', 'jarra', 'copa', 'botellin']));
  QS = {}; const rnd = dice(S.me.id + y), a4 = c.n > 7 && amounts(c.n, rnd); if (a4) sl('l', quiz('n', '¿Cuántas cervezas dirías que llevas?', ...a4));
  const gap = daysIn(y) * 24 / c.n; sl('m ctr', `<h2>Te has tomado</h2><div class="pos"><div class="n${c.n > 999 ? ' w4' : ''}" data-n="${c.n}">${es(c.n)}</div><b>${c.n === 1 ? 'cerveza' : 'cervezas'}</b></div><p>${gap < 48 ? `Una cada ${es(gap)} horas.` : `Una cada ${es(gap / 24)} días.`}</p>`);
  if (c.n > 15) { const pal = v => Array.from({ length: Math.ceil(v / 5) }, (_, j) => { const k = Math.min(5, v - j * 5); return `<svg viewBox="0 0 26 24" style="--i:${j}">${[4, 10, 16, 22].slice(0, Math.min(4, k)).map((x, i) => `<path d="M${x} ${3 + i % 2}l-.8 ${18 - i % 3}"/>`).join('')}${k > 4 ? '<path d="M1 18L25 6"/>' : ''}</svg>`; }).join(''); sl('k', `<h2>Apuntadas una a una</h2><div class="tly">${c.m.map((v, i) => v ? `<b${i === c.best ? ' class="hi"' : ''}>${MN[i].slice(0, 3)}</b><span${i === c.best ? ' class="hi"' : ''} role="img" aria-label="${v}">${pal(v)}</span>` : '').join('')}</div>`); }
  const L = c.l / 1000, kg = Math.min(8, Math.ceil(L / 50)); sl('a', `<h2>En litros son</h2><div class="n s" ${L >= 10 ? `data-n="${Math.round(L)}"` : ''}>${es(L, L < 10 ? 1 : 0)}</div><p>${L >= 50 ? `Más de ${Math.floor(L / 50) === 1 ? 'un barril' : Math.floor(L / 50) + ' barriles'} de bar de 50 litros.` : `Un ${es(L / 50 * 100)} % de un barril de bar.`}</p><div class="kegs">${Array.from({ length: kg }, (_, i) => `<div><i style="--i:${i * 4};height:${Math.min(1, L / 50 - i) * 100}%"></i></div>`).join('')}</div>`);
  const mm = c.m.map((v, i) => i).filter(i => c.m[i]); if (mm.length > 2) { const o4 = among(mm, c.best, rnd); sl('g', quiz('m', '¿Cuál fue tu mes más cervecero?', o4.map(i => MN[i]), o4.flatMap((m, i) => c.m[m] === c.m[c.best] ? [i] : []))); }
  sl('c', `<h2>Tu año, mes a mes</h2>${cols(c.m, MN.map(m => m[0]))}`);
  sl('r', `<h2>Tu mes fue ${bm.toLowerCase()}</h2><div class="n" data-n="${c.m[c.best]}">${c.m[c.best]}</div><p>El ${pc(c.m[c.best])} de tus cervezas del año.</p>`);
  if (c.b.length > 2) { const o4 = among(c.b.slice(0, 7), c.b[0], rnd); sl('l', quiz('b', '¿Cuál es tu marca del año?', o4.map(x => x[0]), o4.flatMap((x, i) => x[1] === c.b[0][1] ? [i] : []))); }
  if (c.b.length) sl('k', `<h2>Tus marcas del año</h2>${bars(c.b.slice(0, 5))}<p>${c.b.length > 5 ? c.b.length === 6 ? 'Y otra que no llegó al podio.' : `Y otras ${c.b.length - 5} que no llegaron al podio.` : ''}</p>`);
  if (c.b.length > 5) { const one = c.b.filter(x => x[1] === 1).map(x => x[0]); sl('k', one.length > 2 ? `<h2>Las que solo probaste una vez</h2><div class="names">${one.slice(0, 16).map((n, i) => `<span style="--i:${i}">${esc(n)}</span>`).join('')}</div>` : `<h2>Has probado ${c.b.length} marcas</h2><div class="names">${c.b.slice(0, 16).map((n, i) => `<span style="--i:${i}">${esc(n[0])}</span>`).join('')}</div>`); }
  sl('a', `<h2>De qué tamaño</h2>${bars(c.k.slice(0, 6).map(([k, v]) => [kn(k, v), v]))}<p>De media, ${es(c.l / c.n)} ml por cerveza.</p>`);
  if (c.s.length) sl('g', `<h2>Tus bares de cabecera</h2>${bars(c.s.slice(0, 5))}<p>${c.sites.length > 1 ? `De ${c.sites.length} sitios distintos.` : ''}</p>`); else if (c.sites.length > 3) sl('g', `<h2>Tu gira</h2><div class="n" data-n="${c.sites.length}">${c.sites.length}</div><h2>sitios distintos</h2><p>${c.sites.slice(0, 12).map(esc).join(', ')}…</p>`);
  if (week(c)) { const i = c.wd.indexOf(Math.max(...c.wd)); sl('c', `<h2>Lo tuyo son los ${WD[i].toLowerCase().replace(/o$/, 'os')}</h2>${cols(c.wd, ['L', 'M', 'X', 'J', 'V', 'S', 'D'])}<p>Tu día más largo fue el ${dname(c.d[0][0])}, con ${cer(c.d[0][1])}.</p>`); }
  if (c.tall > 3) { const t = towers.filter(x => x[0] <= c.tall * 1.1).at(-1); sl('g has-t', `<h2>Tu torre de botellas</h2><div class="n s">${es(c.tall)}<span style="font-size:.5em"> m</span></div><p>Es lo que miden todas tus botellas, una encima de otra. Más o menos ${t[1]}.</p>`, `<div class="torre" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => draw('tercio', i)).join('')}</div>`); }
  const mo = money(c); if (mo?.sp) sl('c', `<h2>La cuenta, por favor</h2><div class="tk"><div><span>Cervezas con precio</span><span>${es(mo.q)} de ${es(c.n)}</span></div>${mo.avg ? `<div><span>A una media de</span><span>${eur(mo.avg)}</span></div>` : ''}${mo.s.length > 1 ? `<div><span>El más caro: ${esc(mo.s[0][0])}</span><span>${eur(mo.s[0][1])}</span></div>` : ''}${mo.inv ? `<div><span>Te han invitado a</span><span>${eur(mo.inv)}</span></div>` : ''}</div><div class="tot"><span>Total</span><div class="n"><span data-n="${Math.round(mo.sp / 100)}">${es(mo.sp / 100)}</span><span style="font-size:.6em"> €</span></div></div><p>Gracias por su visita.</p>`);
  const lg = logros().filter(l => l.when.some(t => new Date(t).getFullYear() === y)); if (lg.length) sl('p', `<h2>${lg.length === 1 ? 'Tu logro' : 'Tus logros'} de ${y}</h2><div class="lgs">${lg.map(l => [l, l.when.filter(t => new Date(t).getFullYear() <= y).length]).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([l, v]) => `<div>${chapa(l.ic, v)}<b>${l.name}</b><em>${METAL[v]}</em></div>`).join('')}</div>`);
  const ph = c.B.filter(b => b.f).sort((a, b) => b.r - a.r || b.t - a.t).slice(0, 9); if (ph.length) sl('p', `<h2>Tu año en fotos</h2><div class="phs n${ph.length < 2 ? 1 : ph.length < 5 ? 2 : 3}">${ph.slice(0, ph.length > 4 ? 9 : ph.length > 1 ? ph.length - ph.length % 2 : 1).map(b => fimg(b, '')).join('')}</div>`);
  if (p.n) { const d = c.n - p.n; sl('c', `<h2>${y - 1} contra ${y}</h2>${bars([[y - 1, p.n], [y, c.n]], Math.max(p.n, c.n), 0)}<p>${d ? `${cer(Math.abs(d))} ${d > 0 ? 'más' : 'menos'}, un ${es(Math.abs(d) / p.n * 100)} %.` : 'Clavado. Ni una más, ni una menos.'}</p>${duel({ name: y - 1, m: p.m }, { name: y, m: c.m })}`); }
  const B = board(y); if (B.length > 1) { sl('k', `<h2>La clasificación</h2>${rank(B, 'c')}`); sl('l', `<h2>Premios de la barra</h2><div class="big">${awards(B)}</div>`); }
  sl('l', pourSlide()); o.push(['k', scoreSlide()]);
  const [tk, tn] = c.k[0]; sl('n0 has ctr', `<h2>Tu personalidad cervecera</h2><h1 style="margin-top:.3em">${K[tk][4]}</h1><p>El ${pc(tn)} de lo tuyo ${tk === 'otra' ? 'no tiene nombre' : 'son ' + kn(tk, 2).toLowerCase()}.${c.b[0] ? ` Y si es ${esc(c.b[0][0])}, mejor.` : ''}</p>`, shelf(Array(5).fill(tk)));
  sl('m', `<div class="card"><h2>Mi Cerveza Wrapped ${y}</h2><div class="big">${cardFacts(c).map(x => fact(...x)).join('')}</div></div><button class="btn amb wide" id="img" style="margin-top:16px">Compartir como imagen</button>`);
  return o;
}
const cardFacts = c => [[es(c.n), 'cervezas'], [lit(c.l), 'en total'], [MN[c.best], `mes estrella, con ${c.m[c.best]}`], [K[c.k[0][0]][1], `lo más pedido, con ${c.k[0][1]}`], ...(c.b[0] ? [[c.b[0][0], `marca del año, con ${c.b[0][1]}`]] : []), ...(c.sites.length ? [[es(c.sites.length), 'sitios']] : [[es(c.b.length), 'marcas']])];
function openWrap(y) { if (!wrapOpen(y)) return toast(`Tu Wrapped ${y} todavía no está abierto.`); if (!calc(y).n) return toast(`No hay cervezas en ${y}.`); startWrap(y, slides(y)); }
function startWrap(y, s, quiet) { ANS = {}; SEEN = {}; AU.quiet = !!quiet; prime(); music(!quiet); wy = y; W = s; wi = 0; $('pr').innerHTML = W.map(() => '<i></i>').join(''); $('sl').innerHTML = $('old').innerHTML = ''; if (!$('wrap').open) $('wrap').showModal(); show(); }
/* si una pantalla no cabe en el móvil, se encoge hasta que quepa */
function fit() {
  const p = $('sl').firstElementChild, x = p?.querySelector('.in'); if (!x) return; let z = 1; x.style.zoom = '';
  const wide = () => $$('.n', p).some(e => e.scrollWidth > e.clientWidth + 2);
  while ((p.scrollHeight > p.clientHeight + 1 || wide()) && z > .55) x.style.zoom = z -= .04;
}
addEventListener('resize', () => { if ($('wrap').open) fit(); });
/* la pantalla nueva sube como cerveza y tapa la anterior, que se queda debajo hasta que termina */
let oldT; function rise() { const o = $('old'), w = $('wrap'); clearTimeout(oldT); if (calm || !$('sl').firstElementChild) return; o.innerHTML = $('sl').innerHTML.replace(/ id="[^"]*"/g, ''); w.classList.remove('up'); void w.offsetWidth; w.classList.add('up'); oldT = setTimeout(() => { o.innerHTML = ''; w.classList.remove('up'); }, 660); }
function show() {
  rise();
  const [cl, h0] = W[wi], html = typeof h0 === 'function' ? h0() : h0; $('sl').innerHTML = `<section class="${cl}">${html}</section>`; $('pr').className = /^[lap]/.test(cl) ? '' : 'lt'; barra({ r: '#A02410', k: '#7A4522', l: '#1B4A98', g: '#0A362C', a: '#FFF6E0', c: '#5A3017', m: '#5A3017', n: '#120B14', p: '#7A4522' }[cl[0]]); [...$('pr').children].forEach((x, i) => x.classList.toggle('d', i <= wi));
  $('wc').textContent = `${wi + 1} / ${W.length}`; $('wp').style.opacity = wi ? 1 : .3; $('wn').textContent = wi === W.length - 1 ? 'Cerrar' : 'Siguiente →'; if ($('img')) $('img').onclick = shareImg; if ($('gimg')) $('gimg').onclick = groupImg; setup(); hydrate($('sl')); fit();
  const gm = document.querySelector('#sl .play'), me = wi; AU.mood = gm ? 0 : Math.min(4, 1 + (wi >> 1)); fx(wi === W.length - 1 ? 'win' : 'pass'); const rv = document.querySelectorAll('#sl .rev .bar').length; if (rv && !calm) setTimeout(() => { if (wi === me && $('wrap').open) fx('win'); }, rv * 900 - 300);
  const e = document.querySelector('#sl [data-n]'); if (e && !calm) { const n = +e.dataset.n, t0 = performance.now(), f = t => { const k = Math.max(0, Math.min(1, (t - t0) / 1000)); e.textContent = es(Math.round(n * (1 - (1 - k) ** 3))); if (k < 1 && e.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
const step = d => { if (SY) return; if (wi + d >= W.length) return $('wrap').close(); wi = Math.max(0, wi + d); show(); };
$('wn').onclick = () => step(1); $('wp').onclick = () => step(-1); $('wx').onclick = () => $('wrap').close(); onClose('wrap', () => { barra(BG[tab]); wake(); });
$('sl').onclick = e => { if (!e.target.closest('button')) step(e.clientX < innerWidth * .3 ? -1 : 1); };
addEventListener('keydown', e => { if ($('wrap').open) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); } });
/* la etiqueta para compartir: papel, ribete rojo y azulejo alrededor */
function label(g, w, h, t1, t2) {
  g.fillStyle = '#0A362C'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 90) for (let x = 0; x < w; x += 90) { g.fillStyle = '#17614F'; g.beginPath(); g.roundRect(x + 2, y + 2, 86, 86, 6); g.fill(); g.fillStyle = '#ffffff1c'; g.fillRect(x + 8, y + 8, 74, 4); }
  const v = g.createRadialGradient(w / 2, h * .4, 100, w / 2, h / 2, h * .75); v.addColorStop(0, '#ffd98a40'); v.addColorStop(1, '#021a13b3'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.shadowColor = '#000a'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = '#FFFCF3'; g.beginPath(); g.roundRect(60, 60, w - 120, h - 120, 56); g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 7; g.strokeStyle = '#C5301C'; g.beginPath(); g.roundRect(78, 78, w - 156, h - 156, 42); g.stroke();
  g.fillStyle = '#C5301C'; g.beginPath(); g.roundRect(94, 94, w - 188, 238, 30); g.fill(); g.textAlign = 'center'; g.fillStyle = '#FFD873'; g.font = "700 74px 'Oleo Script'," + DISP; g.fillText(t1, w / 2, 182); let s = 88; g.fillStyle = '#FFF6E0'; do g.font = `400 ${s -= 2}px ${DISP}`; while (g.measureText(t2).width > w - 270); g.fillText(t2, w / 2, 288);
}
async function shareImg() {
  await fonts(); const c = calc(wy), k = document.createElement('canvas'), g = k.getContext('2d'); k.width = 1080; k.height = 1350; label(g, 1080, 1350, 'Cerveza Wrapped', String(wy));
  cardFacts(c).forEach(([b, p], i) => { const x = 112 + i % 2 * 436, y = 362 + (i >> 1) * 262; g.fillStyle = '#F4E6C6'; g.beginPath(); g.roundRect(x, y, 420, 244, 26); g.fill(); let s = i < 2 ? 112 : 76; do g.font = `400 ${s -= 2}px ${DISP}`; while (g.measureText(b).width > 372 && s > 24); g.fillStyle = '#8F1D0E'; g.fillText(b, x + 210, y + 138); g.fillStyle = '#21150F'; let t = 31; do g.font = `700 ${t -= 1}px Montserrat,Roboto,Arial,sans-serif`; while (g.measureText(p).width > 384 && t > 16); g.fillText(p, x + 210, y + 196); });
  g.fillStyle = '#C5301C'; g.font = "700 50px 'Oleo Script'," + DISP; g.fillText(`${S.me.name || 'Yo'}, en Birrómetro`, 540, 1210);
  const blob = await new Promise(r => k.toBlob(r, 'image/png')); give(blob, `cerveza-wrapped-${wy}.png`, 'Imagen guardada');
}
async function give(blob, name, ok) {
  if (APP) { const b64 = await new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(blob); }); return APP.imagen(b64); }
  const f = new File([blob], name, { type: blob.type }); try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); if ($('wrap').open) ($('img') || $('gimg')).textContent = ok; else toast(ok);
}

/* ---------- ajustes ---------- */
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
$('cfg').onclick = () => {
  paintCopy(); $('bakd').textContent = S.bak ? `Última copia: ${new Date(S.bak).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'Todavía no has guardado ninguna.'; $('hush').checked = !!S.hush; $('nm').value = S.me.name; const on = matchMedia('(display-mode:standalone)').matches || navigator.standalone, ios = /iPhone|iPad/.test(navigator.userAgent); $('inst').hidden = !ask || on;
  $('howi').textContent = on ? 'Ya la tienes instalada.' : ios ? 'En Safari, pulsa Compartir y luego «Añadir a pantalla de inicio».' : ask ? 'Se queda en tu pantalla de inicio y funciona sin conexión.' : 'En Chrome, abre el menú de los tres puntos y pulsa «Añadir a pantalla de inicio».'; $('set').showModal();
};
$('inst').onclick = async () => { ask.prompt(); await ask.userChoice; ask = null; $('inst').hidden = true; };
$('hush').onchange = () => { S.hush = $('hush').checked; store(); render(); };
$('nm').onchange = () => { S.me.name = txt($('nm').value, 24); store(); render(); };
$('imp').onclick = () => $('file').click();
function load(d) {
  if (d?.app !== 'birrometro' || !Array.isArray(d.beers)) throw 0; const ids = new Set(S.beers.map(b => b.id)), nw = d.beers.map(cleanBeer).filter(b => b && !ids.has(b.id)); loadPh(d.fotos, nw); S.beers.push(...nw);
  for (const [y, a] of Object.entries(d.sites || {})) if (/^\d{4}$/.test(y) && Array.isArray(a)) S.sites[y] = [...new Set([...(S.sites[y] || []), ...a.map(x => txt(x, 50)).filter(Boolean)])];
  for (const [i, p] of Object.entries(d.pals || {})) if (!Object.hasOwn(S.pals, i)) try { addPal('BIRRA.' + enc({ i, n: p.name, ys: p.ys })); } catch { }
  if (!ids.size && d.me?.id && /^[\w-]+$/.test(d.me.id)) S.me = { id: txt(d.me.id, 40), name: S.me.name || txt(d.me.name, 24) }; store(); return nw.reduce((a, b) => a + b.q, 0);
}
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('set').close(); const was = JSON.stringify(S); try { const d = JSON.parse(await f.text()), n = load(d), who = txt(d.me?.name, 24); render(); toast(n ? `Añadidas ${cer(n)}${who && who !== S.me.name ? ' de ' + who : ''}` : 'Ya tenías todas esas cervezas.', n ? () => { S = JSON.parse(was); store(); render(); } : null); } catch { toast('Ese archivo no es una copia de Birrómetro.'); } };
let sure; $('wipe').onclick = () => { if (!sure) { sure = setTimeout(() => { sure = 0; $('wipe').textContent = 'Borrar todas mis cervezas'; }, 5000); $('wipe').textContent = `Pulsa otra vez para borrar ${cer(S.beers.reduce((a, b) => a + b.q, 0))}`; return; } clearTimeout(sure); sure = 0; $('wipe').textContent = 'Borrar todas mis cervezas'; const o = S.beers, os = S.sites; S.beers = []; S.sites = {}; store(); $('set').close(); render(); toast('Todo borrado', () => { S.beers = o; S.sites = os; store(); render(); }); };
$('hf').onsubmit = () => { S.me.name = txt($('hn').value, 24); store(); render(); }; $('hi').addEventListener('cancel', e => e.preventDefault());
$$('[data-x]').forEach(b => b.onclick = () => b.closest('dialog').close()); $$('.sheet').forEach(d => d.addEventListener('click', e => { if (e.target === d && d.id !== 'hi' && d.id !== 'room' && e.clientY < d.getBoundingClientRect().top) d.close(); }));

$$('.sheet .top').forEach(h => {
  const d = h.closest('dialog'); let y0 = 0, dy = 0; h.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  h.addEventListener('touchmove', e => { dy = Math.max(0, e.touches[0].clientY - y0); if (d.scrollTop < 2) d.style.transform = `translateY(${dy}px)`; }, { passive: true });
  h.addEventListener('touchend', () => { d.style.transform = ''; if (dy > 90 && d.scrollTop < 2) d.close(); });
});

/* ---------- navegación ---------- */
/* botón Atrás de Android: cierra lo abierto, vuelve al vaso o deja salir */
function atras() { const d = $$('dialog[open]').at(-1); if (d) { if (d.id === 'hi') return false; d.close(); return true; } if (tab !== 'home') { go('home'); return true; } return false; }
if (APP) { $('snd').hidden = !APP.enviar; $('wgt').hidden = !APP.ponerWidget; $('wgo').onclick = () => { $('set').close(); if (!APP.ponerWidget()) toast('Mantén pulsada la pantalla de inicio, entra en Widgets y busca Birrómetro.'); }; $('insta').hidden = true; $('ver').textContent = `Versión ${APP.version()}`; }
const BG = { home: '#0F4A3B', cal: '#24599F', stats: '#17614F', pals: '#CF3B26' };
function render(anim) {
  const Y = years(); $$('.yr').forEach(e => { const i = Y.indexOf(Yr); e.innerHTML = `<button aria-label="Año anterior"${i > 0 ? '' : ' disabled'}>‹</button>${Yr}<button aria-label="Año siguiente"${i < Y.length - 1 ? '' : ' disabled'}>›</button>`; e.firstElementChild.onclick = () => { Yr = Y[i - 1]; day = 0; render(); }; e.lastElementChild.onclick = () => { Yr = Y[i + 1]; day = 0; render(); }; });
  ({ home: () => home(anim), cal, stats, pals })[tab]();
}
function go(t, anim) { tab = t; if (t === 'home') Yr = now(); for (const k in BG) $(k).hidden = k !== t; $$('nav [data-t]').forEach(b => b.dataset.t === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); barra(BG[t]); if (t !== 'home') $(t).scrollTop = 0; render(anim); }
$$('nav [data-t]').forEach(b => b.onclick = () => go(b.dataset.t));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { recoger(); render(); newYear(); askOpen(); } }); $('upd').onclick = () => APP.actualizar();

$('ybt').onclick = openYears; setInterval(newYear, 20000);
lastMl = yearMl(); go('home'); if (!S.me.name) { store(); $('hi').showModal(); }
askOpen();
navigator.storage?.persist?.().catch(() => { });
if (!APP && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
