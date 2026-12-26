/* Pasang di layar HP, buka dari ikon, dan terima file dari perekam suara HP */
{
'use strict';
const $ = id => document.getElementById(id), vm = window.__vm, kt = window.__kt, q = new URLSearchParams(location.search);
const diApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
const dalamChat = /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)/.test(navigator.userAgent);
if (!window.claude) {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  let tawar = null; const kartu = $('pasang');
  const cara = () => dalamChat ? `Buka dulu halaman ini di ${ios ? 'Safari' : 'Chrome'}: ketuk titik tiga, lalu "Buka di browser".` : ios ? 'Ketuk tombol Bagikan di bawah layar Safari, lalu pilih "Tambah ke Layar Utama".' : android ? 'Ketuk titik tiga di pojok kanan atas Chrome, lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".' : 'Klik ikon pasang di ujung kanan kolom alamat Chrome.';
  /* sekali terpasang, tombolnya tidak muncul lagi. Kalau ikonnya dihapus, Chrome menawarkan pasang lagi dan tombolnya kembali. */
  const PASANG = 'warung_terpasang', terpasang = () => { vm.store.set(PASANG, '1'); kartu.hidden = true; };
  if (diApp || q.has('app')) terpasang(); else kartu.hidden = !!vm.store.get(PASANG);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); if (diApp) return; tawar = e; vm.store.set(PASANG, ''); kartu.hidden = false; $('pasangCara').hidden = true; });
  addEventListener('appinstalled', () => { terpasang(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); });
  $('btnPasang').onclick = async () => { if (tawar) { const t = tawar; tawar = null; await t.prompt(); return; } $('pasangCara').textContent = cara(); $('pasangCara').hidden = false; };
  if (diApp && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
/* suara, video, atau foto yang dibagikan dari aplikasi lain di HP */
async function ambilKiriman() {
  const c = await caches.open('warung-kiriman'), K = await c.keys(), F = [];
  for (const k of K) { const r = await c.match(k), b = await r.blob(); F.push({ jenis: r.headers.get('x-jenis'), file: new File([b], decodeURIComponent(r.headers.get('x-nama') || 'kiriman'), { type: r.headers.get('content-type') }) }); await c.delete(k); }
  const suara = F.filter(x => x.jenis === 'suara').pop(), video = F.filter(x => x.jenis === 'video').map(x => x.file), foto = F.filter(x => x.jenis === 'foto').map(x => x.file);
  if (suara) await kt.suaraMasuk(suara.file); else if (F.length) await kt.pilihScript('Ini untuk script yang mana?');
  if (video.length) await vm.tambahKlip(video); if (foto.length) await vm.tambahFotoProduk(foto);
}
const buka = q.get('buka'); if (q.has('app') || buka) { q.delete('app'); q.delete('buka'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); }
kt.siap.then(async () => { if (buka === 'kiriman' && 'caches' in window) await ambilKiriman(); else if (buka === 'rekam') { location.hash = 'konten'; kt.rekamTerakhir(); } });
}
