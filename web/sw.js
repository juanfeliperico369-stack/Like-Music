// Abre sin conexión: primero la red (para tener lo último) y, si falla, la copia guardada.
const CACHE = 'like-music-__VERSION__';
const BASE = ['./', 'manifest.webmanifest', __MANIFIESTOS__, 'icono/icono-192.png', 'icono/icono-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('like-music-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; const llega = u.searchParams.has('texto') || u.searchParams.has('enlace') || u.searchParams.has('titulo');
  if (llega) { e.respondWith(fetch('./').catch(() => caches.match('./'))); return; } if (u.search) return;
  if (/\/idiomas\/\w\w-[\d.]+\.json$/.test(u.pathname)) { e.respondWith(caches.match(e.request).then((y) => y || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put(e.request, c))); } return r; }))); return; } // el nombre trae la versión: nunca cambia por dentro
  if (!BASE.some((b) => new URL(b, self.registration.scope).pathname === u.pathname)) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
