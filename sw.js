/* Supaya bisa dipasang sebagai aplikasi: menerima file dari aplikasi lain dan tetap terbuka saat sinyal jelek. */
const SIMPAN = 'warung-2', KIRIMAN = 'warung-kiriman';
const INTI = ['./', 'index.html', 'konten.js', 'konten.css', 'potong.js', 'misi-data.js', 'misi.js', 'home.jpg', 'foto/ikon/pesawat.webp', 'foto/ikon/kereta.webp', 'foto/ikon/ikan.webp', 'foto/hotelhi.jpg', 'foto/hi.jpg', 'manifest.webmanifest', 'sfx/sfx.json', 'ikon/192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SIMPAN).then(c => c.addAll(INTI))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('warung-') && k !== SIMPAN && k !== KIRIMAN).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), sini = u.origin === location.origin;
  if (sini && e.request.method === 'POST' && u.pathname.endsWith('/kiriman')) { e.respondWith(terima(e.request)); return; }
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return;
  if (sini) e.respondWith(/\/sfx\/.*mp3$|\/foto\//.test(u.pathname) ? duluSimpanan(e.request) : duluInternet(e.request));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(duluSimpanan(e.request));
});
async function terima(req) {
  try {
    const d = await req.formData(), c = await caches.open(KIRIMAN); let i = 0;
    for (const jenis of ['suara', 'video', 'foto']) for (const f of d.getAll(jenis)) if (f && f.size) await c.put(`kiriman/${Date.now()}-${i++}`, new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream', 'x-jenis': jenis, 'x-nama': encodeURIComponent(f.name || jenis) } }));
  } catch (e) {}
  return Response.redirect('./?app=1&buka=kiriman#edit', 303);
}
/* halaman disimpan tanpa bagian ?k=..., supaya kode tidak ikut tersimpan */
const kunci = req => req.mode === 'navigate' ? './' : req;
async function duluInternet(req) { const c = await caches.open(SIMPAN); try { const r = await fetch(req); if (r.ok) c.put(kunci(req), r.clone()); return r; } catch (e) { const r = await c.match(kunci(req)); if (r) return r; throw e; } }
async function duluSimpanan(req) { const c = await caches.open(SIMPAN), ada = await c.match(req); if (ada) return ada; const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }
