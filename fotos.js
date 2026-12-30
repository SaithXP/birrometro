'use strict';
/* Fotos de las cervezas. Se quedan en el móvil (IndexedDB), reducidas y sin la ubicación que guarda la cámara.
   La cerveza solo lleva la marca f; la foto se busca por su id. */
const FT = { u: new Map(), db: null };
const fdb = () => FT.db ??= new Promise((ok, no) => { const r = indexedDB.open('birrometro-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }).catch(e => { FT.db = null; throw e; });
const fop = async (mode, run) => { const db = await fdb(); return new Promise((ok, no) => { const t = db.transaction('f', mode), q = run(t.objectStore('f')); t.oncomplete = () => ok(q?.result); t.onabort = t.onerror = () => no(t.error); }); };
const fkeep = (id, blob) => { FT.u.set(id, URL.createObjectURL(blob)); return blob.arrayBuffer().then(b => fop('readwrite', s => s.put(b, id))); };
const fget = id => fop('readonly', s => s.get(id));
async function furl(id) { if (!FT.u.has(id)) { const b = await fget(id); if (!b) return null; FT.u.set(id, URL.createObjectURL(new Blob([b], { type: 'image/jpeg' }))); } return FT.u.get(id); }
/* si no se puede guardar, la cerveza se queda, pero sin foto */
const fsave = (id, blob) => fkeep(id, blob).catch(() => { FT.u.delete(id); const b = S.beers.find(x => x.id === id); if (b) delete b.f; store(); render(); toast('No queda sitio para la foto. La cerveza sí está apuntada.'); });
/* pone las fotos en su hueco; si falta alguna, el dibujo de siempre */
const hydrate = root => $$('img[data-ph]', root).forEach(async i => { const u = await furl(i.dataset.ph).catch(() => null); if (u) i.src = u; else if (i.isConnected) i.outerHTML = draw(i.dataset.k); });
const fimg = (b, c) => `<img class="${c}" data-ph="${esc(b.id)}" data-k="${b.k}" alt="Foto: ${esc(cerveza(b))}">`;
/* al abrir la app, fuera las fotos de cervezas borradas. Mira lo guardado en ese instante, no lo que hay en memoria: otra ventana puede acabar de guardar una */
async function sweep() {
  if (!SANE) return; const db = await fdb(), t = db.transaction('f', 'readwrite'), s = t.objectStore('f'), q = s.getAllKeys();
  q.onsuccess = () => { let B; try { B = JSON.parse(localStorage.getItem(KEY)).beers; } catch { } if (!Array.isArray(B)) return; const has = new Set([...B, ...S.beers].filter(b => b.f).map(b => b.id)); q.result.forEach(k => { if (!has.has(k)) s.delete(k); }); };
  return new Promise((ok, no) => { t.oncomplete = ok; t.onabort = t.onerror = () => no(t.error); });
}

/* ---------- hacerla ---------- */
const jpg = (src, sx, sy, sw, sh) => { const z = Math.min(1, 1080 / Math.max(sw, sh)), c = document.createElement('canvas'); c.width = Math.round(sw * z); c.height = Math.round(sh * z); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(), 'image/jpeg', .78)); };
const IOS = !APP && (/iPhone|iPad/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
function setPh(b) { E.ph = b; paintPh(); }
async function paintPh() {
  const me = E, u = E.ph ? URL.createObjectURL(E.ph) : E.f && E.ph !== null ? await furl(E.id).catch(() => null) : null; if (E !== me) return;
  $('phb').hidden = !u; if (u) $('phi').src = u; else $('phi').removeAttribute('src');
}
/* en iPhone, el menú del sistema ya ofrece cámara y fototeca; en los demás, cámara propia con acceso a la galería */
$('phn').onclick = () => {
  if (IOS) return $('phf').click(); RM = {}; $('rt').textContent = 'Foto'; rb(`${lens.replace('"lens"', '"lens ph"')}<button class="btn wide amb" id="shot" disabled style="margin-top:14px">Hacer foto</button><button class="lnk" id="gal" style="width:100%">Elegir de la galería</button>`); $('room').showModal();
  const v = $('rb').querySelector('video'); v.onloadeddata = () => { $('shot').disabled = false; }; camera(null);
  $('gal').onclick = () => { $('room').close(); $('phf').click(); };
  $('shot').onclick = async () => { const w = v.videoWidth, h = v.videoHeight, s = Math.min(w, h); if (!s) return; $('shot').disabled = true; try { const b = await jpg(v, (w - s) / 2, (h - s) / 2, s, s); navigator.vibrate?.(30); $('room').close(); setPh(b); } catch { $('shot').disabled = false; } };
};
$('phf').onchange = async e => {
  const f = e.target.files[0], me = E; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); i.src = u;
  try { await i.decode(); const b = await jpg(i, 0, 0, i.naturalWidth, i.naturalHeight); if (E === me) setPh(b); } catch { toast('No puedo leer esa imagen.'); } URL.revokeObjectURL(u);
};
$('phx').onclick = () => setPh(null); $('phi').onclick = () => { $('sei').src = $('phi').src; $('see').showModal(); }; $('see').onclick = () => $('see').close();

/* ---------- la copia ---------- */
const b64 = buf => new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(buf instanceof Blob ? buf : new Blob([buf])); });
async function copia() {
  S.bak = Date.now(); store(); const head = JSON.stringify({ app: 'birrometro', v: 1, ...S }), F = $('cph').checked ? S.beers.filter(b => b.f) : [], p = []; if (!F.length) return new Blob([head], { type: 'application/json' });
  for (const b of F) { const x = await fget(b.id).catch(() => null); if (x) p.push(`${p.length ? ',' : ''}${JSON.stringify(b.id)}:"${await b64(x)}"`); } return new Blob([head.slice(0, -1), ',"fotos":{', ...p, '}}'], { type: 'application/json' });
}
/* fotos de una copia: solo las de cervezas nuevas, y solo si son JPEG de verdad */
function loadPh(F, nw) {
  for (const b of nw) if (b.f) { const s = F && Object.hasOwn(F, b.id) ? F[b.id] : ''; let u = null; if (typeof s === 'string' && s.length && s.length < 4e6) try { u = Uint8Array.from(atob(s), c => c.charCodeAt(0)); } catch { } if (u && u[0] === 255 && u[1] === 216) fsave(b.id, new Blob([u], { type: 'image/jpeg' })); else delete b.f; }
}
/* al APK se le pasa a trozos: con muchas fotos, de golpe se quedaría sin memoria */
async function toApp(blob, name, share) { APP.abrir(); for (let i = 0; i < blob.size; i += 393216) if (!APP.trozo(await b64(blob.slice(i, i + 393216)))) return toast('No queda sitio en el móvil para hacer la copia.'); APP.cerrar(name, share); }
let ready = null; const cname = () => `birrometro-${new Date().toISOString().slice(0, 10)}.json`, mb = b => es(Math.max(.1, b.size / 1e6), b.size < 1e7 ? 1 : 0) + ' MB';
function paintCopy() { ready = null; const n = S.beers.filter(b => b.f).length; $('cpl').hidden = !n; $('cpn').textContent = `Incluir ${n === 1 ? 'la foto' : `las ${es(n)} fotos`}`; $('exp').textContent = 'Guardar copia'; $('exp').disabled = $('snd').disabled = false; }
$('cph').onchange = paintCopy;
/* con fotos tarda un poco, y los navegadores solo dejan compartir justo después de un toque: por eso son dos pasos */
$('exp').onclick = async () => {
  if (ready) { const b = ready; $('set').close(); return give(b, cname(), 'Copia guardada'); } const F = !$('cpl').hidden && $('cph').checked;
  if (F) { $('exp').disabled = true; $('exp').textContent = 'Preparando'; } const b = await copia(); if (APP) { $('set').close(); return toApp(b, cname(), false); }
  if (!F) { $('set').close(); return give(b, cname(), 'Copia guardada'); } ready = b; $('exp').disabled = false; $('exp').textContent = `Guardar (${mb(b)})`;
};
$('snd').onclick = async () => { $('snd').disabled = true; const b = await copia(); $('set').close(); toApp(b, cname(), true); };
sweep().catch(() => { });
