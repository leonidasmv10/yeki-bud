/* Guarda el libro en el telefono: despues de abrirlo una vez, vuelve a abrir aunque no haya internet.
   Con internet siempre busca primero la version nueva. */
const CAJA = 'libro-1', PIEZAS = ['./', 'icono.png', 'DecompressionStream' in self ? 'libro.z' : 'libro.bin'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(PIEZAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CAJA), hay = await c.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }); if (!hay) return red;
    return Promise.race([red.catch(() => null), new Promise(r => setTimeout(r, 5000))]).then(r => (r && r.ok ? r : hay));
  })());
});
