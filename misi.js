/* Game 90 misi: satu video selesai = satu misi = satu bonus liburan. Topiknya bebas. */
{
'use strict';
const $ = id => document.getElementById(id), vm = window.__vm, kt = window.__kt, { TUJUAN, SEMUA, KABAR, IDE, FOTO } = window.MISI, KEY = 'warung_game';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kecil = s => /^(Jakarta|Gardens|Batu|Masjid|Jabal|Ramen|Kuil|Umroh|Niat|Thawaf|Sa'i|Tahallul)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
/* ---------- simpanan ---------- */
const G = Object.assign({ beres: [], naskah: '', siap: null, klaim: {}, ide: null, pakai: null }, (() => { try { return JSON.parse(vm.store.get(KEY)) || {}; } catch (e) { return {}; } })());
const simpan = () => vm.store.set(KEY, JSON.stringify(G));
const jumlah = () => Math.min(G.beres.length, SEMUA.length), tamat = () => jumlah() >= SEMUA.length, kini = () => SEMUA[Math.min(jumlah(), SEMUA.length - 1)];
const hariIni = () => new Date().toDateString(), sudahHariIni = () => G.beres.length > 0 && new Date(G.beres[G.beres.length - 1].at).toDateString() === hariIni();
const naskah = () => kt.mem.get(G.naskah) || null, isiTujuan = i => Math.max(0, Math.min(TUJUAN[i].bonus.length, jumlah() - TUJUAN[i].awal));
/* ---------- potongan tampilan ---------- */
const gambar = (b, kelas = '') => b.foto ? `<span class="gb ${kelas}" style="background-image:url(foto/${b.foto}.jpg)"></span>` : `<span class="gb ik ${kelas}"><img src="foto/ikon/${b.ikon}.webp" alt=""></span>`;
const CEK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.5 4.500L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GEMBOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 018 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="5.5" y="11" width="13" height="9" rx="2.5" fill="currentColor"/></svg>';
/* ---------- halaman awal: satu ajakan saja, bikin konten ---------- */
const petik = t => esc(t.replace(/"/g, '\u201d').replace(/(^|\s)\u201d/g, '$1\u201c'));
function home() {
  const siap = G.siap, n = naskah(), x = ideKini(), judul = siap ? 'Videomu udah jadi' : n ? n.versi[n.cur].judul : x.judul;
  $('homeGame').innerHTML = `<a class="hk" href="${siap ? '#hadiah' : '#konten'}"><span class="hi2"><small>${siap ? 'Tinggal dibagikan' : n ? 'Lanjutin yang kemarin' : 'Konten hari ini'}</small><b>${esc(judul)}</b>${siap || n ? '' : `<em>${petik(x.hook)}</em>`}<span class="tb">${siap ? 'Bagikan' : n ? 'Lanjutkan' : 'Bikin kontennya'}</span></span></a>`;
}
$('homeGame').addEventListener('click', e => { if (!e.target.closest('.hk') || G.siap) return; const n = naskah(); if (n) kt.tampil(n); else kt.form(); });

/* ---------- ide hari ini: sudah dipilihkan, tinggal pakai ---------- */
const dipakai = () => new Set(G.beres.map(x => x.ide).filter(x => x != null));
const ideKini = () => { if (G.ide == null || !IDE[G.ide]) { const D = dipakai(); let i = G.beres.length; for (let k = 0; k < IDE.length && D.has(i % IDE.length); k++) i++; G.ide = i % IDE.length; } return IDE[G.ide]; };
function ideLain() { const D = dipakai(); let i = G.ide ?? 0; for (let k = 0; k < IDE.length; k++) { i = (i + 1) % IDE.length; if (!D.has(i)) break; } G.ide = i; simpan(); usul(); }
function usul() { const x = ideKini(); $('usul').innerHTML = `<small>Ide hari ini</small><h2>${esc(x.judul)}</h2><p>${petik(x.hook)}</p><button class="primary big ai" data-a="pakai">Buat script ini</button><button class="link ai" data-a="lain">Ganti ide</button>`; }
$('usul').addEventListener('click', async e => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'lain') ideLain();
  else if (a === 'pakai') { const x = ideKini(); pakai = G.ide; await kt.buat('baru', '', { info: `${x.judul}. ${x.arah} Pembuka yang kepikiran: ${x.hook}`, sudut: x.rasa }); pakai = null; }
});
let pakai = null; /* ide yang sedang ditulis; null = kejadian dari pengguna sendiri */
document.addEventListener('ideberikut', () => { const ganti = G.naskah && G.pakai === G.ide; G.naskah = ''; simpan(); if (ganti) ideLain(); else usul(); });
/* script baru atau suara baru: itulah yang lagi dikerjakan untuk misi ini */
document.addEventListener('naskah', e => { if (kt.contoh({ id: e.detail })) return; if (G.naskah !== e.detail) { const n = kt.mem.get(e.detail); if (n && n.versi.length === 1 && !n.audio) G.pakai = pakai; } G.naskah = e.detail; simpan(); });

/* ---------- peta: satu jalan bergambar dari warung sampai umroh, tanpa angka ---------- */
const HIAS = ['kota', 'pohon', 'ikan', 'mrt', 'minum', 'shinkansen'];
function peta() {
  const L = 360, R = 62, JARAK = 192, S = [{ x: 180, y: 78, r: 50, foto: 'home.jpg', nama: 'Warungmu' }, ...TUJUAN.map((t, i) => ({ x: i === 6 ? 180 : i % 2 ? 254 : 106, y: 78 + JARAK * (i + 1) + (i === 6 ? 22 : 0), r: i === 6 ? 84 : R, foto: `foto/${t.foto}.jpg`, nama: t.nama, i }))], H = S[7].y + 150;
  const ruas = S.slice(1).map((b, k) => { const a = S[k], m = (a.y + b.y) / 2; return `C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`; }), jalan = `M${S[0].x} ${S[0].y}` + ruas.join(''), no = tamat() ? 7 : kini().tujuan;
  const titik = (s, k) => {
    const sampai = k === 0 || isiTujuan(s.i) === TUJUAN[s.i].bonus.length, isi = `<circle cx="${s.x}" cy="${s.y}" r="${s.r + 5}" fill="#fff" class="${s.i === no ? 'tuju' : ''}"/><image href="${s.foto}" x="${s.x - s.r * (k === 4 ? 2 : k ? 1.5 : 1.82)}" y="${s.y - s.r}" width="${s.r * (k ? 3 : 3.6)}" height="${s.r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#pk${k})"/>${sampai && k ? `<g transform="translate(${s.x + s.r * .72} ${s.y - s.r * .72})"><circle r="15" fill="#4F7F4A" stroke="#fff" stroke-width="3"/><path d="M-6 0l4.500 4.500L7-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>` : ''}<g class="plg"><rect x="${s.x - s.nama.length * 5.6 - 14}" y="${s.y + s.r - 12}" width="${s.nama.length * 11.2 + 28}" height="32" rx="16"/><text x="${s.x}" y="${s.y + s.r + 10}">${s.nama}</text></g>`;
    return k ? `<a href="#tujuan-${k}" aria-label="Lihat liburan ${s.nama}">${isi}</a>` : `<g>${isi}</g>`;
  };
  $('vPeta').innerHTML = `<h1 class="vt">Jalan ke Umroh</h1><p class="ket">${tamat() ? 'Alhamdulillah, udah sampai.' : `Tiap video selesai, pesawatmu maju. Sekarang lagi ke ${TUJUAN[no].nama}.`}</p>
  <svg class="pta" viewBox="0 0 ${L} ${H}" role="group" aria-label="Peta perjalanan dari warung sampai Umroh"><defs>${S.map((s, k) => `<clipPath id="pk${k}"><circle cx="${s.x}" cy="${s.y}" r="${s.r}"/></clipPath>`).join('')}<linearGradient id="bumi" x2="0" y2="1"><stop stop-color="#E4EFD9"/><stop offset=".22" stop-color="#D3EBEE"/><stop offset=".55" stop-color="#DDEFE2"/><stop offset=".78" stop-color="#F6E3E4"/><stop offset="1" stop-color="#F5E6C8"/></linearGradient></defs>
    <rect width="${L}" height="${H}" fill="url(#bumi)"/>
    ${S.slice(1, 7).map((s, k) => `<ellipse cx="${L - s.x + (k % 2 ? -34 : 34)}" cy="${s.y + 6}" rx="112" ry="50" fill="#fff" opacity=".42"/><image href="foto/ikon/${HIAS[k]}.webp" x="${L - s.x - 24 + (k % 2 ? -14 : 14)}" y="${s.y - 26}" width="50" height="50"/>`).join('')}
    <path d="${jalan}" class="jln"/><path d="${jalan}" class="lewat" id="petaLewat"/><path d="${jalan}" class="putus"/>
    ${S.map(titik).join('')}<image id="petaPesawat" href="foto/ikon/pesawat.webp" width="58" height="58"/></svg>
  <details class="kredit"><summary>Sumber foto</summary><p>${FOTO.map(([f, o, l, u]) => `${f}: ${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(o)}</a>` : esc(o)}, ${l}`).join('<br>')}<br>Semua foto dari Wikimedia Commons, dikecilkan dan dipotong. Ikon: Microsoft Fluent Emoji (MIT).</p></details>`;
  /* pesawat: ruas ke-n dibagi rata menurut video yang sudah selesai untuk tujuan itu */
  const p = $('petaLewat'), ukur = d => { const q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', d); return q.getTotalLength(); }, upto = n => n ? ukur(`M${S[0].x} ${S[0].y}` + ruas.slice(0, n).join('')) : 0;
  const total = p.getTotalLength(), a = upto(Math.min(no, 7)), b = no < 7 ? upto(no + 1) : a, bagian = no < 7 ? isiTujuan(no) / TUJUAN[no].bonus.length : 1;
  /* di antara dua foto, supaya pesawat tidak menutupi gambarnya */
  const dari = a + (no < 7 ? S[no].r + 46 : 0), ke = b - (no < 7 ? S[no + 1].r + 24 : S[7].r + 24), d = no < 7 ? dari + Math.max(0, ke - dari) * bagian : ke, t = p.getPointAtLength(d);
  p.setAttribute('stroke-dasharray', `${d} ${total}`); $('petaPesawat').setAttribute('x', t.x - 29); $('petaPesawat').setAttribute('y', t.y - 29);
  if (no) requestAnimationFrame(() => { const k = $('petaPesawat').getBoundingClientRect(); window.scrollTo(0, Math.max(0, k.top + scrollY - innerHeight / 2)); });
}

/* ---------- jadwal liburan satu tujuan ---------- */
function tujuan(i) {
  const t = TUJUAN[i]; if (!t) return void (location.hash = 'peta'); let hari = ''; const no = kini().no;
  $('vTujuan').innerHTML = `<div class="kv" style="background-image:linear-gradient(#0002,#000a),url(foto/${t.foto}.jpg)"><h1>${t.nama}</h1><p>${t.lama}</p></div>` + t.bonus.map((b, k) => {
    const x = t.awal + k + 1, s = x <= jumlah() ? 'ya' : x === no && !tamat() ? 'kini' : 'nanti', h = b.hari !== hari ? `<h2 class="hr">${hari = b.hari}</h2>` : '';
    return h + `<a class="jd ${s}" href="${s === 'ya' ? `#hadiah-${x}` : '#konten'}">${gambar(b)}<span><small>${s === 'kini' ? 'Bonus berikutnya' : b.jenis}</small><b>${esc(b.nama)}</b><em>${esc(b.isi)}</em></span><i aria-label="${s === 'ya' ? 'Sudah didapat' : 'Belum'}">${s === 'ya' ? CEK : GEMBOK}</i></a>`;
  }).join('') + `<p class="kabar">Selama kamu di ${t.nama}, warung tetap buka dan ramai.</p>`;
}

/* ---------- video jadi -> puas? -> bonus -> klaim -> bagikan ---------- */
document.addEventListener('videojadi', () => {
  const S = vm.S, id = kt.dipilih, n = kt.mem.get(id), kunci = n ? `${n.id}.${n.cur}` : `v${S.vo ? S.vo.name + S.vo.size : Date.now()}`;
  G.siap = { kunci, judul: $('title').value.trim() || (n ? n.versi[n.cur].judul : 'Video baru'), naskah: n ? n.id : '' }; simpan(); $('puas').hidden = false;
});
$('btnPuas').onclick = () => { $('outVid').pause(); location.hash = 'hadiah'; };
$('btnBelum').onclick = () => { $('outVid').pause(); $('revCard').hidden = false; $('revCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('fixNote').focus({ preventScroll: true }); };

const DOA = { Jakarta: 'Semoga Allah kasih waktunya, serumah ikut semua.', Lombok: 'Semoga Allah mudahkan, kakimu beneran nginjek pasirnya.', Gorontalo: 'Semoga Allah sampaikan kamu ke sana, sehat dan bahagia.', Singapore: 'Semoga paspormu kepakai, rezekinya halal dan berkah.', Malaysia: 'Semoga Allah lapangkan rezekinya, berangkat bareng keluarga.', Jepang: 'Semoga Allah kasih jalan dari arah yang gak disangka.', Umroh: 'Semoga Allah panggil kamu ke Baitullah, bareng orang tersayang.' };
let ini = 0, baru = false;
function hadiah(no) {
  baru = false;
  if (!no && G.siap) { /* video yang sama tidak dihitung dua kali */
    const ada = G.beres.findIndex(x => x.kunci === G.siap.kunci);
    if (ada >= 0) no = ada + 1; else { G.beres.push({ kunci: G.siap.kunci, judul: G.siap.judul, naskah: G.siap.naskah, at: Date.now(), ide: G.pakai }); no = G.beres.length; baru = no <= SEMUA.length; G.naskah = ''; G.ide = G.pakai = null; kt.form(); }
    G.siap = null; simpan();
  } else if (!no) no = ini || jumlah();
  if (!no) return void location.replace('#'); if (no > G.beres.length) return void location.replace('#');
  ini = no; gambarHadiah(); if (baru) confetti();
}
function gambarHadiah() {
  const no = ini, x = G.beres[no - 1], b = SEMUA[no - 1], adaVideo = !!vm.S.blob && !!$('outVid').src, n = kt.mem.get(x.naskah), cap = n && n.versi[n.cur].caption;
  const bagi = adaVideo ? `<div class="card"><h2>Bagikan videomu</h2><div class="sos"><button data-s="fb"><img src="foto/ikon/facebook.svg" alt="">FB Pro</button><button data-s="ig"><img src="foto/ikon/instagram.svg" alt="">Instagram</button><button data-s="yt"><img src="foto/ikon/youtube.svg" alt="">YouTube</button></div><div class="row dua"><button data-a="simpan">Simpan ke HP</button>${cap ? '<button data-a="caption">Salin caption</button>' : ''}</div><p class="ket" id="hInfo" role="status"></p></div>` : '';
  if (!b) { $('vHadiah').innerHTML = `<h1 class="vt tgh">Videomu siap!</h1>${bagi}<a class="btn pen" href="#">Selesai</a>`; return; }
  const T = TUJUAN[b.tujuan], akhir = b.urut === T.bonus.length - 1, klaim = !!G.klaim[no];
  $('vHadiah').innerHTML = `<h1 class="vt tgh">${no === 90 && baru ? 'Alhamdulillah, sampai Umroh' : adaVideo || baru ? 'Videomu selesai!' : 'Bonus liburanmu'}</h1>
  ${bagi}
  <article class="kp ${baru && !klaim ? 'baru' : ''}">${gambar(b)}<div><small>Bonus buat kamu</small><h2>${esc(b.nama)}</h2><p>${esc(b.isi)}</p><p class="kb">Kabar warung: ${esc(KABAR[(no * 7) % KABAR.length])}</p></div>
  ${klaim ? `<div class="doa" role="status"><b>Aamiin.</b> ${DOA[T.nama]}</div>` : '<button class="big" data-a="klaim">Klaim ke Allah</button>'}</article>
  ${akhir ? `<div class="card"><h2>${no === 90 ? 'Semua liburanmu' : `Liburan ${T.nama} lengkap!`}</h2><div class="kol">${(no === 90 ? TUJUAN.map(t => ({ foto: t.foto, nama: t.nama })) : T.bonus).map(y => `<span>${gambar(y)}<b>${esc(y.nama)}</b></span>`).join('')}</div></div>` : ''}
  <a class="btn pen" href="#">Selesai</a><a class="petaLink" href="#peta">Lihat peta misi</a>`;
}
/* Halaman web hanya bisa membuka menu bagikan di HP, aplikasinya dipilih di situ. Kalau tidak didukung: simpan, lalu buka situsnya. */
const SITUS = { fb: ['Facebook', 'https://www.facebook.com/reels/create'], ig: ['Instagram', 'https://www.instagram.com/'], yt: ['YouTube', 'https://studio.youtube.com/'] };
const berkas = () => new File([vm.S.blob], vm.S.fname, { type: vm.S.blob.type });
async function bagikan(k) {
  const [nama, url] = SITUS[k], f = berkas();
  if (navigator.canShare && navigator.canShare({ files: [f] })) { $('hInfo').textContent = `Di daftar yang muncul, pilih ${nama}.`; try { await navigator.share({ files: [f] }); $('hInfo').textContent = 'Sip. Mau dibagikan ke tempat lain juga? Tinggal ketuk.'; return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  window.open(url, '_blank', 'noopener'); $('btnDl').click(); $('hInfo').textContent = `Videonya disimpan dulu. Di ${nama}, pilih video itu dari galeri.`;
}
$('vHadiah').addEventListener('click', async e => {
  const s = e.target.closest('[data-s]'), t = e.target.closest('[data-a]'), a = t && t.dataset.a; if (s) return bagikan(s.dataset.s);
  if (a === 'klaim') { G.klaim[ini] = Date.now(); simpan(); gambarHadiah(); document.querySelector('.kp').scrollIntoView({ block: 'nearest' }); }
  else if (a === 'simpan') { $('btnDl').click(); $('hInfo').textContent = 'Videonya disimpan ke HP.'; }
  else if (a === 'caption') { const n = kt.mem.get(G.beres[ini - 1].naskah), v = n.versi[n.cur]; try { await navigator.clipboard.writeText(v.caption + (v.hashtag.length ? '\n\n' + v.hashtag.join(' ') : '')); t.textContent = 'Tersalin'; } catch (x) { t.textContent = 'Belum bisa disalin'; } }
});
function confetti() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, C = ['#F0C85A', '#D9694A', '#6FA66B', '#5B8DC9', '#E7A0B4']; c.className = 'konfeti'; document.body.append(c);
  const P = Array.from({ length: 150 }, (_, i) => ({ x: i % 2 ? -10 : W + 10, y: H * (.35 + Math.random() * .3), vx: (i % 2 ? 1 : -1) * (2 + Math.random() * W / 70), vy: -6 - Math.random() * 11, r: Math.random() * 6, w: 6 + Math.random() * 6, k: C[i % C.length] })), t0 = performance.now();
  const g = t => { const d = (t - t0) / 1000; x.clearRect(0, 0, W, H); x.globalAlpha = Math.max(0, Math.min(1, 3.4 - d)); for (const p of P) { p.vy += .28; p.vx *= .985; if (p.vy > 4.5) p.vy = 4.5; p.x += p.vx; p.y += p.vy; p.r += .12; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.k; x.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2 * Math.abs(Math.cos(p.r * 1.7)) + 1); x.restore(); } if (d < 3.4 && c.isConnected) requestAnimationFrame(g); else c.remove(); };
  requestAnimationFrame(g);
}

/* ---------- pindah halaman ---------- */
function gambarSemua() {
  const [h, k] = location.hash.slice(1).split('-'); document.querySelectorAll('.konfeti').forEach(c => c.remove());
  if (h === 'konten' || h === 'misi') usul(); else if (h === 'peta') peta(); else if (h === 'tujuan') tujuan(+k - 1); else if (h === 'hadiah') hadiah(+k || 0); else if (h !== 'edit') home();
}
document.addEventListener('rute', gambarSemua);
kt.siap.then(() => { const n = naskah(); if (n && !kt.N) kt.tampil(n); gambarSemua(); });
window.__game = { G, simpan, gambarSemua, IDE, SEMUA };
}
