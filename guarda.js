/* Guarda el libro en el telefono: despues de abrirlo una vez, vuelve a abrir aunque no haya internet.
   Con internet siempre busca primero la version nueva. El numero cambia con cada libro, y asi el telefono se entera. */
const V = 'd6adc150', CAJA = 'libro-' + V, LIBRO = 'DecompressionStream' in self ? 'libro.z' : 'libro.bin';
const nombre = u => { const q = new URL(u, self.location.href); return q.origin + q.pathname; };
const guarda = (c, u, cache) => fetch(u, { cache }).then(r => { if (!r.ok) throw new Error(u); return c.put(nombre(u), r); });
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => Promise.all([guarda(c, './', 'no-cache'), guarda(c, 'icono.png', 'default'), guarda(c, LIBRO + '?' + V, 'default')])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(q => q.startsWith('libro-') && q !== CAJA).map(q => caches.delete(q)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CAJA), k = nombre(e.request.url), hay = await c.match(k);
    const red = (e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r.ok) c.put(k, r.clone()); return r; }); if (!hay) return red;
    return Promise.race([red.catch(() => null), new Promise(r => setTimeout(r, 5000))]).then(r => (r && r.ok ? r : hay));
  })());
});
