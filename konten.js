/* Bikin konten: info singkat -> script satu menit + daftar footage -> rekam suara -> edit video */
{
'use strict';
const vm = window.__vm, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mnt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const kata = t => String(t).split(/\s+/).filter(Boolean).length;
const KATA_PER_DETIK = 2.5; /* 150 kata = 1 menit, patokan script BGG */

const SUDUT = {
  auto: ['Pilihkan', 'pilih sendiri. Dalam hati, bayangkan info ini dibawa lima cara: bedah harga, tips, curhat, bikin ketawa, pro kontra. Nilai masing-masing dari empat hal: bikin berhenti scroll, ditonton sampai habis, memancing komentar, dan pengen dikirim ke teman sesama warung. Tulis HANYA yang nilainya paling tinggi, dan jangan sebut penilaiannya'],
  harga: ['Bedah harga', 'bedah harga: hitung modal, harga jual, dan untung tipisnya dengan angka yang gampang dibayangin'],
  tips: ['Tips jualan', 'tips praktis yang bisa langsung dicoba besok pagi di warung, maksimal dua tips'],
  curhat: ['Curhat warung', 'curhat yang jujur tentang capeknya jaga warung, bikin penonton merasa akhirnya ada yang ngerti'],
  lucu: ['Bikin ketawa', 'kejadian lucu di warung yang bikin penonton nandain temannya: ada percakapan, ada kelakuan pembeli yang semua orang warung kenal, dan ujungnya gak ketebak'],
  debat: ['Pro kontra', 'dua pilihan yang sama-sama masuk akal dan sering diperdebatkan sesama pemilik warung'],
};

/* contoh awal, supaya halaman tidak kosong. Beritanya asli dan sudah dicek 26 Desember 2026. */
const SAMPEL = {
  id: 'contoh2', at: 0, info: 'Harga tepung naik jadi 20.000 per bungkus', sudut: 'harga', cur: 0, audio: null, versi: [{
    judul: 'Tepung 20 ribu, warung yang diomelin', hookLayar: 'Tepung 20 ribu, warung yang diomelin', emosi: 'Kesal karena disalahkan, lalu lega karena ada jalan keluar',
    baris: [
      { teks: '"Bu, tepung kok dua puluh ribu? Kemarin masih murah!" Nah, omongan gini nih yang bikin kita ngelus dada.' },
      { teks: 'Dikiranya kita yang naikin. Padahal pas belanja, kita juga melongo liat notanya.' },
      { teks: 'Bukan di sini doang, lho. Di berita, pedagang di Makassar bilang terigu yang tadinya sembilan ribuan sekilo, sekarang dua puluh ribu.' },
      { teks: 'Tukang gorengan di Surabaya lebih nyesek. Modalnya naik, gorengannya tetep seribu lima ratus.' },
      { teks: 'Coba deh kita itung. Misal modal tepung dua puluh ribu, dijual dua puluh satu ribu. Untungnya seribu perak. Kepotong plastik, kepotong ongkos, sisa apa?' },
      { teks: 'Makanya, coba bungkusin setengah kiloan. Yang beli gak kaget, kita juga gak nombok.' },
      { teks: 'Terus kalau besok ada yang ngomel lagi, senyumin aja, tunjukin notanya. Di warungmu gimana, harganya ikut naik, atau ditahan dulu biar pelanggan gak pindah?' },
    ],
    caption: 'Tepung naik, yang kena omel warung duluan.\n\nPadahal modal belanjanya juga naik. Sebelum nahan harga, itung dulu untungnya sisa berapa.\n\nKamu tim ikut naik atau tahan dulu? Tulis di komentar.',
    hashtag: ['#warungkelontong', '#pedagangwarung', '#hargatepung'],
    footage: [
      { jenis: 'rekam', shot: 'Tepung di rak, tangan nempel harga baru', detik: 7, baris: [1], tips: 'Dekat banget sampai angkanya kebaca' },
      { jenis: 'rekam', shot: 'Nota belanja dipegang di atas meja', detik: 5, baris: [2], tips: 'Dari atas, jari nunjuk ke harga tepung' },
      { jenis: 'rekam', shot: 'Tumpukan stok tepung di warung', detik: 8, baris: [3], tips: 'Geser HP pelan dari kiri ke kanan' },
      { jenis: 'foto', shot: 'Gorengan', cari: 'gorengan', detik: 6, baris: [4], tips: '' },
      { jenis: 'rekam', shot: 'Kalkulator di meja kasir', detik: 10, baris: [5], tips: 'Ketik 21.000 dikurangi 20.000' },
      { jenis: 'rekam', shot: 'Nimbang tepung setengah kilo', detik: 6, baris: [6], tips: 'Dari sendokan pertama sampai plastiknya diikat' },
      { jenis: 'rekam', shot: 'Kamu di balik meja warung', detik: 10, baris: [7], tips: 'Lihat ke kamera, senyum di akhir' },
    ],
    sumber: [
      { judul: 'CNN Indonesia, 16 Desember 2026: harga tepung di Makassar', url: 'https://www.cnnindonesia.com/ekonomi/20261216115905-92-1439489/tepung-tapioka-tembus-rp21-ribu-per-kg-di-makassar-terigu-rp16-ribu' },
      { judul: 'Suara Jatim, 16 Desember 2026: penjual gorengan Surabaya', url: 'https://jatim.suara.com/read/2026/12/16/205507/harga-tepung-terigu-naik-penjual-gorengan-surabaya-tahan-harga-rp1500-meski-untung-tergerus' },
    ],
    cek: ['Ganti modal dan harga jual di baris 5 dengan angka warungmu'],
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
let sample = null, bisaCari = false;
const siapAI = (async () => { if (!window.claude) return; try { sample = await window.claude.use('sample'); if (sample) bisaCari = !!(await sample.limits()).webSearch; } catch (e) {} })();
let kunciDitolak = false;
const kunciUI = (minta = false) => { $('kunciJudul').textContent = kunciDitolak ? 'Kode Gemini-nya ditolak Google' : 'Penulis scriptnya belum tersambung'; $('kunciRow').hidden = !!window.claude || (!!vm.gKey() && !kunciDitolak) || (!minta && $('kunciRow').hidden); if (minta) $('kunciRow').scrollIntoView({ behavior: 'smooth', block: 'center' }); };

function perintah(info, sudut, lama, ubah) {
  const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const hookLama = [...lama, ...semua().filter(n => !contoh(n)).slice(0, 8).map(n => n.versi[n.cur])].map(v => v.baris[0].teks);
  return `Kamu penulis script video pendek berbahasa Indonesia untuk Facebook Pro (Reels) dan YouTube Shorts. Hari ini ${tgl}.

PENONTON: orang yang ngewarung, dari warung kecil di depan rumah sampai yang sudah grosir. Mereka jaga warung dari pagi, untungnya tipis, ekonomi lagi berat, dan banyak orang lain ikut buka usaha. Mereka mau merasa ada yang ngerti, lalu dapat sesuatu yang bisa dipakai besok.

INFO DARI PENGGUNA (ini inti videonya):
"""${info}"""
SUDUT: ${SUDUT[sudut][1]}.
${ubah ? `PERMINTAAN PERUBAHAN: """${ubah}"""\nVersi sekarang:\n${lama[lama.length - 1].baris.map((b, i) => `${i + 1}. ${b.teks}`).join('\n')}\n` : ''}
SUPAYA DITONTON SAMPAI HABIS (yang dihitung Facebook dan YouTube)
- Dua detik pertama menentukan. Hook langsung masuk ke tengah kejadian: omongan orang, angka, atau sesuatu yang salah. Jangan salam, jangan perkenalan, jangan "di video ini".
- Baris 2 menahan jawabannya. Penonton harus penasaran satu hal yang baru dijawab di baris 6.
- Baris 4 atau 5 ada belokan: hitungan yang mengagetkan, pembeli yang ternyata benar, atau kejadian yang gak ketebak.
- Tiap baris membawa hal baru. Kalau satu kalimat dibuang dan videonya tetap ngerti, buang.
- Baris terakhir nyambung lagi ke kalimat pertama, supaya enak ditonton ulang.
- Penonton harus bilang "ini gue banget" dan pengen ngirim ke teman yang juga punya warung. Pertanyaan di akhir harus gampang dijawab dengan satu kata.

LANGKAH
1. Cari di web berita Indonesia 30 hari terakhir yang nyambung dengan info itu (harga, pasokan, daya beli, aturan, kejadian di pasar). Pilih 1-2 yang paling dekat dengan hidup pemilik warung. Kalau infonya soal kelakuan pembeli, curhat, atau tips dan beritanya terasa dipaksakan, tulis tanpa berita.
2. Tulis script satu menit.

CARA NGOMONG (paling penting)
Yang bicara adalah orang warung, lagi ngobrol sama sesama orang warung di depan etalase. Bukan pembawa berita, bukan motivator, bukan iklan.
- Satu kejadian yang jalan terus dari awal sampai akhir. Tiap baris nyambung karena menjawab, membantah, atau nerusin baris sebelumnya. Kalau dua baris bisa ditukar tempatnya, berarti belum ngalir.
- Pakai obrolan nyata: omongan pembeli ("Bu, kok naik lagi?"), nota, timbangan, utang di buku, stok, sales, uang kembalian.
- Kalimat pendek, boleh gak lengkap. Boleh nanya terus dijawab sendiri: "Untungnya? Seribu perak."
- Penyambung gonta-ganti: nah, lah, eh, terus, padahal, makanya, coba, ya gimana. Satu penyambung maksimal dua kali.
- Kata "jadi" MAKSIMAL SATU KALI di seluruh script, dan jangan pernah mengawali kalimat dengan "Jadi". Untuk harga pakai "sekarang", "tembus", atau "nyampe".
- Berita dibawa kayak ngobrol: "Di berita, pedagang di Makassar bilang...". Bukan bahasa koran.
- Pakai: udah, gak, aja, banget, kita, nih, sih, lho. Angka ditulis seperti diucapkan (dua puluh ribu). Bela orang warung tanpa merendahkan pembeli.
- Jangan pakai: "Faktanya", "Plot twist", "Kuncinya", "Bayangkan", "Tahukah kamu", "Halo guys", "solusinya adalah", "di tengah kondisi", tanda pisah panjang.

SUSUNAN (7 baris, total 130-150 kata)
Baris 1, HOOK: maksimal 14 kata. Langsung masuk ke omongan atau kejadian yang bikin kesal, kaget, takut rugi, terharu, atau bangga.
Baris 2: reaksi spontan orang warungnya.
Baris 3-4: berita terkini, sebut tempat dan angkanya. Kalau tanpa berita, kejadiannya makin seru di sini.
Baris 5-6: hitungan sederhana atau cara yang bisa dicoba besok.
Baris 7: balik ke kejadian di hook, lalu tutup dengan SATU pertanyaan pilihan yang gampang dijawab di komentar. Jangan minta like, follow, atau beli.

CONTOH RASA (tiru cara ngomongnya, jangan salin isinya):
${SAMPEL.versi[0].baris.map(b => b.teks).join('\n')}

KEJUJURAN
Info pengguna adalah pengalaman di warungnya, jangan dibilang berlaku di seluruh Indonesia. Angka lain hanya dari berita yang kamu temukan. Kalau pengguna tidak menulis harga, modal, atau jumlahnya, JANGAN menulisnya seolah kejadian asli: pakai "misal modalnya ..." di kalimat itu juga, lalu masukkan angkanya ke "cek" supaya diganti. Kejadian warung yang tidak ditulis pengguna harus yang umum terjadi, dan masuk ke "cek" supaya pengguna menggantinya kalau tidak benar. Jangan mengarang testimoni, kutipan, atau janji penghasilan. Jangan memihak partai atau tokoh politik, dan jangan pakai musibah sebagai hook. Kalau tidak menemukan berita yang cocok, tulis scriptnya tanpa berita dan isi "berita" dengan string kosong.
${hookLama.length ? `\nHOOK YANG SUDAH PERNAH DIPAKAI, jangan diulang atau dibuat mirip:\n${hookLama.map(h => '- ' + h).join('\n')}\n` : ''}
GAMBAR: 5-7 buah, tiap baris script harus kebagian.
- Gambar pertama harus yang paling bikin berhenti scroll: ada gerakan, tangan, atau muka orang.
- "rekam": video pendek pakai HP. SEMUA harus bisa diambil di dalam warung sendiri, dengan barang dan orang yang memang ada di situ (rak, stok, meja kasir, nota, kalkulator, timbangan, buku utang, etalase, tangan, pemilik warung). Jangan pernah menyuruh pergi ke pasar, pabrik, toko lain, atau tukang jualan lain.
- "foto": hanya untuk hal yang disebut di script tapi tidak ada di warung (misalnya gorengan, pasar, pabrik). Maksimal 2. Isi "cari" dengan 1-3 kata benda untuk mencari fotonya. Jangan orang tertentu.
"detik" kira-kira sepanjang barisnya dibaca.

Balas HANYA satu objek JSON, tanpa penjelasan dan tanpa penanda sitasi:
{"judul":"maksimal 7 kata","hookLayar":"tulisan besar di awal video, maksimal 7 kata","emosi":"emosi yang dimainkan, satu kalimat pendek","baris":[{"teks":"..."}],"berita":"berita yang dipakai, satu kalimat, dengan media dan tanggalnya","caption":"3 paragraf pendek, diakhiri pertanyaan","hashtag":["#..."],"footage":[{"jenis":"rekam atau foto","cari":"kata pencarian, hanya untuk foto","shot":"isi gambarnya, maksimal 7 kata","detik":6,"baris":[1],"tips":"cara ngambil gambarnya, satu kalimat"}],"cek":["maksimal 3, hanya angka, berita, atau kejadian di script yang harus dipastikan benar oleh pengguna"]}`;
}
/* jaga-jaga kalau AI tetap mengawali kalimat dengan "Jadi" */
const tanpaJadi = t => t.replace(/(^|[.!?]\s+)Jadi(?:\s+(?:gini|begini)[.,:]?|,)?\s+(\S)/g, (m, a, b) => a + b.toUpperCase());
function baca(txt) {
  const a = txt.indexOf('{'), b = txt.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('format'); const j = JSON.parse(txt.slice(a, b + 1));
  const str = (x, n = 600) => typeof x === 'string' ? x.replace(/\s*\[\d+(,\s*\d+)*\]/g, '').trim().slice(0, n) : '';
  const baris = (Array.isArray(j.baris) ? j.baris : []).map(x => ({ teks: tanpaJadi(str(x && x.teks != null ? x.teks : x)) })).filter(x => x.teks); if (baris.length < 3) throw new Error('format');
  const L = x => Array.isArray(x) ? x : [];
  return {
    judul: str(j.judul, 90) || str(j.hookLayar, 90) || 'Script baru', hookLayar: str(j.hookLayar, 70), emosi: str(j.emosi, 160), berita: str(j.berita, 400), baris, caption: str(j.caption, 1500),
    hashtag: L(j.hashtag).map(x => str(x, 40)).filter(Boolean).slice(0, 6), cek: L(j.cek).map(x => str(x, 200)).filter(Boolean).slice(0, 4),
    footage: L(j.footage).slice(0, 8).map(f => ({ jenis: f.jenis === 'foto' ? 'foto' : 'rekam', cari: str(f.cari, 60) || str(f.shot, 60), shot: str(f.shot, 160), detik: Math.min(30, Math.max(2, Math.round(+f.detik) || 5)), tips: str(f.tips, 200), baris: L(f.baris).map(Number).filter(n => n >= 1 && n <= baris.length) })).filter(f => f.shot),
  };
}
const https = u => /^https?:\/\//.test(u || '');
async function tulis(p, sinyal, info) {
  await siapAI;
  if (window.claude) {
    if (!sample) throw { code: 'not_granted' };
    const r = await sample(p, { cache: false, signal: sinyal, ...(bisaCari ? { webSearch: true } : {}) });
    const v = baca(r.text); v.sumber = (r.sources || []).filter(s => https(s.url)).map(s => ({ judul: s.title || s.url, url: s.url })); return v;
  }
  /* Pencarian Google di Gemini hanya untuk akun Google AI berbayar. Kode gratis membaca halaman pencarian media lewat url_context. */
  if (googleCari) {
    try {
      const { teks, c } = await gemini(TULIS.slice(0, 2), p, [{ google_search: {} }], sinyal, baca, 40000), g = c.groundingMetadata || {}, v = baca(teks);
      v.sumber = (g.groundingChunks || []).map(x => x.web).filter(w => w && https(w.uri)).map(w => ({ judul: w.title || w.uri, url: w.uri })); v.saran = g.searchEntryPoint?.renderedContent || ''; return v;
    } catch (e) { if (sinyal.aborted || e.code === 'kunci') throw e; if (e.code === 429) googleCari = false; }
  }
  const berita = await cariBerita(info, sinyal);
  const { teks, c } = await gemini(TULIS, p + (berita.length ? `

BERITA YANG SUDAH DICARIKAN (ganti langkah 1, jangan pakai berita lain). Buka alamatnya untuk mengambil angka dan tempatnya:
${berita.map((x, i) => `${i + 1}. ${x.judul} (${x.media}, ${x.tanggal}). ${x.ringkas} ${x.url}`).join('\n')}
Pakai 1-2 yang nyambung. Kalau barangnya beda dengan info pengguna (misalnya tapioka, bukan terigu), sebut apa adanya. Kalau tidak ada yang nyambung, tulis tanpa berita.` : `

Tidak ada berita yang ditemukan. Lewati langkah 1, jangan menyebut berita atau angka dari luar info pengguna, dan isi "berita" dengan string kosong. Baris 3-4 diisi kejadian sehari-hari di warung.`), berita.length ? [{ url_context: {} }] : null, sinyal, baca);
  const v = baca(teks), buka = (c.urlContextMetadata?.urlMetadata || []).filter(u => /SUCCESS/.test(u.urlRetrievalStatus)).map(u => u.retrievedUrl);
  const kena = berita.filter(x => buka.includes(x.url)); v.sumber = v.berita ? (kena.length ? kena : berita).map(x => ({ judul: `${x.media}, ${x.tanggal}: ${x.judul}`, url: x.url })) : []; return v;
}
const TULIS = ['gemini-flash-latest', 'gemini-3-flash-preview', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'], RINGAN = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.1-flash-lite'];
let googleCari = true;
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
  const body = JSON.stringify({ contents: [{ parts: [{ text: p }] }], ...(tools ? { tools } : {}), generationConfig: { temperature: 1, thinkingConfig: { thinkingLevel: 'low' } } });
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
const larik = t => { const a = t.indexOf('['), b = t.lastIndexOf(']'); const j = a < 0 || b < a ? [] : JSON.parse(t.slice(a, b + 1)); return Array.isArray(j) ? j : []; };
async function cariBerita(info, sinyal) {
  try {
    const k = larik((await gemini(RINGAN, `Pemilik warung menulis info ini: """${info}"""\nBuat 2 kata kunci untuk mencari beritanya di situs berita Indonesia. Yang pertama paling tepat, yang kedua lebih umum. Masing-masing PERSIS 2 kata umum (misalnya nama barang tanpa jenisnya), tanpa angka dan tanpa kata "naik" atau "turun". Balas HANYA array JSON, contoh ["harga telur","harga sembako"].`, null, sinyal, larik, 5000)).teks).map(String).slice(0, 2);
    if (!k.length) return [];
    const alamat = k.map(q => encodeURIComponent(q).replace(/%20/g, '+')).flatMap(q => [`https://www.detik.com/search/searchall?query=${q}&sortby=time`, `https://www.antaranews.com/search?q=${q}`]);
    const hari = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const tanya = async al => larik((await gemini(RINGAN, `Hari ini ${hari}. Buka halaman hasil pencarian berita ini:\n${al.join('\n')}\nPilih maksimal 3 berita dari 30 hari terakhir yang paling nyambung dengan info pemilik warung ini: """${info}""". Tidak harus persis, yang sekategori (barang, harga, warung, daya beli) boleh. Jangan berita luar negeri, resep, atau gosip. Hanya yang benar-benar tertulis di halaman itu. Balas HANYA array JSON, kosong kalau tidak ada: [{"judul":"","media":"","tanggal":"tanggal lengkap","url":"alamat lengkap artikelnya","ringkas":"isi cuplikannya"}]`, [{ url_context: {} }], sinyal, larik)).teks);
    let L = await tanya(alamat.slice(0, 2)); if (!L.length && alamat.length > 2) L = await tanya(alamat.slice(2));
    return L.filter(x => { try { const u = new URL(x.url); return u.protocol === 'https:' && /(^|\.)(detik\.com|antaranews\.com)$/.test(u.hostname) && !/\/search/.test(u.pathname); } catch (e) { return false; } }).slice(0, 3)
      .map(x => ({ url: x.url, judul: String(x.judul || '').slice(0, 160), media: String(x.media || '').slice(0, 40), tanggal: String(x.tanggal || '').slice(0, 40), ringkas: String(x.ringkas || '').slice(0, 300) }));
  } catch (e) { if (sinyal.aborted || e.code === 'kunci') throw e; return []; } /* gagal cari berita: script tetap ditulis */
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
  const teks = () => kStatus(`Lagi cari berita terbaru dan nulis scriptnya... ${Math.round((Date.now() - t0) / 1000)} detik`); teks(); const iv = setInterval(teks, 1000); sibuk(true);
  try {
    const v = await tulis(perintah(info, sd, target ? target.versi : [], ubah), ctl.signal, info);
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
function lama() { const w = V().baris.reduce((a, b) => a + kata(b.teks), 0), d = Math.round(w / KATA_PER_DETIK); return `${w} kata, sekitar ${mnt(d)}` + (d > 68 ? '. Kepanjangan, coba potong sedikit.' : ''); }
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
  <details class="card"><summary>Berita yang dipakai</summary>
    ${v.berita ? `<p>${esc(v.berita)}</p>` : ''}${v.sumber && v.sumber.length ? `<ul class="src">${v.sumber.slice(0, 6).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.judul)}</a></li>`).join('')}</ul>` : v.berita ? '<p class="err">Tidak ada sumber berita yang tercatat. Cek dulu angka di script sebelum diupload.</p>' : '<p class="muted">Script ini gak pakai berita.</p>'}
    <div id="saran"></div></details>
  <details class="card"><summary>Caption dan salin script</summary><textarea id="cap" rows="7" aria-label="Caption">${esc(v.caption + (v.hashtag.length ? '\n\n' + v.hashtag.join(' ') : ''))}</textarea><div class="row"><button data-a="salincap">Salin caption</button><button data-a="salin">Salin script</button></div></details>`;
  if (v.saran) { const f = document.createElement('iframe'); f.sandbox = 'allow-popups allow-popups-to-escape-sandbox'; f.title = 'Saran pencarian Google'; f.srcdoc = v.saran; $('saran').append(f); }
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
window.__kt = { siap, suaraMasuk, pilihScript, rekamTerakhir() { const n = N || semua().find(x => !contoh(x)) || semua()[0]; if (n) { tampil(n); bukaRekam(n); } else bukaRekam(null); }, bukaRekam, semua, contoh, form, get dipilih() { return dipilih; }, cariBerita, mem, tampil, pilih, buat, perintah, baca, get N() { return N; } };
}
