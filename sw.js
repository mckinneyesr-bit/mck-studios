/* Keeps the app on the device. Each file is stored under its own fingerprint, so an update only downloads what changed. */
const FILES = {"app.webmanifest": "0327385e1ad7", "icon-180.png": "adaa5156ec92", "icon-192.png": "4ddabbe55e98", "icon-512.png": "ed98f27c20c6", "index.html": "bc11d3a58649", "mp3.js": "15d285e2587b", "reader.js": "c85eaa9adddb", "sounds.js": "0fd54532e8b2", "vocal-hq.js": "3a7d79d84f48", "vocal-model.js": "ef5181abbadd", "words-base-1.js": "cf2d3957b6fe", "words-base-2.js": "a42e1ea106c4", "words-base-3.js": "4d6a0daf6b23", "words-base-4.js": "4446ea224900", "words-small-1.js": "370b5c760726", "words-small-2.js": "78cef9a9aee5"}, CORE = ['index.html', 'app.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'mp3.js', 'sounds.js'], LATER = ['vocal-hq.js', 'reader.js', 'vocal-model.js'];
const key = f => new URL(`${f}?${FILES[f]}`, registration.scope).href;
const keep = async f => { const c = await caches.open('mck'); if (await c.match(key(f))) return; const r = await fetch(key(f), { cache: 'no-cache' }); if (!r.ok) throw new Error(f); await c.put(key(f), r); };
addEventListener('install', e => e.waitUntil(Promise.all(CORE.map(keep)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open('mck'), live = new Set(Object.keys(FILES).map(key)); for (const r of await c.keys()) if (!live.has(r.url)) await c.delete(r);
  await clients.claim(); LATER.reduce((p, f) => p.then(() => keep(f)), Promise.resolve()).catch(() => { });
})()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL(registration.scope); if (e.request.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const f = u.pathname.slice(base.pathname.length) || 'index.html'; if (!FILES[f]) return;
  e.respondWith((async () => { const c = await caches.open('mck'), hit = await c.match(key(f)); if (hit) return hit; const r = await fetch(key(f)); if (r.ok) e.waitUntil(c.put(key(f), r.clone()).catch(() => { })); return r; })());
});
