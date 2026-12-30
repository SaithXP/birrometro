'use strict';
/* Rondas por QR, sin internet: uno apunta lo que ha pedido la mesa, enseña el código (BR1) y cada cual elige la suya. */
const cerveza = l => kn(l.k) + (l.b ? ' de ' + l.b : '');
const readRonda = t => {
  if (!t.startsWith('BR1')) return null;
  try {
    const [g, n, s, m, p, L] = JSON.parse(t.slice(3)), at = m * 6e4, l = L.slice(0, 8).filter(x => Array.isArray(x) && KI[x[0]]).map(x => ({ k: KI[x[0]], ml: num(x[1], 50, 5000, K[KI[x[0]]][2]), b: txt(x[2], 40), p: num(x[3], 0, 1e5), q: num(x[4], 1, 99, 1) }));
    return txt(g, 12) && l.length ? { g: txt(g, 12), n: txt(n, 24) || 'Anónimo', s: txt(s, 50), t: Math.abs(Date.now() - at) < 432e5 ? at : Date.now(), pay: !!p, l } : null;
  } catch { return null; }
};
$('ron').onclick = () => {
  RM = {}; $('rt').textContent = 'Ronda'; const old = S.ronda && Date.now() - S.ronda.t < 2 * 36e5;
  rb(`<p>Uno apunta lo que ha pedido la mesa y los demás lo escanean para sumarse la suya. Sin internet.</p><button class="btn wide amb" id="r1">Escanear una ronda</button><button class="btn wide" id="r2">Apuntar una ronda nueva</button>${old ? '<button class="lnk" id="r3" style="width:100%;margin-top:8px">Volver a enseñar la última</button>' : ''}`);
  $('r1').onclick = scanRonda; $('r2').onclick = newRonda; if (old) $('r3').onclick = () => showRonda(S.ronda.c); $('room').showModal();
};
function newRonda() {
  const h = here(), L = []; let mine = 0; RM = {}; $('rt').textContent = 'Nueva ronda'; E = { free: { b: false, s: false }, bs: [...new Set([...recent('b'), ...BRANDS])], ss: [...new Set([...recent('s'), ...Object.values(S.sites).flat()])] }; E.free.s = !E.ss.length;
  rb(`<span class="lab">Elige la marca y toca lo que ha pedido la mesa</span><input id="rfb" aria-label="Marca" autocomplete="off" maxlength="40" enterkeyhint="done" placeholder="Escribe la marca"><div class="chips wr" id="rcb" role="group" aria-label="Marca"></div>
    <div class="kinds" id="rk" role="group" aria-label="Añadir a la ronda" style="margin-top:12px">${['cana', 'doble', 'tercio', 'botellin', 'jarra', 'copa', 'lata', 'pinta'].map(k => `<button type="button" data-k="${k}">${draw(k)}${K[k][0]}</button>`).join('')}</div><div id="rls"></div>
    <span class="lab">Sitio</span><input id="rfs" aria-label="Sitio" autocomplete="off" maxlength="50" enterkeyhint="done" placeholder="¿En qué bar?"><div class="chips wr" id="rcs" role="group" aria-label="Sitio"></div>
    <label class="sw"><input type="checkbox" id="rpay" checked><span>Pago yo la ronda</span></label><div class="foot"><button class="btn amb" id="rgo" disabled></button></div>`);
  const B = $('rfb'), P = $('rfs'); B.value = recent('b')[0] || ''; P.value = h.s; const ps = () => { pick('rcb', B, E.bs, 'b', 'Otra marca'); pick('rcs', P, E.ss, 's', 'Otro sitio'); }; ps(); B.oninput = P.oninput = ps; B.onkeydown = P.onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  const same = (v, a) => a.find(x => x.toLowerCase() === v.trim().toLowerCase()) || v.trim();
  const paint = () => {
    const n = L.reduce((a, l) => a + l.q, 0); if (mine >= L.length) mine = L.length - 1;
    $('rls').innerHTML = L.length ? `${L.map((l, i) => `<div class="rln">${draw(l.k)}<b>${esc(cerveza(l))}</b><span class="eu"><input inputmode="decimal" data-p="${i}" aria-label="Precio de ${esc(cerveza(l))}" value="${l.p ? es(l.p / 100, 2) : ''}" placeholder="0,00">€</span><div class="step"><button type="button" data-m="${i}" aria-label="Una menos">−</button><output>${l.q}</output><button type="button" data-a="${i}" aria-label="Una más">+</button></div></div>`).join('')}<span class="lab">¿Cuál es la tuya?</span><div class="chips wr">${L.map((l, i) => `<button type="button" data-i="${i}" aria-pressed="${i === mine}">${esc(cerveza(l))}</button>`).join('')}<button type="button" data-i="-1" aria-pressed="${mine < 0}">Ninguna</button></div>` : '';
    $('rgo').disabled = !n; $('rgo').textContent = n ? `Enseñar el código (${n})` : 'Añade alguna cerveza';
  }; paint();
  $('rk').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; const b = txt(same(B.value, E.bs), 40), l = L.find(x => x.k === k && x.b === b); if (l) l.q = Math.min(99, l.q + 1); else if (L.length < 8) { L.push({ k, ml: K[k][2], b, q: 1, p: price(k, K[k][2], b, P.value, true) }); if (L.length === 1) mine = 0; } else toast('Caben ocho cervezas distintas por ronda.'); navigator.vibrate?.(20); paint(); };
  $('rls').onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.a) L[d.a].q = Math.min(99, L[d.a].q + 1); else if (d.m) { if (!--L[d.m].q) L.splice(d.m, 1); } else if (d.i) mine = +d.i; paint(); };
  $('rls').onchange = e => { const i = e.target.dataset.p; if (i) { L[i].p = cents(e.target.value); paint(); } };
  $('rgo').onclick = () => {
    const g = uid().slice(-8), s = txt(same(P.value, E.ss), 50), pay = $('rpay').checked, tot = L.reduce((a, l) => a + l.p * l.q, 0), code = 'BR1' + JSON.stringify([g, S.me.name, s, Math.floor(Date.now() / 6e4), pay ? 1 : 0, L.map(l => [KI.indexOf(l.k), l.ml, l.b, l.p, l.q])]);
    S.ronda = { c: code, t: Date.now() }; const l = L[mine]; if (l) put(cleanBeer({ id: uid(), t: Date.now(), k: l.k, ml: l.ml, b: l.b, s, w: h.w, q: 1, p: l.p, g, ...(pay && tot ? { pg: tot } : {}) })); else store(); showRonda(code);
  };
}
function showRonda(code) {
  $('rt').textContent = 'Que la escaneen'; rb(`<p>Cada uno, en su Birrómetro: <b>Ronda > Escanear una ronda</b>.</p><canvas id="rq" class="qr" role="img" aria-label="Código de la ronda"></canvas><button class="btn wide amb" id="rgo">Hecho</button>`); qr($('rq'), code); awake(true); $('room').scrollTop = 0; $('rgo').onclick = () => $('room').close();
}
function scanRonda() {
  RM = {}; const me = RM; $('rt').textContent = 'Escanear ronda'; rb(`<p>Apunta al código del móvil de quien ha apuntado la ronda.</p>${lens}<p class="err" id="re" role="status"></p>`);
  camera(t => {
    if (RM !== me || me.r) return; const r = readRonda(t); if (!r) { $('re').textContent = t.startsWith('B') ? 'Ese código es del Wrapped en grupo, no de una ronda.' : 'Ese código no es de Birrómetro.'; return; }
    if (S.beers.some(b => b.g === r.g)) { $('re').textContent = 'Esta ronda ya la tienes apuntada.'; return; } me.r = r; stopCam(); navigator.vibrate?.(70); $('rt').textContent = '¿Cuál es la tuya?';
    rb(`<p>Ronda de <b>${esc(r.n)}</b>${r.s ? ` en <b>${esc(r.s)}</b>` : ''}.${r.pay ? ` Invita ${esc(r.n)}.` : ''}</p><div class="mia">${r.l.map((l, i) => `<button data-i="${i}">${draw(l.k)}<b>${esc(cerveza(l))}</b>${l.p && !r.pay ? `<span>${eur(l.p)}</span>` : ''}</button>`).join('')}</div>`);
    $('rb').querySelector('.mia').onclick = e => { const l = r.l[e.target.closest('[data-i]')?.dataset.i]; if (!l) return; $('room').close(); put(cleanBeer({ id: uid(), t: r.t, k: l.k, ml: l.ml, b: l.b, s: r.s, w: r.n, q: 1, p: l.p, g: r.g, ...(r.pay ? { pg: 0 } : {}) })); };
  });
}
