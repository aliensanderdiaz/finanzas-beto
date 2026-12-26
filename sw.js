const CACHE = 'mi-bolsillo-v3'; // Cambiamos a v2 para forzar el cambio esta vez
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // Borra cualquier caché vieja (como mi-bolsillo-v1)
  e.waitUntil(
    caches.keys().then(keys => 
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') {
    e.respondWith(
      // Primero intenta descargar lo nuevo de internet y actualiza la caché
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return res;
        })
        // Si está sin internet (offline), usa lo que tiene guardado
        .catch(() => caches.match(e.request))
    );
  }
});
