// Guarda la app en el móvil para que abra sin conexión. Primero red (así llegan las mejoras), si falla, lo guardado.
const C = 'birrometro-7', F = ['./', 'index.html', 'styles.css', 'app.js', 'logros.js', 'juegos.js', 'sonido.js', 'sala.js', 'ronda.js', 'fotos.js', 'qr-leer.js', 'qr-crear.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('birrometro-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.pathname.endsWith('wrapped.json')) return;
  const save = x => { if (x.ok || x.type === 'opaque') { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, y))); } return x; };
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(r).then(m => m || fetch(r).then(save)));
  else if (u.origin === location.origin) e.respondWith(Promise.race([fetch(r).then(save), new Promise((_, n) => setTimeout(n, 3000))]).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r))));
});
