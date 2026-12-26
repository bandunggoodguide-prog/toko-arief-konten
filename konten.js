/* Bikin konten: info singkat -> script pendek, sekitar setengah menit + daftar footage -> rekam suara -> edit video */
{
'use strict';
const vm = window.__vm, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mnt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const kata = t => String(t).split(/\s+/).filter(Boolean).length;
const KATA_PER_DETIK = 2.5; /* 75 kata = 30 detik */

const SUDUT = {
  auto: ['Pilihkan', 'pilih sendiri. Dalam hati, bayangkan info ini dibawa lima cara: bedah harga, tips, curhat, bikin ketawa, pro kontra. Nilai masing-masing dari empat hal: bikin berhenti scroll, ditonton sampai habis, memancing komentar, dan pengen dikirim ke teman sesama warung. Tulis HANYA yang nilainya paling tinggi, dan jangan sebut penilaiannya'],
  harga: ['Bedah harga', 'bedah harga: hitung modal, harga jual, dan untung tipisnya dengan angka yang gampang dibayangin'],
  tips: ['Tips jualan', 'tips praktis yang bisa langsung dicoba besok pagi di warung, maksimal dua tips'],
  curhat: ['Curhat warung', 'curhat yang jujur tentang capeknya jaga warung, bikin penonton merasa akhirnya ada yang ngerti'],
  lucu: ['Bikin ketawa', 'kejadian lucu di warung yang bikin penonton nandain temannya: ada percakapan, ada kelakuan pembeli yang semua orang warung kenal, dan ujungnya gak ketebak'],
  debat: ['Pro kontra', 'dua pilihan yang sama-sama masuk akal dan sering diperdebatkan sesama pemilik warung'],
};

/* contoh awal, supaya halaman tidak kosong, sekaligus contoh rasa untuk AI */
const SAMPEL = {
  id: 'contoh2', at: 0, info: 'Harga tepung naik jadi 20.000 per bungkus', sudut: 'harga', cur: 0, audio: null, versi: [{
    judul: 'Tepung 20 ribu, warung yang diomelin', hookLayar: 'Tepung 20 ribu, warung yang diomelin', emosi: 'Kesal karena disalahkan, lalu lega karena ada jalan keluar',
    baris: [
      { teks: '"Bu, tepung kok dua puluh ribu? Kemarin masih murah!"' },
      { teks: 'Lah, dikira aku yang naikin.' },
      { teks: 'Pas belanja, aku juga kaget liat notanya.' },
      { teks: 'Misal modalnya dua puluh, dijual dua satu. Untungnya? Seribu perak.' },
      { teks: 'Makanya sekarang kubungkusin setengah kilo. Yang beli gak kaget, aku gak nombok.' },
      { teks: 'Masih ada yang ngomel? Kutunjukin notanya. Kamu tim naikin harga, atau tahan dulu?' },
    ],
    caption: 'Tepung naik, yang kena omel warung duluan.\n\nKamu tim naikin harga atau tahan dulu?',
    hashtag: ['#warungkelontong', '#pedagangwarung', '#hargatepung'],
    footage: [
      { jenis: 'rekam', shot: 'Tangan nempel harga baru di tepung', detik: 5, baris: [1], tips: 'Dekat banget sampai angkanya kebaca' },
      { jenis: 'rekam', shot: 'Muka kamu kaget lihat nota', detik: 6, baris: [2, 3], tips: 'Notanya ikut kelihatan' },
      { jenis: 'rekam', shot: 'Kalkulator di meja kasir', detik: 5, baris: [4], tips: 'Ketik 21.000 dikurangi 20.000' },
      { jenis: 'rekam', shot: 'Nimbang tepung setengah kilo', detik: 6, baris: [5], tips: 'Sampai plastiknya diikat' },
      { jenis: 'rekam', shot: 'Kamu di balik meja warung', detik: 6, baris: [6], tips: 'Lihat ke kamera, senyum di akhir' },
    ],
    cek: ['Ganti modal dan harga jual di baris 4 dengan angka warungmu'],
  }],
};
const contoh = n => n.id.startsWith('contoh');

/* ---------- simpanan di perangkat ini ---------- */
const mem = new Map(); let dbP = null;
const buka = () => dbP || (dbP = new Promise(res => { try { const q = indexedDB.open(window.BRAND.id + '_konten', 1); q.onupgradeneeded = () => q.result.createObjectStore('s', { keyPath: 'id' }); q.onsuccess = () => res(q.result); q.onerror = q.onblocked = () => res(null); } catch (e) { res(null); } }));
let simpanGagal = false;
async function simpan(n) { mem.set(n.id, n); const d = await buka(); if (!d) { simpanGagal = true; return; } await new Promise(r => { try { const t = d.transaction('s', 'readwrite'); t.objectStore('s').put(n); t.oncomplete = r; t.onerror = t.onabort = () => { simpanGagal = true; r(); }; } catch (e) { simpanGagal = true; r(); } }); }
async function muat() { const d = await buka(); if (!d) { simpanGagal = true; return; } await new Promise(r => { const q = d.transaction('s').objectStore('s').getAll(); q.onsuccess = () => { q.result.forEach(n => mem.set(n.id, n)); r(); }; q.onerror = r; }); }
async function buang(id) { mem.delete(id); const d = await buka(); if (d) d.transaction('s', 'readwrite').objectStore('s').delete(id); }
const semua = () => [...mem.values()].sort((a, b) => b.at - a.at);

/* ---------- mesin penulis: Claude kalau dibuka di Claude, Gemini kalau di browser biasa ---------- */
let sample = null;
const siapAI = (async () => { if (!window.claude) return; try { sample = await window.claude.use('sample'); } catch (e) {} })();
let kunciDitolak = false;
const kunciUI = (minta = false) => { $('kunciJudul').textContent = kunciDitolak ? 'Kode Gemini-nya ditolak Google' : 'Penulis scriptnya belum tersambung'; $('kunciRow').hidden = !!window.claude || (!!vm.gKey() && !kunciDitolak) || (!minta && $('kunciRow').hidden); if (minta) $('kunciRow').scrollIntoView({ behavior: 'smooth', block: 'center' }); };

function perintah(info, sudut, lama, ubah) {
  const hookLama = [...lama, ...semua().filter(n => !contoh(n)).slice(0, 8).map(n => n.versi[n.cur])].map(v => v.baris[0].teks);
  return `Kamu penulis script video pendek berbahasa Indonesia untuk Facebook Pro (Reels) dan YouTube Shorts. Tulisanmu pendek, ngena, dan nyambung.

PENONTON: orang yang ngewarung, dari warung kecil di depan rumah sampai yang sudah grosir. Mereka jaga warung dari pagi, untungnya tipis, ekonomi lagi berat, dan banyak orang lain ikut buka usaha. Mereka mau merasa ada yang ngerti, lalu dapat sesuatu yang bisa dipakai besok.

INFO DARI PENGGUNA (ini inti videonya):
"""${info}"""
SUDUT: ${SUDUT[sudut][1]}.
${ubah ? `PERMINTAAN PERUBAHAN: """${ubah}"""\nVersi sekarang:\n${lama[lama.length - 1].baris.map((b, i) => `${i + 1}. ${b.teks}`).join('\n')}\n` : ''}
PANJANGNYA
- 6 baris, total 50-70 kata, sekitar setengah menit. Jangan lebih.
- Satu baris satu atau dua kalimat pendek, maksimal 14 kata. Kalau bisa lima kata, jangan sepuluh.

HARUS NYAMBUNG (paling penting)
- Satu kejadian, satu masalah, dari awal sampai akhir. Tidak pindah topik. Kalau infonya berupa daftar atau kumpulan, ambil SATU yang paling seru, sisanya buang.
- Tiap baris adalah akibat, jawaban, atau bantahan dari baris tepat di atasnya. Sebelum menjawab, baca dari baris 1 sampai 6: kalau ada yang bikin orang bertanya "lho, kok tiba-tiba ke situ?", tulis ulang.
- Kejadiannya konkret: siapa bilang apa, tangan ngapain, muka siapa berubah. Bukan pendapat umum seperti "cari receh memang susah".
- Yang ditanya di awal harus kejawab. Barang, orang, dan angkanya sama terus.

SUSUNAN
1. Hook, maksimal 10 kata: omongan pembeli atau kejadian yang bikin kesal, kaget, ketawa, atau terharu. Tanpa salam dan perkenalan.
2. Reaksi spontan orang warungnya, sangat pendek.
3. Kenapa bisa begitu, atau kejadiannya makin parah.
4. Pukulannya: satu fakta, hitungan, atau kenyataan yang bikin penonton bilang "iya bener banget".
5. Jalan keluar yang dipakai di warung, atau ujung kejadiannya.
6. Balik ke hook, lalu SATU pertanyaan "pilih ini atau itu" yang lahir dari kejadiannya dan gampang dijawab satu kata.

CARA NGOMONG
Orang warung ngobrol sama sesama orang warung. Bukan pembawa berita, motivator, atau iklan.
- Boleh nanya lalu dijawab sendiri: "Untungnya? Seribu perak."
- Pakai: udah, gak, aja, banget, kita, sih. Konsisten pakai "aku". Angka ditulis seperti diucapkan (dua puluh ribu).
- Kata "jadi" maksimal satu kali, jangan di awal kalimat. Penyambung (nah, lah, padahal, makanya) masing-masing maksimal satu kali.
- Jangan pakai: "Faktanya", "Kuncinya", "Bayangkan", "Tahukah kamu", "Halo guys", tanda pisah panjang. Jangan minta like, follow, atau beli.

DUA CONTOH (tiru pendeknya, nyambungnya, dan pukulannya. Jangan salin isinya):
${SAMPEL.versi[0].baris.map(b => b.teks).join('\n')}

Beli telur satu butir. Bayarnya seratus ribu.
Jam enam pagi, lho.
Laci baru dibuka, isinya masih recehan.
Kutolak, dia pergi. Kulayani, kembalianku ludes sama satu telur.
Akhirnya telurnya kukasih dulu, bayarnya siang aja.
Siangnya dia balik. Uangnya seratus ribu lagi. Kamu layani, atau suruh tukar dulu?

KEJUJURAN
JANGAN menyebut berita, media, sumber, data, atau kejadian di kota lain. Kalau pengguna tidak menulis harga atau jumlahnya, lebih baik tanpa angka. Kalau hitungannya memang inti videonya, WAJIB ada kata "misal" di kalimat itu, hitungannya harus benar, dan angkanya masuk ke "cek". Jangan mengarang janji penghasilan. Jangan merendahkan pembeli, jangan bawa politik, jangan pakai musibah sebagai hook.
${hookLama.length ? `\nHOOK YANG SUDAH PERNAH DIPAKAI, jangan diulang atau dibuat mirip:\n${hookLama.map(h => '- ' + h).join('\n')}\n` : ''}
GAMBAR: 4-5 video pendek pakai HP, semua baris kebagian. SEMUA diambil di dalam warung sendiri, dengan barang dan orang yang memang ada di situ. Yang pertama paling bikin berhenti scroll: ada gerakan, tangan, atau muka orang. Hanya kalau script menyebut barang yang tidak ada di warung, satu gambar boleh "foto" dengan "cari" 1-3 kata benda.

Balas HANYA satu objek JSON, tanpa penjelasan:
{"alur":"rencanakan dulu dalam satu kalimat: siapa, masalahnya apa, ujungnya gimana","judul":"maksimal 6 kata","hookLayar":"tulisan di awal video, maksimal 6 kata","baris":[{"teks":"..."}],"caption":"2 kalimat pendek, yang kedua pertanyaan","hashtag":["3 buah"],"footage":[{"jenis":"rekam","shot":"isi gambarnya, maksimal 6 kata","detik":5,"baris":[1],"tips":"maksimal 8 kata"}],"cek":["maksimal 2, hanya angka atau kejadian yang harus diganti pengguna, kosong kalau tidak ada"]}`;
}
/* jaga-jaga kalau AI tetap mengawali kalimat dengan "Jadi" */
const tanpaJadi = t => t.replace(/(^|[.!?]\s+)Jadi(?:\s+(?:gini|begini)[.,:]?|,)?\s+(\S)/g, (m, a, b) => a + b.toUpperCase());
function baca(txt) {
  const a = txt.indexOf('{'), b = txt.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('format'); const j = JSON.parse(txt.slice(a, b + 1));
  const str = (x, n = 600) => typeof x === 'string' ? x.replace(/\s*\[\d+(,\s*\d+)*\]/g, '').trim().slice(0, n) : '';
  const baris = (Array.isArray(j.baris) ? j.baris : []).map(x => ({ teks: tanpaJadi(str(x && x.teks != null ? x.teks : x)) })).filter(x => x.teks); if (baris.length < 3) throw new Error('format');
  const L = x => Array.isArray(x) ? x : [];
  return {
    judul: str(j.judul, 90) || str(j.hookLayar, 90) || 'Script baru', hookLayar: str(j.hookLayar, 70), baris, caption: str(j.caption, 1500),
    hashtag: L(j.hashtag).map(x => str(x, 40)).filter(Boolean).slice(0, 6), cek: L(j.cek).map(x => str(x, 200)).filter(Boolean).slice(0, 4),
    footage: L(j.footage).slice(0, 8).map(f => ({ jenis: f.jenis === 'foto' ? 'foto' : 'rekam', cari: str(f.cari, 60) || str(f.shot, 60), shot: str(f.shot, 160), detik: Math.min(30, Math.max(2, Math.round(+f.detik) || 5)), tips: str(f.tips, 200), baris: L(f.baris).map(Number).filter(n => n >= 1 && n <= baris.length) })).filter(f => f.shot),
  };
}
const https = u => /^https?:\/\//.test(u || '');
async function tulis(p, sinyal) {
  await siapAI;
  if (window.claude) { if (!sample) throw { code: 'not_granted' }; return baca((await sample(p, { cache: false, signal: sinyal })).text); }
  return baca((await gemini(TULIS, p, null, sinyal, baca, 6000)).teks);
}
/* urutan dari hasil uji: yang pertama paling ngena dan tetap cepat, sisanya cadangan. Kalau 6 detik belum selesai, model berikutnya ikut menulis dan yang duluan selesai dipakai */
const TULIS = ['gemini-3-flash-preview', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash', 'gemini-flash-lite-latest'];
async function sekali(m, body, sinyal, cek) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', signal: sinyal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': vm.gKey() }, body });
  /* hanya penolakan kode yang menghentikan semuanya. 400 atau 403 karena hal lain: coba model berikutnya, kodenya tidak pernah dihapus */
  if (!r.ok) throw { code: r.status === 401 || ([400, 403].includes(r.status) && /API[ _]?key|credential/i.test(await r.text().catch(() => ''))) ? 'kunci' : r.status };
  const c = (await r.json()).candidates?.[0] || {}, teks = (c.content?.parts || []).filter(x => !x.thought).map(x => x.text || '').join('');
  try { if (!teks) throw 0; if (cek) cek(teks); } catch (e) { throw { code: 'format' }; }
  return { teks, c };
}
/* Server Gemini sering penuh. Kalau satu model gagal atau lebih lama dari `sabar`, model berikutnya ikut dicoba. Jawaban pertama yang benar dipakai. */
function gemini(model, p, tools, sinyal, cek, sabar = 20000) {
  const body = JSON.stringify({ contents: [{ parts: [{ text: p }] }], ...(tools ? { tools } : {}), generationConfig: { temperature: 1, responseMimeType: 'application/json', thinkingConfig: { thinkingLevel: 'minimal' } } });
  return new Promise((ok, gagal) => {
    const ctl = new AbortController(); let i = 0, aktif = 0, jam = 0, akhir = 0, beres = false;
    const selesai = (f, x) => { if (beres) return; beres = true; clearTimeout(jam); clearTimeout(batas); sinyal.removeEventListener('abort', batal); f(x); ctl.abort(); };
    const batal = () => selesai(gagal, new DOMException('batal', 'AbortError')), batas = setTimeout(() => selesai(gagal, { code: akhir || 503 }), 90000);
    const lanjut = () => {
      clearTimeout(jam); if (beres) return; if (i >= model.length) { if (!aktif) selesai(gagal, { code: akhir }); return; }
      aktif++; jam = setTimeout(lanjut, sabar);
      sekali(model[i++], body, ctl.signal, cek).then(x => selesai(ok, x), e => { aktif--; akhir = e.code || 'jaringan'; if (akhir === 'kunci') selesai(gagal, { code: akhir }); else lanjut(); });
    };
    if (sinyal.aborted) return batal(); sinyal.addEventListener('abort', batal); lanjut();
  });
}
/* ---------- halaman bikin konten ---------- */
let N = null, jalan = null;
const V = () => N.versi[N.cur];
let tStatus = 0;
const kStatus = (t, err) => { clearTimeout(tStatus); $('kStatus').textContent = t; $('kStatus').className = err ? 'err' : ''; if (t && !jalan) tStatus = setTimeout(() => { $('kStatus').textContent = ''; }, err ? 9000 : 4000); };
$('kunci').onchange = () => { const v = $('kunci').value.trim(); if (v) { vm.store.set(vm.KEY.g, v); $('gkey').value = v; $('kunci').value = ''; kunciDitolak = false; kunciUI(); kStatus('Tersambung. Klik Buat script.'); } };
document.addEventListener('kunci', () => { kunciDitolak = false; kunciUI(); });

async function buat(mode, ubah, ide) {
  if (jalan) return;
  const info = (ide ? ide.info : mode === 'baru' ? $('info').value : N.info).trim(); if (kata(info) < 2) { $('info').focus(); return kStatus('Tulis dulu infonya, satu kalimat juga cukup.', true); }
  if (!window.claude && !vm.gKey()) return kunciUI(true);
  const target = mode === 'baru' ? null : N, sd = target ? target.sudut : ide ? ide.sudut : 'auto'; const ctl = jalan = new AbortController(); const t0 = Date.now();
  const teks = () => kStatus(`Lagi nulis scriptnya... ${Math.round((Date.now() - t0) / 1000)} detik`); teks(); const iv = setInterval(teks, 1000); sibuk(true);
  try {
    const v = await tulis(perintah(info, sd, target ? target.versi : [], ubah), ctl.signal);
    if (target) { target.versi.push(v); target.cur = target.versi.length - 1; target.at = Date.now(); target.audio = target.pot = null; await simpan(target); if (N === target) tampil(target); }
    else { if (!ide) $('info').value = ''; const n = { id: 'n' + Date.now(), at: Date.now(), info, sudut: sd, cur: 0, audio: null, versi: [v] }; await simpan(n); tampil(n); document.dispatchEvent(new CustomEvent('naskah', { detail: n.id })); }
    jalan = null; kStatus(simpanGagal ? 'Script jadi, tapi browser ini tidak mengizinkan penyimpanan. Salin dulu sebelum ditutup.' : 'Scriptnya siap, udah tersimpan.'); window.scrollTo(0, 0);
  } catch (e) {
    const c = e && (e.code || e.message); jalan = null;
    if (ctl.signal.aborted) kStatus('Dibatalkan.');
    else if (c === 'kunci') { kunciDitolak = true; kunciUI(true); kStatus('Kode Gemini-nya ditolak Google. Kabari BGG, ya.', true); }
    else if (c === 503) kStatus('Server Gemini lagi penuh. Tunggu sebentar, lalu klik lagi.', true);
    else if (c === 429 || c === 'rate_limited') kStatus('Jatah gratis Gemini lagi habis. Coba lagi sebentar lagi, atau besok.', true);
    else if (c === 'not_granted') kStatus('Izin menulis dengan Claude belum diberikan. Muat ulang halaman, lalu izinkan.', true);
    else kStatus('Scriptnya belum berhasil dibuat. Klik sekali lagi, ya.', true);
  } finally { clearInterval(iv); jalan = null; sibuk(false); }
}
function sibuk(on) { $('btnBatal').hidden = !on; document.querySelectorAll('.ai, #btnBuat').forEach(b => b.disabled = on); }
$('btnBuat').onclick = () => buat('baru'); $('btnBatal').onclick = () => jalan && jalan.abort();

const TAG = (i, n) => i === 0 ? 'Hook' : i === n - 1 ? 'Penutup' : '';
function lama() { const w = V().baris.reduce((a, b) => a + kata(b.teks), 0), d = Math.round(w / KATA_PER_DETIK); return `${w} kata, sekitar ${mnt(d)}` + (d > 45 ? '. Kepanjangan, coba potong sedikit.' : ''); }
function tampil(n) {
  N = n; const v = V(), nb = v.baris.length; $('hasil').hidden = false; $('vBuat').hidden = true;
  $('hasil').innerHTML = `
  <button class="link kembali" data-a="baru">‹ Bikin yang lain</button>
  <article class="card naskah">
    ${contoh(n) ? '<p class="muted">Contoh hasil</p>' : ''}
    <h2>${esc(v.judul)}</h2>
    <div class="ver" ${n.versi.length < 2 ? 'hidden' : ''}><button data-a="mundur" aria-label="Versi sebelumnya" ${n.cur ? '' : 'disabled'}>‹</button><span>Versi ${n.cur + 1} dari ${n.versi.length}</span><button data-a="maju" aria-label="Versi berikutnya" ${n.cur < n.versi.length - 1 ? '' : 'disabled'}>›</button></div>
    <label class="lb" for="hl">Tulisan di awal video</label><input type="text" id="hl" value="${esc(v.hookLayar)}">
    <ol class="baris">${v.baris.map((b, i) => `<li>${TAG(i, nb) ? `<b>${TAG(i, nb)}</b>` : ''}<textarea data-i="${i}" rows="2" aria-label="Baris ${i + 1}">${esc(b.teks)}</textarea></li>`).join('')}</ol>
    <p class="muted" id="lama">${lama()}</p>
    ${v.cek.length ? `<div class="cek"><b>Cek dulu sebelum direkam</b><ul>${v.cek.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
    ${n.audio ? '<p class="ok">Suaranya sudah direkam.</p><button class="primary big" data-a="edit">Lanjut edit video</button><button class="link" data-a="rekam">Rekam ulang</button>' : '<button class="primary big" data-a="rekam">Rekam suara</button><button class="link" data-a="edit">Lewati, langsung edit video</button>'}
    <div class="ulang"><input type="text" id="ubah" placeholder="Mau diubah apa? Misal: lebih lucu, hooknya lebih galak" aria-label="Mau diubah apa"><button class="ai" data-a="versi">Buat versi lain</button></div>
  </article>
  <article class="card"><h2>Yang perlu direkam</h2>
    <ul class="shots">${v.footage.map((f, i) => f.jenis === 'foto' ? '' : `<li><label><input type="checkbox" data-s="${i}" ${f.ok ? 'checked' : ''}><span><b>${esc(f.shot)}</b><small>${esc(f.tips)}</small></span><em>${f.detik} dtk</em></label></li>`).join('')}</ul>
    <p class="muted">Rekam tegak, jangan digoyang, lebihkan 2 detik tiap video. Semuanya cukup di warung.</p>
    ${v.footage.some(f => f.jenis === 'foto') ? `<b class="lb">Gak usah direkam, pakai foto dari internet</b><ul class="src">${v.footage.filter(f => f.jenis === 'foto').map(f => `<li>${esc(f.shot)}</li>`).join('')}</ul>` : ''}</article>
  <details class="card"><summary>Caption dan salin script</summary><textarea id="cap" rows="7" aria-label="Caption">${esc(v.caption + (v.hashtag.length ? '\n\n' + v.hashtag.join(' ') : ''))}</textarea><div class="row"><button data-a="salincap">Salin caption</button><button data-a="salin">Salin script</button></div></details>`;
  document.querySelectorAll('.naskah textarea').forEach(tinggi); daftar();
}
/* satu layar satu urusan: pilih ide, atau kerjakan satu script */
function form() { N = null; $('hasil').hidden = true; $('vBuat').hidden = false; daftar(); }
const tinggi = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
let tSimpan = 0; const nanti = () => { const n = N; clearTimeout(tSimpan); tSimpan = setTimeout(() => simpan(n).then(daftar), 400); };
$('hasil').addEventListener('input', e => {
  const t = e.target, v = V(); if (t.dataset.i != null) { v.baris[+t.dataset.i].teks = t.value.replace(/\s+/g, ' ').trim(); tinggi(t); $('lama').textContent = lama(); } else if (t.id === 'hl') v.hookLayar = t.value.trim(); else if (t.id === 'cap') { v.caption = t.value; v.hashtag = []; } else if (t.dataset.s != null) v.footage[+t.dataset.s].ok = t.checked; else return; nanti();
});
async function salin(teks, b) { const a = b.textContent; try { await navigator.clipboard.writeText(teks); b.textContent = 'Tersalin'; } catch (e) { b.textContent = 'Belum bisa disalin'; } setTimeout(() => { b.textContent = a; }, 1600); }
$('hasil').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a, v = V();
  if (a === 'baru') { form(); document.dispatchEvent(new Event('ideberikut')); window.scrollTo(0, 0); }
  else if (a === 'mundur' || a === 'maju') { N.cur += a === 'maju' ? 1 : -1; N.audio = N.pot = null; simpan(N); tampil(N); }
  else if (a === 'rekam') bukaRekam(); else if (a === 'edit') { simpan(N).then(() => { dipilih = ''; location.hash = 'edit'; pilih(N.id); }); }
  else if (a === 'salin') salin(v.baris.map(x => x.teks).join('\n\n'), b); else if (a === 'salincap') salin($('cap').value, b);
  else if (a === 'versi') buat('versi', $('ubah').value.trim());
});
function daftar() {
  const L = semua(); $('simpanList').innerHTML = L.length ? L.map(n => `<div class="it ${n === N ? 'on' : ''}"><button data-id="${n.id}"><b>${esc(n.versi[n.cur].judul)}</b><small>${contoh(n) ? 'Contoh' : new Date(n.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}${n.audio ? ', suara ada' : ''}</small></button><button data-del="${n.id}" aria-label="Hapus ${esc(n.versi[n.cur].judul)}">×</button></div>`).join('') : '<p class="muted">Belum ada. Script yang kamu buat tersimpan di sini.</p>';
  const s = $('pickScript'), w = s.value; s.innerHTML = '<option value="">Tanpa script</option>' + L.map(n => `<option value="${n.id}">${esc(n.versi[n.cur].judul)}</option>`).join(''); s.value = mem.has(w) ? w : '';
}
let yakin = '';
$('simpanList').onclick = async e => {
  const d = e.target.closest('[data-del]'), b = e.target.closest('[data-id]');
  if (d) { const id = d.dataset.del; if (yakin !== id) { yakin = id; d.textContent = 'Hapus?'; setTimeout(() => { yakin = ''; if (d.isConnected) d.textContent = '×'; }, 2500); return; } yakin = ''; if (id === SAMPEL.id) vm.store.set('warung_tanpa_contoh', '1'); await buang(id); if (dipilih === id) pilih(''); if (N && N.id === id) form(); daftar(); }
  else if (b) { tampil(mem.get(b.dataset.id)); window.scrollTo(0, 0); }
};

/* ---------- rekam suara ---------- */
let rec = null, strm = null, hasilRek = null, tick = 0, urlRek = '';
let rekUntuk = null; /* script yang sedang dibacakan; null = tanpa script */
function bukaRekam(n = N) {
  rekUntuk = n; const v = n && n.versi[n.cur];
  $('rekam').hidden = false; document.body.style.overflow = 'hidden'; $('rTeks').innerHTML = v ? v.baris.map(b => `<p>${esc(b.teks)}</p>`).join('') : '<p>Ngomong bebas aja, gak pakai script.</p>'; $('rTeks').scrollTop = 0; hasilRek = null; rekUI(); $('rPesan').textContent = 'Salah ngomong? Diam sebentar, ulangi kalimatnya, lanjut. Yang salah dibuang otomatis.'; $('rWaktu').textContent = '0:00'; $('rMulai').focus();
}
function rekUI() { const on = !!rec; $('rMulai').textContent = on ? 'Selesai' : hasilRek ? 'Ulangi' : 'Mulai rekam'; $('rekam').classList.toggle('on', on); $('rPakai').hidden = on || !hasilRek; $('rDengar').hidden = on || !hasilRek; }
function matikan() { clearInterval(tick); if (strm) strm.getTracks().forEach(t => t.stop()); strm = null; }
function terima(blob) { hasilRek = blob; if (urlRek) URL.revokeObjectURL(urlRek); $('rDengar').src = urlRek = URL.createObjectURL(blob); rekUI(); }
$('rMulai').onclick = async () => {
  if (rec) { rec.stop(); return; } $('rDengar').pause(); $('rMulai').disabled = true;
  try {
    strm = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
    if ($('rekam').hidden) return matikan();
    const mt = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)); const r = rec = new MediaRecorder(strm, { ...(mt ? { mimeType: mt } : {}), audioBitsPerSecond: 128000 }); const ch = []; const t0 = Date.now();
    r.ondataavailable = e => { if (e.data.size) ch.push(e.data); };
    r.onstop = () => { matikan(); rec = null; if (r.batal) return; $('rPesan').textContent = 'Dengar dulu. Kalau sudah pas, pakai.'; terima(new Blob(ch, { type: r.mimeType })); };
    r.start(500); $('rPesan').textContent = 'Lagi merekam. Kalau salah, ulangi kalimatnya aja.'; $('rTeks').scrollTop = 0; tick = setInterval(() => { $('rWaktu').textContent = mnt((Date.now() - t0) / 1000); }, 250); rekUI();
  } catch (e) { matikan(); rec = null; rekUI(); $('rPesan').textContent = e && e.name === 'NotFoundError' ? 'Mikrofonnya tidak ketemu. Pakai tombol di bawah.' : 'Mikrofon belum diizinkan. Izinkan di browser, atau pakai tombol di bawah.'; }
  finally { $('rMulai').disabled = false; }
};
for (const id of ['rFile', 'rHp']) $(id).onchange = () => { const f = $(id).files[0]; if (f) { if (rec) { rec.batal = true; rec.stop(); } $('rPesan').textContent = f.name; terima(f); } $(id).value = ''; };
function tutupRekam() { if (rec) { rec.batal = true; rec.stop(); } matikan(); $('rDengar').pause(); $('rekam').hidden = true; document.body.style.overflow = ''; }
$('rTutup').onclick = tutupRekam;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('rekam').hidden) tutupRekam(); });
$('rPakai').onclick = async () => { const a = hasilRek; tutupRekam(); await pasangSuara(rekUntuk, a); };
/* suara baru: disimpan bersama scriptnya, dan langsung masuk kalau halaman edit sedang terbuka */
async function pasangSuara(n, a) {
  if (n) { n.audio = a; n.pot = null; n.at = Date.now(); await simpan(n); document.dispatchEvent(new CustomEvent('naskah', { detail: n.id })); if (n === N || !N) tampil(n); else daftar(); kStatus(''); }
  if (location.hash === '#edit') { const id = n ? n.id : ''; if (dipilih !== id) pilih(id); else if (n) muatSuara(n); if (!n) await vm.loadVo([a.name ? a : new File([a], 'Rekaman', { type: a.type })]); }
  else dipilih = null;
}
const muatSuara = n => vm.loadVo([new File([n.audio], 'Rekaman ' + n.versi[n.cur].judul, { type: n.audio.type })], n.pot);
$('btnRekamSini').onclick = () => bukaRekam(mem.get($('pickScript').value) || null);
$('fVoHp').onchange = () => { const f = $('fVoHp').files[0]; $('fVoHp').value = ''; if (f) pasangSuara(mem.get($('pickScript').value) || null, f); };
function pilihScript(judul) {
  return new Promise(ok => {
    const L = semua(), d = $('dlgScript'); $('dlgJudul').textContent = judul; $('dlgIsi').innerHTML = L.map(n => `<button data-id="${n.id}">${esc(n.versi[n.cur].judul)}</button>`).join('') + '<button data-id="">Tanpa script</button>';
    let hasil = null; $('dlgIsi').onclick = e => { const b = e.target.closest('button'); if (b) { hasil = b.dataset.id; d.close(); } };
    d.onclose = () => { if (hasil !== null) { location.hash = 'edit'; pilih(hasil); } ok(hasil); }; d.showModal();
  });
}
async function suaraMasuk(f) { const id = await pilihScript('Suara ini untuk script yang mana?'); if (id !== null) { await new Promise(r => setTimeout(r)); await pasangSuara(mem.get(id) || null, f); } }

/* ---------- sambungan ke edit video ---------- */
let dipilih = '', isiTerakhir = '["",null]';
function pilih(id) {
  $('pickScript').value = id; if (dipilih === id) return; dipilih = id; const n = mem.get(id), v = n && n.versi[n.cur], isi = JSON.stringify([id, v]);
  if (isi !== isiTerakhir) { isiTerakhir = isi; vm.hapusVo(); vm.pakaiNaskah(v ? JSON.parse(JSON.stringify(v)) : null); slots(); isiFoto(); } /* script yang sama: video yang sudah masuk jangan hilang */
  if (n && n.audio) muatSuara(n); else vm.hapusVo();
}
/* hasil potongan disimpan bersama rekamannya, supaya tidak perlu dicek ulang */
document.addEventListener('potongan', () => { const n = mem.get(dipilih); if (n && n.audio && vm.S.pot && vm.S.vo && vm.S.vo.size === n.audio.size) { n.pot = vm.S.pot.map(x => ({ ...x })); simpan(n); } });
$('pickScript').onchange = () => pilih($('pickScript').value);
const foto = new Map(); /* hasil pencarian per slot: { hasil, info, buka } */
const google = q => 'https://www.google.com/search?udm=2&tbs=il:cl&q=' + encodeURIComponent(q);
function slots() {
  const v = vm.S.naskah; $('clipLbl').textContent = v ? 'Video lainnya' : 'Video';
  $('slots').innerHTML = v ? v.footage.map((f, i) => {
    if (f.jenis === 'foto') {
      const p = vm.S.photos.find(p => p.slot === i), h = foto.get(i) || {};
      return `<div class="slot sf ${p ? 'isi' : ''}">${p ? `<img src="${p.thumbUrl}" alt="">` : '<i>▣</i>'}<span><b>Foto: ${esc(f.shot)}</b><small>${p ? 'Sumber: ' + esc(p.src || 'isi di bawah') : esc(h.info || 'Pakai foto dari internet')}</small></span>
      <div class="sa">${window.claude ? '' : `<button data-cari="${i}">${h.buka ? 'Tutup' : p ? 'Ganti foto' : 'Pilih foto'}</button>`}<a href="${esc(google(f.cari))}" target="_blank" rel="noopener">Cari di Google</a><label>Upload<input type="file" accept="image/*" data-foto="${i}" aria-label="Upload foto ${esc(f.shot)}"></label></div>
      ${h.buka && h.hasil ? `<div class="gl">${h.hasil.map((x, k) => `<button data-ambil="${i},${k}" title="${esc(x.src)}"><img src="${esc(x.kecil)}" alt="${esc(x.judul)}" loading="lazy"></button>`).join('')}</div>` : ''}</div>`;
    }
    const c = vm.S.clips.filter(c => c.slot === i); return `<label class="slot ${c.length ? 'isi' : ''}">${c.length ? `<img src="${c[0].thumbUrl}" alt="">` : '<i>+</i>'}<span><b>${esc(f.shot)}</b><small>${c.length ? c.length + ' video masuk' : `${f.detik} detik`}</small></span><input type="file" accept="video/*" multiple data-slot="${i}" aria-label="Video untuk: ${esc(f.shot)}"></label>`;
  }).join('') : '';
}
/* Foto diambil dari Wikimedia Commons, karena lisensinya jelas dan nama pembuatnya bisa ditulis otomatis. */
const polos = h => new DOMParser().parseFromString(h || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
async function cariFoto(q) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: 6, gsrlimit: 20, gsrsearch: q + ' filetype:bitmap', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName', iiurlwidth: 960 });
  const r = await fetch(u); if (!r.ok) throw new Error(r.status); const j = await r.json();
  return Object.values((j.query || {}).pages || {}).sort((a, b) => a.index - b.index).map(p => [p, (p.imageinfo || [])[0]]).filter(([, x]) => x && /jpeg|png/.test(x.mime) && x.width >= 600 && https(x.thumburl)).slice(0, 9).map(([p, x]) => {
    const m = x.extmetadata || {}, oleh = polos(m.Artist && m.Artist.value).slice(0, 40), lis = polos(m.LicenseShortName && m.LicenseShortName.value);
    return { judul: p.title.replace(/^File:|\.\w+$/g, ''), besar: x.thumburl, kecil: x.thumburl.replace('/960px-', '/250px-'), src: [oleh, 'Wikimedia Commons', lis].filter(Boolean).join(' / ') };
  });
}
async function pakaiFoto(i, x) { const N0 = vm.S.naskah; const r = await fetch(x.besar); if (!r.ok) throw new Error(r.status); const b = await r.blob(); if (vm.S.naskah === N0) await vm.tambahFoto(new File([b], x.judul, { type: b.type }), i, x.src); }
async function isiFoto() { /* langsung pilihkan foto pertama, pengguna tinggal ganti kalau kurang cocok */
  const v = vm.S.naskah; foto.clear(); if (!v || window.claude) return;
  await Promise.all(v.footage.map(async (f, i) => { if (f.jenis !== 'foto') return; const h = { info: 'Lagi nyari foto...' }; foto.set(i, h); slots(); try { h.hasil = await cariFoto(f.cari); if (vm.S.naskah !== v) return; h.info = h.hasil.length ? '' : 'Belum ketemu. Cari di Google, lalu upload.'; if (h.hasil[0] && !vm.S.photos.some(p => p.slot === i)) await pakaiFoto(i, h.hasil[0]); } catch (e) { h.info = 'Belum ketemu. Cari di Google, lalu upload.'; } if (vm.S.naskah === v) slots(); }));
}
$('slots').addEventListener('click', async e => {
  const c = e.target.closest('[data-cari]'), a = e.target.closest('[data-ambil]');
  if (c) { const h = foto.get(+c.dataset.cari); if (h) { h.buka = !h.buka; slots(); } }
  else if (a) { const [i, k] = a.dataset.ambil.split(',').map(Number), h = foto.get(i); h.buka = false; try { await pakaiFoto(i, h.hasil[k]); } catch (e) { h.info = 'Foto itu belum bisa diambil. Coba yang lain.'; } slots(); }
});
$('slots').addEventListener('change', e => { const t = e.target; if (!t.files || !t.files.length) return; if (t.dataset.slot != null) vm.tambahKlip([...t.files], +t.dataset.slot); else if (t.dataset.foto != null) vm.tambahFoto(t.files[0], +t.dataset.foto, ''); });
$('srcRows').addEventListener('change', () => slots());
document.addEventListener('klip', slots);

/* ---------- pindah halaman ---------- */
const HALAMAN = { konten: 'vKonten', edit: 'vEdit', misi: 'vKonten', peta: 'vPeta', tujuan: 'vTujuan', hadiah: 'vHadiah' };
function rute() {
  const h = location.hash.slice(1).split('-')[0], ini = HALAMAN[h] || 'vHome'; for (const v of ['vHome', ...Object.values(HALAMAN)]) $(v).hidden = v !== ini; $('bar0').hidden = ini === 'vHome';
  document.querySelector('meta[name=theme-color]').content = ini === 'vHome' ? '#3F2614' : '#FAF9F5';
  $('bar0').querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (h === 'misi' ? 'konten' : h))); if (h !== 'edit') vm.stopSemua(); if (!['konten', 'edit', 'misi'].includes(h) && !$('rekam').hidden) tutupRekam();
  document.dispatchEvent(new CustomEvent('rute', { detail: h })); window.scrollTo(0, 0); if (h === 'konten') document.querySelectorAll('.naskah textarea').forEach(tinggi);
}
addEventListener('hashchange', rute);
kunciUI(); rute();
const siap = muat().then(() => { if (!vm.store.get('warung_tanpa_contoh') && !mem.has(SAMPEL.id)) mem.set(SAMPEL.id, SAMPEL); daftar(); });
window.__kt = { siap, suaraMasuk, pilihScript, rekamTerakhir() { const n = N || semua().find(x => !contoh(x)) || semua()[0]; if (n) { tampil(n); bukaRekam(n); } else bukaRekam(null); }, bukaRekam, semua, contoh, form, get dipilih() { return dipilih; }, mem, tampil, pilih, buat, perintah, baca, get N() { return N; } };
}
