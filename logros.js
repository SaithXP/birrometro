'use strict';
/* Logros: se calculan a partir de lo apuntado, así que no se guardan aparte ni se pierden al cambiar de móvil.
   Premian la variedad, puntuar, juntarse o parar un mes; ninguno pide beber más cantidad. */
const PAIS = {}; for (const [p, l] of Object.entries({
  es: 'mahou,estrella galicia,cruzcampo,san miguel,estrella damm,alhambra,ámbar,1906,el águila,victoria,voll-damm,moritz,keler', nl: 'heineken,amstel,grolsch,bavaria,la trappe', ie: "guinness,murphy's,kilkenny",
  de: "paulaner,franziskaner,erdinger,beck's,warsteiner,krombacher,bitburger,weihenstephan,löwenbräu,augustiner,spaten", us: 'budweiser,bud light,coors,miller,blue moon,sierra nevada', mx: 'coronita,corona,modelo,negra modelo,pacífico,sol,dos equis',
  be: 'leffe,stella artois,duvel,chimay,delirium,delirium tremens,hoegaarden,grimbergen,kwak,la chouffe,affligem', pt: 'super bock,sagres', it: 'peroni,moretti,birra moretti,menabrea,nastro azzurro,ichnusa', fr: 'desperados,kronenbourg,kronenbourg 1664,1664',
  dk: 'carlsberg,tuborg,faxe', cz: 'pilsner urquell,budvar,staropramen,kozel', jp: 'asahi,sapporo,kirin', uk: 'brewdog,punk ipa,newcastle,london pride', gr: 'mythos', pl: 'tyskie,żywiec,lech', cn: 'tsingtao', th: 'singha,chang', tr: 'efes', ar: 'quilmes', br: 'brahma,skol', co: 'aguila,club colombia', pe: 'cusqueña', do: 'presidente', cu: 'cristal,bucanero', jm: 'red stripe',
  at: 'gösser,stiegl,edelweiss,ottakringer,zipfer', ch: 'feldschlösschen,quöllfrisch', hr: 'ožujsko,ozujsko,karlovačko,karlovacko', rs: 'jelen', hu: 'dreher,borsodi,soproni', ro: 'ursus,timisoreana', bg: 'kamenitza,zagorka', se: 'mariestads,pripps', no: 'ringnes,hansa', fi: 'lapin kulta,karhu', is: 'einstök,viking', ee: 'saku,a. le coq', ua: 'obolon,lvivske', ru: 'baltika',
  in: 'kingfisher,cobra', vn: 'saigon,333,bia hanoi', id: 'bintang', kr: 'cass,hite,terra', sg: 'tiger', la: 'beerlao', au: "foster's,coopers,victoria bitter", nz: 'steinlager', ca: 'moosehead,labatt,molson', cl: 'kunstmann,escudo,austral', uy: 'patricia', ve: 'polar', cr: 'imperial', pa: 'balboa', bo: 'paceña', ma: 'casablanca', za: 'castle', ke: 'tusker', et: 'st. george', mt: 'cisk',
})) l.split(',').forEach(n => PAIS[n] = p);

const byBeer = f => S.beers.map(b => [f(b), b.t]).filter(x => x[0]).sort((a, b) => a[1] - b[1]);
/* meses completos sin ninguna, desde la primera cerveza y sin contar el mes en curso */
function dry() {
  if (!S.beers.length) return []; const mk = t => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth(); }, has = new Set(S.beers.map(b => mk(b.t))), o = [];
  for (let m = Math.min(...has); m < mk(Date.now()); m++) if (!has.has(m)) o.push([m, +new Date(Math.floor(m / 12), m % 12 + 1, 0, 12)]); return o;
}
/* Metas de bronce, plata, oro, platino y diamante. Se acumulan de un año a otro.
   Para quien apunta una al día, el platino lleva más de un año y el diamante, varios. */
const METAL = ['', 'Bronce', 'Plata', 'Oro', 'Platino', 'Diamante'];
const LG = [
  ['Veterano', [3, 12, 24, 48, 84], () => 'meses apuntando', () => byBeer(b => { const d = new Date(b.t); return d.getFullYear() * 12 + d.getMonth(); }), '<path d="M4 7h16v13H4zM4 11.500h16M8.500 4v5M15.500 4v5"/>'],
  ['Catador', [10, 25, 50, 100, 175], () => 'marcas', () => byBeer(b => b.b.toLowerCase()), '<path d="M4 5v7l8 8 7-7-8-8zM8 9v.1"/>'],
  ['Trotabares', [10, 40, 100, 200, 350], () => 'sitios', () => [...Object.values(S.sites).flat().map(s => [s.toLowerCase(), 0]), ...byBeer(b => b.s.toLowerCase())], '<path d="M12 21C5 13 5 10 5 9.500a7 7 0 0114 0c0 .5 0 3.500-7 11.500zM12 9.500v.1"/>'],
  ['Todo vale', [15, 40, 80, 150, 250], () => 'mezclas de marca y tamaño', () => byBeer(b => b.b && b.k !== 'otra' && b.b.toLowerCase() + '|' + b.k), '<path d="M4 9h5l-.6 11H4.600zM12 4h8l-1 16h-6z"/>'],
  ['Trotamundos', [4, 8, 14, 22, 35], () => 'países', () => byBeer(b => PAIS[b.b.toLowerCase()]), '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c-5 5-5 12 0 17M12 3.500c5 5 5 12 0 17"/>'],
  ['Crítico', [10, 50, 200, 500, 1200], () => 'puntuadas', () => byBeer(b => b.r && b.id), '<path d="M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>'],
  ['Buena gente', [5, 15, 40, 80, 150], () => 'compañías', () => byBeer(b => b.w.toLowerCase()), '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.500 19c0-7 11-7 11 0M15 13.500c4-.5 6.500 1.500 6.500 5.500"/>'],
  ['Cuentas claras', [20, 100, 300, 700, 1500], () => 'con precio', () => byBeer(b => b.p && b.id), '<path d="M17.500 6.500a7 7 0 100 11M4 10.500h9M4 13.500h8"/>'],
  ['De ronda', [3, 15, 50, 120, 250], () => 'rondas por QR', () => byBeer(b => b.g), '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500M20 14v6h-6"/>'],
  ['A palo seco', [1, 3, 8, 16, 30], n => n === 1 ? 'mes sin ninguna' : 'meses sin ninguna', dry, '<path d="M12 3c5 6 6.500 8.500 6.500 11a6.500 6.500 0 01-13 0C5.500 11.500 7 9 12 3zM4 4l16 16"/>'],
];
const logros = () => LG.map(([name, goals, unit, list, ic]) => {
  const seen = new Set(), when = []; for (const [k, t] of list()) if (!seen.has(k)) { seen.add(k); if (goals.includes(seen.size)) when.push(t); }
  const lv = when.length, goal = goals[Math.min(lv, goals.length - 1)]; return { name, ic, n: seen.size, lv, done: lv === goals.length, goal, prev: goals[lv - 1] || 0, when, unit, goals };
});
/* la chapa de una botella: 21 dientes, como las de verdad */
const RIM = Array.from({ length: 84 }, (_, i) => { const a = i / 84 * 2 * Math.PI, r = 45 + 3.4 * Math.cos(a * 21); return (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1); }).join('') + 'z';
const chapa = (ic, lv) => `<svg class="chapa" viewBox="0 0 100 100" aria-hidden="true"><path d="${RIM}" fill="${['#21150f1c', '#B4672F', '#9BA3AB', '#E39A00', '#7FBFB2', '#4FB9EA'][lv]}"${lv ? ' stroke="#21150F" stroke-width="3" stroke-linejoin="round"' : ''}/>${lv ? `<circle cx="50" cy="50" r="36" fill="${['', '#D88F54', '#CFD5DA', '#FFC735', '#B4E5DA', '#9BE2FF'][lv]}"/><path d="M50 14a36 36 0 0136 36q-4-24-36-26T14 50a36 36 0 0136-36z" fill="#fff" fill-opacity=".5"/><path d="M50 86a36 36 0 0036-36q-6 22-36 24T14 50a36 36 0 0036 36z" fill="#21150f" fill-opacity=".16"/>` : ''}${lv ? '<circle cx="50" cy="50" r="34" fill="none" stroke="#21150f4d" stroke-width="2.500"/>' : ''}<g transform="translate(26 26) scale(2)" fill="none" stroke="#21150F" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity="${lv ? 1 : .4}">${ic}</g>${lv === 5 ? '<path d="M82 4l3.500 9.500L95 17l-9.500 3.500L82 30l-3.500-9.500L69 17l9.500-3.500zM17 70l2.500 6.500L26 79l-6.500 2.500L17 88l-2.500-6.500L8 79l6.500-2.500z" fill="#fff" stroke="#21150F" stroke-width="2.5" stroke-linejoin="round"/>' : ''}</svg>`;
function logrosHtml() {
  const a = logros(), got = a.reduce((x, l) => x + l.lv, 0), all = a.reduce((x, l) => x + l.goals.length, 0);
  return `<p class="empty">Llevas <b>${got} de ${all}</b> chapas.</p><div class="lgk">${[1, 2, 3, 4, 5].map(i => `<span>${chapa('', i)}${METAL[i]}</span>`).join('')}</div><div class="lgs">${a.map(l => `<div>${chapa(l.ic, l.lv)}<b>${l.name}</b>${l.lv ? `<em>${METAL[l.lv]}</em>` : ''}<small>${l.done ? `${es(l.n)} ${l.unit(l.n)}` : `${es(l.n)} de ${es(l.goal)} ${l.unit(l.goal)}`}</small>${l.done ? '' : `<span class="pg"><i style="width:${Math.min(100, l.n / l.goal * 100)}%"></i></span>`}</div>`).join('')}</div>`;
}
/* los que ha desbloqueado el último apunte */
const lvls = () => logros().map(l => l.lv), fresh = was => logros().filter((l, i) => l.lv > was[i]);

/* ---------- dinero ---------- */
/* p: precio de una, en céntimos. pg: lo que pagaste de verdad si no es p × cantidad (0 si te invitaron, el total si pagaste la ronda) */
function money(c) {
  const B = c.B.filter(b => b.p || b.pg), P = B.filter(b => b.p), q = P.reduce((a, b) => a + b.q, 0), s = {}; if (!B.length) return null;
  P.forEach(b => { if (b.s) { const x = s[b.s] ??= [0, 0]; x[0] += b.p * b.q; x[1] += b.q; } });
  return { q, sp: B.reduce((a, b) => a + spent(b), 0), avg: q ? P.reduce((a, b) => a + b.p * b.q, 0) / q : 0, inv: P.reduce((a, b) => a + (b.pg === 0 ? b.p * b.q : 0), 0), gave: B.reduce((a, b) => a + (b.pg > 0 ? Math.max(0, b.pg - b.p * b.q) : 0), 0), s: Object.entries(s).map(([n, [t, k]]) => [n, t / k]).sort((a, b) => b[1] - a[1]) };
}
function moneyHtml(c) {
  const m = money(c); if (!m) return sec('Dinero', '<p>Pon el precio al apuntar una cerveza y aquí verás lo que llevas gastado y qué bar te sale más caro.</p>');
  const f = [[eur(m.sp), 'gastado'], [eur(m.avg), 'de media por cerveza']]; if (m.inv) f.push([eur(m.inv), 'te han invitado']); if (m.gave) f.push([eur(m.gave), 'has invitado tú']);
  return sec('Dinero', `<div class="big">${f.map(x => fact(...x)).join('')}</div><p>Con precio en ${es(m.q)} de tus ${cer(c.n)}.</p>`) + (m.s.length > 1 ? sec('A cuánto sale en cada bar', bars(m.s.slice(0, 6).map(([n, v]) => [n, v, eur(v)]))) : '');
}
