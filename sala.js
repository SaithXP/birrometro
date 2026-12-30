'use strict';
/* Wrapped en grupo, sin internet: los datos pasan de móvil a móvil con códigos QR.
   1. Cada colega enseña su código (BP1) y quien crea la sala lo escanea.
   2. Quien crea la sala enseña el código del grupo (BG1), que todos escanean. Si no cabe en uno, va pasando en varios.
   3. Ese código dice cuánto falta para empezar, así que todos los móviles arrancan y avanzan a la vez. */

/* ---------- QR ---------- */
qrcode.stringToBytes = s => [...new TextEncoder().encode(s)];
function qr(cv, text) {
  const q = qrcode(0, 'L'); q.addData(text, 'Byte'); q.make();
  const n = q.getModuleCount(), s = Math.max(4, Math.floor(900 / (n + 8))), g = cv.getContext('2d'); cv.width = cv.height = s * (n + 8);
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.width); g.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * s, (y + 4) * s, s, s);
}
let cam = null; const stopCam = () => { if (cam) { cam.dead = true; cam.stream?.getTracks().forEach(t => t.stop()); cam = null; } };
async function scan(video, on) {
  stopCam(); const me = cam = { dead: false };
  if (!navigator.mediaDevices?.getUserMedia) throw 'Este móvil no deja usar la cámara desde la app.';
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: on ? 1280 : 1920 }, height: { ideal: on ? 720 : 1080 } } }); }
  catch (e) { throw e.name === 'NotAllowedError' ? 'Necesito permiso para usar la cámara. Dáselo en los ajustes del móvil y vuelve a entrar.' : 'No he podido abrir la cámara. Cierra otras apps que la estén usando y prueba otra vez.'; }
  if (me.dead) return st.getTracks().forEach(t => t.stop()); me.stream = st; video.srcObject = st; await video.play().catch(() => { });
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  (function look() {
    if (me.dead || !on) return; const w = video.videoWidth, h = video.videoHeight;
    if (w) { const s = Math.min(w, h), d = Math.min(s, 640); if (c.width !== d) c.width = c.height = d; g.drawImage(video, (w - s) / 2, (h - s) / 2, s, s, 0, 0, d, d); const r = jsQR(g.getImageData(0, 0, d, d).data, d, d, { inversionAttempts: 'dontInvert' }); if (r?.data) on(r.data); }
    setTimeout(look, 60);
  })();
}

/* ---------- lo que viaja en los códigos ---------- */
const KI = Object.keys(K), myId = () => S.me.id.slice(-6);
const pack = x => [x.y, x.c, Math.round(x.l / 10), x.m, x.b.slice(0, 4), x.k.slice(0, 3).map(([k, n]) => [KI.indexOf(k), n]), x.bn, x.s];
const unpack = a => Array.isArray(a) ? { y: num(a[0], 2000, 2100), c: num(a[1], 0, 99999), l: num(a[2], 0, 1e7) * 10, m: Array.from({ length: 12 }, (_, i) => num(a[3]?.[i], 0, 9999)), b: pairs(a[4]), k: (Array.isArray(a[5]) ? a[5] : []).slice(0, 4).filter(x => Array.isArray(x) && KI[x[0]]).map(x => [KI[x[0]], num(x[1], 0, 99999)]), bn: num(a[6], 0, 999), s: num(a[7], 0, 9999) } : null;
const person = (id, name, x) => ({ id: txt(id, 12), name: txt(name, 24) || 'Anónimo', ...x });
function myCode() { const ys = [...new Set(S.beers.map(b => new Date(b.t).getFullYear()))].sort().slice(-2); return 'BP1' + JSON.stringify([myId(), S.me.name, ys.map(y => pack(sumry(y)))]); }
function readPerson(t, y) { if (!t.startsWith('BP1')) return null; try { const [id, name, ys] = JSON.parse(t.slice(3)), x = ys.map(unpack).find(q => q?.y === y); return { id: txt(id, 12), name: txt(name, 24) || 'Anónimo', x }; } catch { return null; } }

/* ---------- la sala ---------- */
let RM = null; const rb = h => { $('rb').innerHTML = h; };
const lens = '<div class="lens"><video playsinline muted autoplay></video><i></i></div>', nam = P => `<div class="who">${P.map((p, i) => `<span style="--i:${i}">${esc(p.name)}</span>`).join('')}</div>`;
const camera = on => scan($('rb').querySelector('video'), on).catch(e => { const l = $('rb').querySelector('.lens'); if (l) l.outerHTML = `<p class="err" role="alert">${esc(typeof e === 'string' ? e : 'No he podido abrir la cámara.')}</p>`; });
const secs = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function awake(on) { APP?.despierta?.(on); if (on) navigator.wakeLock?.request('screen').then(l => { awake.l?.release(); awake.l = l; }).catch(() => { }); else { awake.l?.release().catch(() => { }); awake.l = null; } }

function hostRoom(y) {
  if (!wrapOpen(y)) return toast('El Wrapped todavía no está abierto.'); if (!calc(y).n) return toast(`No tienes cervezas en ${y}.`);
  RM = { y, P: [person(myId(), S.me.name, sumry(y))] }; $('rt').textContent = 'Tu sala'; $('room').showModal(); awake(true);
  rb(`<p>Que cada colega entre en <b>Colegas > Unirme a una sala</b> y te enseñe su código.</p>${lens}<div id="rw"></div><p class="err" id="re" role="status"></p><button class="btn wide amb" id="rgo" disabled></button>`);
  const paint = () => { const n = RM.P.length; $('rw').innerHTML = nam(RM.P); $('rgo').disabled = n < 2; $('rgo').textContent = n < 2 ? 'Esperando a tus colegas' : `Ya estamos los ${n}`; }; paint();
  $('rgo').onclick = () => { prime(); showGroup(); };
  camera(t => {
    if (!RM || RM.start) return; const p = readPerson(t, y); if (!p) { if (t.startsWith('BG1')) $('re').textContent = 'Ese es el código de otra sala.'; return; }
    if (!p.x || !p.x.c) { $('re').textContent = `${p.name} no tiene cervezas en ${y}.`; return; }
    if (RM.P.some(q => q.id === p.id)) return; if (RM.P.length >= 30) { $('re').textContent = 'La sala está llena: caben 30.'; return; }
    RM.P.push(person(p.id, p.name, p.x)); $('re').textContent = ''; navigator.vibrate?.(70); paint();
  });
}
function showGroup() {
  stopCam(); const all = JSON.stringify([RM.y, RM.P.map(p => [p.id, p.name, pack({ ...p, y: RM.y })])]), ch = [...all], sz = 260, n = Math.ceil(ch.length / sz), sid = uid().slice(-3); let i = 0;
  RM.start = Date.now() + (22 + 7 * RM.P.length) * 1000; $('rt').textContent = 'Escanead esto';
  rb(`<canvas id="rq" class="qr" role="img" aria-label="Código de la sala"></canvas><p class="cd" id="rc" role="timer"></p>${nam(RM.P)}<p>Escaneadlo antes de que llegue a cero. Si alguien se queda fuera, volved a crear la sala.</p>`);
  const me = RM; (function turn() { if (RM !== me) return; qr($('rq'), `BG1|${sid}|${i}|${n}|${Math.round((me.start - Date.now()) / 100)}|${ch.slice(i * sz, i * sz + sz).join('')}`); i = (i + 1) % n; setTimeout(turn, n > 1 ? 380 : 700); })();
  countdown(() => { const { y, P, start } = me; $('room').close(); play(y, P, start, true); });
}
function countdown(go) { const me = RM; (function t() { if (RM !== me) return; const s = Math.ceil((me.start - Date.now()) / 1000); if (s <= 0) { $('rc').textContent = 'En marcha'; return go(); } $('rc').textContent = secs(s); setTimeout(t, 120); })(); }
function joinRoom() {
  if (!S.beers.length) return toast('Apunta alguna cerveza antes de entrar en una sala.');
  RM = {}; $('rt').textContent = 'Enseña tu código'; $('room').showModal(); awake(true);
  rb(`<p>Que lo escanee quien ha creado la sala.</p><canvas id="rq" class="qr" role="img" aria-label="Tu código"></canvas><button class="btn wide amb" id="rgo">Ya me ha escaneado</button>`); qr($('rq'), myCode());
  $('rgo').onclick = () => {
    prime(); $('rt').textContent = 'Escanea la sala'; rb(`<p>Apunta al código que sale en el móvil de quien ha creado la sala.</p>${lens}<p class="cd" id="rp" role="status"></p>`);
    const me = RM; let sid = '', got = [];
    camera(t => {
      if (RM !== me || me.P) return; const m = /^BG1\|(\w+)\|(\d+)\|(\d+)\|(-?\d+)\|([\s\S]*)$/.exec(t); if (!m) { if (t.startsWith('BP1')) $('rp').textContent = 'Ese es el código de un colega'; return; }
      if (m[1] !== sid) { sid = m[1]; got = []; } if (+m[3] > 60 || +m[2] >= +m[3]) return; got[+m[2]] = m[5]; const n = got.filter(x => x != null).length; if (+m[3] > 1) $('rp').textContent = `${n} de ${m[3]}`; if (n < +m[3]) return;
      try { const [y, a] = JSON.parse(got.join('')); me.P = a.slice(0, 30).map(([i, nm, x]) => person(i, nm, unpack(x))).filter(p => p.c); me.y = num(y, 2000, 2100); if (me.P.length < 2) throw 0; } catch { me.P = null; got = []; return; }
      me.start = Date.now() + m[4] * 100; stopCam(); navigator.vibrate?.(70); $('rt').textContent = 'Estás dentro'; rb(`<p>El Wrapped de la barra empieza en</p><p class="cd" id="rc" role="timer"></p>${nam(me.P)}`);
      countdown(() => { const { y, P, start } = me; $('room').close(); play(y, P, start); });
    });
  };
}
onClose('room', () => { stopCam(); RM = null; if (!$('wrap').open) awake(false); });

/* ---------- el show ---------- */
let SY = null;
/* la música solo sale del móvil que ha creado la sala: varios a la vez, con décimas de diferencia, sonarían fatal */
function play(y, P, start, host) {
  P = P.map(p => person(p.id, p.name, unpack(pack({ ...p, y })))); // lo mismo, y redondeado igual, en todos los móviles
  S.group = { y, P }; S.room = [...new Set([...(S.room || []), y])]; store(); if (tab === 'pals' || tab === 'home') render();
  const g = gslides(y, P); let t = 0; startWrap(y, g, start && !host); if (start) { SY = { start, ends: g.map(s => t += s[2]) }; $('wrap').classList.add('sync'); awake(true); beat(); }
}
function beat() {
  if (!SY || !$('wrap').open) return; const t = (Date.now() - SY.start) / 1000, last = W.length - 1; let i = SY.ends.findIndex(e => t < e); if (i < 0) i = last;
  if (i !== wi) { wi = i; show(); } const left = SY.ends[i] - t; if (left < 6.9 && SY.roll !== i && document.querySelector('#sl .qz') && left > 5) { SY.roll = i; fx('roll'); } if (left < 4.500 && i < last) reveal(); if (i >= last) { SY = null; $('wrap').classList.remove('sync'); return; } setTimeout(beat, 100);
}
onClose('wrap', () => { SY = null; $('wrap').classList.remove('sync'); awake(false); });

const cosine = (a, b) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; } return x && y ? d / Math.sqrt(x * y) : 0; };
const alike = (a, b) => { const B = [...new Set([...a.b, ...b.b].map(x => x[0]))], v = p => B.map(n => p.b.find(x => x[0] === n)?.[1] || 0); return .5 * cosine(a.m, b.m) + .5 * cosine(v(a), v(b)); };
const people = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a.at(-1);
function gslides(y, P) {
  const o = [], sl = (cl, s, h, x = '') => o.push([cl, `<div class="in">${h}</div>${x}`, s]), R = [...P].sort((a, b) => b.c - a.c), tot = P.reduce((a, p) => a + p.c, 0), L = P.reduce((a, p) => a + p.l, 0) / 1000, me = R.findIndex(p => p.id === myId());
  sl('l has', 6, `<div class="plaq"><h1>El Wrapped de la barra</h1><p>${esc(people(P.slice(0, 12).map(p => p.name)))}, esto es lo que ha dado de sí vuestro ${y}.</p></div>`, shelf(['jarra', 'cana', 'tercio', 'doble', 'jarra']));
  QS = {}; const r = dice(y + P.map(p => p.id).join('')), a4 = amounts(tot, r); if (a4) sl('l', 14, quiz('t', '¿Cuántas cervezas lleváis entre todos?', ...a4));
  const who = (id, cl, q, best, f, x) => { const o4 = among(P, best, r); sl(cl, 15, quiz(id, q, o4.map(p => p.name), o4.flatMap((p, i) => f(p) ? [i] : []), x)); };
  const gap = daysIn(y) * 1440 / tot; sl('m ctr', 8, `<h2>Entre todos</h2><div class="pos"><div class="n${tot > 999 ? ' w4' : ''}" data-n="${tot}">${es(tot)}</div><b>cervezas</b></div><p>Una cada ${gap < 90 ? es(gap) + ' minutos' : es(gap / 60) + ' horas'}, día y noche, todo el año.</p>`);
  const kg = Math.min(16, Math.ceil(L / 50)); sl('a', 8, `<h2>En litros son</h2><div class="n s" data-n="${Math.round(L)}">${es(L)}</div><p>${L >= 50 ? `Os habéis ventilado ${es(Math.floor(L / 50))} ${L < 100 ? 'barril' : 'barriles'} de bar.` : 'Ni un barril de bar entre todos. Hay margen.'}</p><div class="kegs many">${Array.from({ length: kg }, (_, i) => `<div><i style="--i:${i * 3};height:${Math.min(1, L / 50 - i) * 100}%"></i></div>`).join('')}</div>`);
  who('r', 'r', '¿Quién ha bebido más?', R[0], p => p.c === R[0].c);
  const top = R.slice(0, 8); sl('k', 5 + top.length, `<h2>La clasificación</h2><div class="bars rev">${top.map((p, i) => `<div class="bar${i === me ? ' me' : ''}" style="--d:${top.length - 1 - i}"><div class="t"><span>${i + 1}. ${esc(p.name)}</span><span>${es(p.c)}</span></div><i style="width:${p.c / R[0].c * 100}%"></i></div>`).join('')}</div>${R.length > 8 ? `<p>Y ${R.length - 8} más que saben beber con calma.</p>` : ''}`);
  const M = MN.map((_, i) => P.reduce((a, p) => a + p.m[i], 0)), bm = M.indexOf(Math.max(...M)); sl('c', 8, `<h2>${MN[bm]} fue vuestro mes</h2>${cols(M, MN.map(m => m[0]))}<p>${cer(M[bm])} entre todos.</p>`);
  const mk = Math.max(...P.map(p => p.m[bm])); who('m', 'a', `¿Quién mandó en ${MN[bm].toLowerCase()}?`, P.find(p => p.m[bm] === mk), p => p.m[bm] === mk);
  sl('k', 11, `<h2>Quién mandó cada mes</h2><div class="kings">${M.map((v, i) => { const w = v && [...P].sort((a, b) => b.m[i] - a.m[i])[0]; return `<span>${MN[i].slice(0, 3)}</span><b>${w ? esc(w.name) : 'Nadie'}</b><strong>${w ? w.m[i] : 0}</strong>`; }).join('')}</div>`);
  const B = {}; P.forEach(p => p.b.forEach(([n, v]) => B[n] = (B[n] || 0) + v)); const tb = topOf(B); if (tb.length > 2) { const o4 = among(tb.slice(0, 7), tb[0], r); sl('l', 14, quiz('b', '¿Cuál es la cerveza de la barra?', o4.map(x => x[0]), o4.flatMap((x, i) => x[1] === tb[0][1] ? [i] : []))); } if (tb.length) sl('k', 8, `<h2>La cerveza de la barra es ${esc(tb[0][0])}</h2>${bars(tb.slice(0, 5))}<p>Contando las favoritas de cada uno.</p>`);
  sl('g', 6 + Math.min(8, P.length), `<h2>Qué cervecero es cada uno</h2><div class="kinds2">${R.slice(0, 8).filter(p => p.k[0]).map(p => `<div>${draw(p.k[0][0])}<span><b>${esc(p.name)}</b>${K[p.k[0][0]][4]}</span></div>`).join('')}</div>`);
  const sp = mix(P, r)[0]; who('w', 'c guess', '¿De quién es este año?', sp, p => p.id === sp.id, `${cols(sp.m, MN.map(m => m[0]))}${sp.b[0] ? `<p>Su cerveza es ${esc(sp.b[0][0])}.</p>` : ''}`);
  const pr = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) pr.push([alike(P[i], P[j]), P[i], P[j]]); pr.sort((a, b) => b[0] - a[0]); const [s1, a, b] = pr[0], [s2, c, d] = pr.at(-1);
  sl('l', 10, `<h2>Almas gemelas</h2><h1 class="pairn">${esc(a.name)} y ${esc(b.name)}</h1><p>Beben lo mismo y en los mismos meses: se parecen un ${es(s1 * 100)} %.</p>${pr.length > 1 ? `<h2 style="margin-top:1em">Y la noche y el día</h2><p>${esc(c.name)} y ${esc(d.name)}, con un ${es(s2 * 100)} %.</p>` : ''}`);
  sl('l', 16, pourSlide());
  sl('p', 13, `<h2>Premios de la barra</h2><div class="big">${awards(P)}</div>`);
  if (me >= 0) sl('r', 7, `<h2>${esc(R[me].name)}, tú has puesto el</h2><div class="n s">${es(R[me].c / tot * 100)} %</div><p>${cer(R[me].c)}. Quedas ${me + 1}.º de ${R.length}.</p>`);
  o.push(['g', scoreSlide(true), 15]);
  sl('m', 1, `<div class="card"><h2>La barra ${y}</h2><div class="big">${[[es(tot), 'cervezas'], [es(L) + ' L', 'en total'], [R[0].name, `en cabeza, con ${es(R[0].c)}`], [MN[bm], `vuestro mes, con ${es(M[bm])}`], ...(tb[0] ? [[tb[0][0], 'la cerveza de la barra']] : []), [String(P.length), 'colegas']].map(x => fact(...x)).join('')}</div></div><button class="btn amb wide" id="gimg" style="margin-top:16px">Compartir la clasificación</button>`);
  return o;
}
async function groupImg() {
  await fonts(); const { y, P } = S.group, R = [...P].sort((a, b) => b.c - a.c).slice(0, 8), tot = P.reduce((a, p) => a + p.c, 0), k = document.createElement('canvas'), g = k.getContext('2d'); k.width = 1080; k.height = 1350; label(g, 1080, 1350, 'El Wrapped de la barra', String(y));
  const h = Math.min(124, 760 / R.length), fit = (t, s, w) => { do g.font = `400 ${s -= 1}px ${DISP}`; while (g.measureText(t).width > w && s > 16); }; R.forEach((p, i) => { const Y = 372 + i * h, w = 836 * p.c / R[0].c; g.fillStyle = '#21150F'; g.textAlign = 'right'; fit(es(p.c), h * .38, 200); g.fillText(es(p.c), 958, Y + h * .36); g.textAlign = 'left'; fit(`${i + 1}. ${p.name}`, h * .38, 620); g.fillText(`${i + 1}. ${p.name}`, 122, Y + h * .36); const b = g.createLinearGradient(0, Y + h * .48, 0, Y + h * .8); (i ? ['#FFC94F', '#D98200'] : ['#DE4B33', '#A32411']).forEach((c, j) => b.addColorStop(j, c)); g.fillStyle = b; g.beginPath(); g.roundRect(122, Y + h * .48, Math.max(26, w), h * .32, 10); g.fill(); g.fillStyle = '#FFF1CC'; g.beginPath(); g.roundRect(122 + Math.max(26, w) - 18, Y + h * .48, 18, h * .32, 9); g.fill(); });
  g.textAlign = 'center'; g.fillStyle = '#C5301C'; g.font = "700 50px 'Oleo Script'," + DISP; g.fillText(`${cer(tot)} entre ${P.length}`, 540, 1210);
  give(await new Promise(r => k.toBlob(r, 'image/png')), `wrapped-de-la-barra-${y}.png`, 'Imagen guardada');
}
