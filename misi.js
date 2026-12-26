/* Game 90 misi: satu video selesai = satu misi = satu bonus liburan. Topiknya bebas. */
{
'use strict';
const $ = id => document.getElementById(id), vm = window.__vm, kt = window.__kt, { TUJUAN, SEMUA, KABAR, IDE, FOTO } = window.MISI, KEY = 'warung_game';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kecil = s => /^(Jakarta|Gardens|Batu|Masjid|Jabal|Ramen|Kuil|Umroh|Niat|Thawaf|Sa'i|Tahallul)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
/* ---------- simpanan ---------- */
const G = Object.assign({ beres: [], naskah: '', siap: null, klaim: {}, ide: null }, (() => { try { return JSON.parse(vm.store.get(KEY)) || {}; } catch (e) { return {}; } })());
const simpan = () => vm.store.set(KEY, JSON.stringify(G));
const jumlah = () => Math.min(G.beres.length, SEMUA.length), tamat = () => jumlah() >= SEMUA.length, kini = () => SEMUA[Math.min(jumlah(), SEMUA.length - 1)];
const hariIni = () => new Date().toDateString(), sudahHariIni = () => G.beres.length > 0 && new Date(G.beres[G.beres.length - 1].at).toDateString() === hariIni();
const naskah = () => kt.mem.get(G.naskah) || null, isiTujuan = i => Math.max(0, Math.min(TUJUAN[i].bonus.length, jumlah() - TUJUAN[i].awal));
/* ---------- potongan tampilan ---------- */
const gambar = (b, kelas = '') => b.foto ? `<span class="gb ${kelas}" style="background-image:url(foto/${b.foto}.jpg)"></span>` : `<span class="gb ik ${kelas}"><img src="foto/ikon/${b.ikon}.webp" alt=""></span>`;
const CEK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.5 4.500L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GEMBOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 018 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="5.5" y="11" width="13" height="9" rx="2.5" fill="currentColor"/></svg>';
const persen = () => jumlah() / SEMUA.length * 100;
const RASA = { semua: 'Semua', lucu: 'Bikin ketawa', curhat: 'Curhat', harga: 'Hitung untung', tips: 'Tips', debat: 'Pro kontra' };

/* ---------- halaman awal ---------- */
function home() {
  const b = kini(), siap = G.siap, n = naskah(), T = TUJUAN[b.tujuan], judul = siap ? 'Videomu udah jadi' : n ? n.versi[n.cur].judul : ideKini().judul;
  $('homeGame').innerHTML = `
  <div class="rute"><div class="rj"><b>Ngonten sampai Umroh</b><span>${jumlah()} dari ${SEMUA.length}</span></div>
    <div class="rb" role="progressbar" aria-label="Misi yang sudah beres" aria-valuemin="0" aria-valuemax="${SEMUA.length}" aria-valuenow="${jumlah()}"><i style="width:${persen()}%"></i>${TUJUAN.map(t => `<u style="left:${(t.awal + t.bonus.length) / SEMUA.length * 100}%" class="${t.awal + t.bonus.length <= jumlah() ? 'ya' : ''}"></u>`).join('')}<img src="foto/ikon/pesawat.webp" alt="" style="left:${persen()}%"></div>
    <div class="rk"><span>${tamat() ? 'Alhamdulillah, sampai tujuan' : `Kamu di ${esc(T.nama)}`}</span><span>${tamat() || b.tujuan === 6 ? '' : `Habis ini ${TUJUAN[b.tujuan + 1].nama}`}</span></div></div>
  ${tamat() && !siap ? `<a class="hk" href="#hadiah-90">${gambar(b)}<span class="hi2"><b>90 misi beres!</b><span class="tb">Lihat perjalananmu</span></span></a>` :
    `<a class="hk" href="${siap ? '#hadiah' : '#misi'}">${gambar(b)}<span class="hi2"><small>${sudahHariIni() && !siap ? `Misi hari ini beres. Berikutnya, misi ${b.no}` : `Misi ${b.no}${siap ? '' : ', buat hari ini'}`}</small><b>${esc(judul)}</b><em>Bonusnya: ${esc(kecil(b.nama))}</em><span class="tb">${siap ? 'Ambil bonusnya' : n ? 'Lanjutkan' : sudahHariIni() ? 'Lanjut sekarang aja' : 'Mainkan'}</span></span></a>`}
  ${jumlah() ? `<div class="rj"><b class="rs">Bonus liburanmu</b><a href="#tujuan-${SEMUA[jumlah() - 1].tujuan + 1}">Lihat semua</a></div><div class="geser">${SEMUA.slice(Math.max(0, jumlah() - 8), jumlah()).reverse().map(x => `<a href="#hadiah-${x.no}">${gambar(x)}<b>${esc(x.nama)}</b></a>`).join('')}</div>` : ''}`;
}

/* ---------- ide: usulan boleh diganti, ditulis ulang, atau diabaikan ---------- */
let rasa = 'semua';
const dipakai = () => new Set(G.beres.map(x => x.ide).filter(x => x != null));
const ideKini = () => { if (G.ide == null || !IDE[G.ide]) { const D = dipakai(); let i = jumlah(); while (D.has(i % IDE.length) && i < jumlah() + IDE.length) i++; G.ide = i % IDE.length; } return IDE[G.ide]; };
function ideLain() { const D = dipakai(); let i = G.ide ?? 0; for (let k = 0; k < IDE.length; k++) { i = (i + 1) % IDE.length; if ((rasa === 'semua' || IDE[i].rasa === rasa) && (!D.has(i) || k > IDE.length - 2)) break; } G.ide = i; G.sendiri = false; simpan(); misi(); }

function misi() {
  if (!G.siap && tamat()) { $('vMisi').innerHTML = `<h1 class="vt">90 misi beres</h1><p class="ket">Kamu udah sampai umroh. Ngonten tetap jalan, bebas mau bahas apa aja.</p><div class="row"><a class="btn" href="#konten">Bikin konten</a><a class="btn" href="#hadiah-90">Lihat perjalananmu</a></div>`; return; }
  const b = kini(), T = TUJUAN[b.tujuan], n = naskah();
  const kepala = `<h1 class="vt">Misi ${b.no}</h1><div class="card bk">${gambar(b)}<div><small>Beres ini, bonusnya</small><b>${esc(b.nama)}</b><p>${esc(b.isi)}</p></div></div>`;
  let isi;
  if (G.siap) isi = `<div class="card tgh"><h2>Videomu udah jadi</h2><p class="ket">${esc(G.siap.judul)}</p><button class="primary big" data-a="ambil">Ambil bonusnya</button><button class="link" data-a="ulang">Belum puas, edit lagi</button></div>`;
  else if (n) {
    const v = n.versi[n.cur], R = v.footage.filter(f => f.jenis !== 'foto'), ok = R.filter(f => f.ok).length, S = [['Script', true, 'Baca lagi', 'naskah'], ['Rekam suara', !!n.audio, n.audio ? 'Rekam ulang' : 'Rekam', 'suara'], [`Ambil gambar di warung`, R.length > 0 && ok === R.length, `${ok} dari ${R.length}`, 'gambar'], ['Jadikan video', false, 'Edit', 'edit']];
    const lanjut = !n.audio ? ['suara', 'Rekam suara'] : ['edit', 'Lanjut edit video'];
    isi = `<div class="card"><small class="ket">Yang lagi dibuat</small><h2>${esc(v.judul)}</h2><ol class="lk">${S.map(([t, s, k, a], i) => `<li class="${s ? 'ya' : ''}"><i>${s ? CEK : i + 1}</i><b>${t}</b><button data-a="${a}">${k}</button></li>`).join('')}</ol><button class="primary big" data-a="${lanjut[0]}">${lanjut[1]}</button><button class="link" data-a="ganti">Ganti topik</button></div>`;
  } else {
    const x = ideKini(), P = kt.semua().filter(n => !kt.contoh(n));
    isi = `<div class="card"><h2>${G.sendiri ? 'Ceritain idemu' : 'Mau ngonten apa?'}</h2>
      ${G.sendiri ? '' : `<div class="chips" role="group" aria-label="Pilih rasanya">${Object.entries(RASA).map(([k, t]) => `<button data-r="${k}" aria-pressed="${k === rasa}">${t}</button>`).join('')}</div>
      <div class="ide"><b>${esc(x.judul)}</b><q>${esc(x.hook.replace(/"/g, '\u201d').replace(/(^|\s)\u201d/g, '$1\u201c'))}</q></div>`}
      <label for="mIsi">${G.sendiri ? 'Kejadian apa di warungmu?' : 'Ubah sesukamu, masukkan kejadian di warungmu'}</label><textarea id="mIsi" rows="4" placeholder="Misal: tadi pagi ada yang beli telur satu butir, bayarnya seratus ribu">${esc(G.sendiri ? G.teks || '' : x.arah)}</textarea>
      <button class="primary big" data-a="buat">Buat scriptnya</button><p id="mInfo" class="err" role="status"></p>
      <div class="row dua">${G.sendiri ? '<button data-a="usul">Lihat usulan</button>' : '<button data-a="lain">Ide lain</button><button data-a="sendiri">Tulis ideku sendiri</button>'}</div></div>
      <div class="card"><h2>Udah punya bahannya?</h2>${P.length ? `<select id="mPilih" aria-label="Pakai script yang sudah ada"><option value="">Pakai script yang sudah ada</option>${P.map(n => `<option value="${n.id}">${esc(n.versi[n.cur].judul)}</option>`).join('')}</select>` : ''}<div class="row dua"><button data-a="langsung">Langsung edit video</button></div><p class="ket">Video apa pun yang kamu selesaikan di sini tetap dapat bonus.</p></div>`;
  }
  $('vMisi').innerHTML = kepala + isi;
}
$('vMisi').addEventListener('input', e => { if (e.target.id === 'mIsi' && G.sendiri) { G.teks = e.target.value; simpan(); } });
$('vMisi').addEventListener('change', e => { if (e.target.id === 'mPilih' && e.target.value) { G.naskah = e.target.value; simpan(); misi(); } });
$('vMisi').addEventListener('click', e => {
  const r = e.target.closest('[data-r]'); if (r) { rasa = r.dataset.r; if (rasa !== 'semua' && ideKini().rasa !== rasa) ideLain(); else misi(); return; }
  const a = e.target.closest('[data-a]')?.dataset.a, n = naskah(); if (!a) return;
  if (a === 'lain') ideLain(); else if (a === 'sendiri' || a === 'usul') { G.sendiri = a === 'sendiri'; simpan(); misi(); if (G.sendiri) $('mIsi').focus(); }
  else if (a === 'buat') {
    const t = $('mIsi').value.trim(), x = ideKini(); if (t.split(/\s+/).filter(Boolean).length < 2) { $('mInfo').textContent = 'Tulis dulu ceritanya, satu kalimat juga cukup.'; $('mIsi').focus(); return; }
    $('info').value = G.sendiri ? t : `${x.judul}. ${t} Pembuka yang kepikiran: ${x.hook}`; kt.pilihSudut(G.sendiri ? 'auto' : x.rasa); location.hash = 'konten'; kt.buat('baru');
  }
  else if (a === 'ambil') location.hash = 'hadiah'; else if (a === 'ulang') { G.siap = null; simpan(); if (vm.S.plan) location.hash = 'edit'; else misi(); }
  else if (a === 'langsung') location.hash = 'edit'; else if (a === 'ganti') { G.naskah = ''; G.ide = null; simpan(); misi(); }
  else if (a === 'suara') { kt.tampil(n); kt.bukaRekam(n); } else if (a === 'naskah' || a === 'gambar') { kt.tampil(n); location.hash = 'konten'; setTimeout(() => (a === 'gambar' ? document.querySelector('.shots') : $('hasil')).scrollIntoView({ block: a === 'gambar' ? 'center' : 'start' }), 60); }
  else if (a === 'edit') { kt.pilih(n.id); location.hash = 'edit'; }
});
/* script baru atau suara baru: itulah yang lagi dikerjakan untuk misi ini */
document.addEventListener('naskah', e => { if (kt.contoh({ id: e.detail })) return; G.naskah = e.detail; simpan(); if (!$('vMisi').hidden) misi(); });

/* ---------- peta ---------- */
function peta() {
  const K = 5, no = kini().no, habis = tamat();
  $('vPeta').innerHTML = `<h1 class="vt">Peta misi</h1><p class="ket">${jumlah()} dari ${SEMUA.length} misi beres. Ketuk tujuannya buat lihat jadwal liburannya.</p>` + TUJUAN.map((t, i) => {
    const m = t.bonus.length, brs = Math.ceil(m / K), P = t.bonus.map((_, k) => { const r = Math.floor(k / K), c = k % K; return [10 + 20 * (r % 2 ? K - 1 - c : c), 34 + r * 62]; }), H = brs * 62 + 8, isi = isiTujuan(i);
    return `<section class="tj ${isi === m ? 'penuh' : ''}"><a class="pt1" href="#tujuan-${i + 1}" style="background-image:linear-gradient(#0000 30%,#000a),url(foto/${t.foto}.jpg)"><b>${t.nama}</b><span>${isi === m ? 'Lengkap' : isi ? `${isi} dari ${m} bonus` : `${m} bonus, ${t.lama}`}</span></a>
    <div class="jl" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${P.map(p => p.join(',')).join(' ')}"/></svg>${t.bonus.map((b, k) => { const x = t.awal + k + 1, s = x <= jumlah() ? 'ya' : x === no && !habis ? 'kini' : ''; return `<a class="${s}" style="left:${P[k][0]}%;top:${P[k][1]}px" href="${s === 'ya' ? `#hadiah-${x}` : s ? '#misi' : `#tujuan-${i + 1}`}" aria-label="Misi ${x}: ${esc(b.nama)}${s === 'ya' ? ', beres' : ''}">${s === 'ya' ? CEK : s ? '<img src="foto/ikon/pesawat.webp" alt="">' : x}</a>`; }).join('')}</div></section>`;
  }).join('') + `<details class="kredit"><summary>Sumber foto</summary><p>${FOTO.map(([f, o, l, u]) => `${f}: ${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(o)}</a>` : esc(o)}, ${l}`).join('<br>')}<br>Semua foto dari Wikimedia Commons, dikecilkan dan dipotong. Ikon: Microsoft Fluent Emoji (MIT).</p></details>`;
}

/* ---------- jadwal liburan satu tujuan ---------- */
function tujuan(i) {
  const t = TUJUAN[i]; if (!t) return void (location.hash = 'peta'); let hari = ''; const no = kini().no;
  $('vTujuan').innerHTML = `<div class="kv" style="background-image:linear-gradient(#0002,#000a),url(foto/${t.foto}.jpg)"><h1>${t.nama}</h1><p>${t.lama}, ${isiTujuan(i)} dari ${t.bonus.length} bonus</p></div>` + t.bonus.map((b, k) => {
    const x = t.awal + k + 1, s = x <= jumlah() ? 'ya' : x === no && !tamat() ? 'kini' : 'nanti', h = b.hari !== hari ? `<h2 class="hr">${hari = b.hari}</h2>` : '';
    return h + `<a class="jd ${s}" href="${s === 'ya' ? `#hadiah-${x}` : '#misi'}">${gambar(b)}<span><small>${s === 'kini' ? `Misi ${x}, bonus berikutnya` : b.jenis}</small><b>${esc(b.nama)}</b><em>${esc(b.isi)}</em></span><i aria-label="${s === 'ya' ? 'Sudah didapat' : 'Belum'}">${s === 'ya' ? CEK : GEMBOK}</i></a>`;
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
    if (ada >= 0) no = ada + 1; else { G.beres.push({ kunci: G.siap.kunci, judul: G.siap.judul, naskah: G.siap.naskah, at: Date.now(), ide: G.sendiri ? null : G.ide }); no = G.beres.length; baru = no <= SEMUA.length; G.naskah = ''; G.ide = null; G.sendiri = false; G.teks = ''; }
    G.siap = null; simpan();
  } else if (!no) no = ini || jumlah();
  if (!no) return void location.replace('#misi'); if (no > G.beres.length) return void location.replace('#misi');
  ini = no; gambarHadiah(); if (baru) confetti();
}
function gambarHadiah() {
  const no = ini, x = G.beres[no - 1], b = SEMUA[no - 1], adaVideo = !!vm.S.blob && !!$('outVid').src, n = kt.mem.get(x.naskah), cap = n && n.versi[n.cur].caption;
  const bagi = adaVideo ? `<div class="card"><h2>Bagikan videomu</h2><div class="sos"><button data-s="fb"><img src="foto/ikon/facebook.svg" alt="">FB Pro</button><button data-s="ig"><img src="foto/ikon/instagram.svg" alt="">Instagram</button><button data-s="yt"><img src="foto/ikon/youtube.svg" alt="">YouTube</button></div><div class="row dua"><button data-a="simpan">Simpan ke HP</button>${cap ? '<button data-a="caption">Salin caption</button>' : ''}</div><p class="ket" id="hInfo" role="status"></p></div>` : '';
  if (!b) { $('vHadiah').innerHTML = `<h1 class="vt tgh">Videomu siap!</h1>${bagi}<a class="btn pen" href="#">Selesai</a>`; return; }
  const T = TUJUAN[b.tujuan], akhir = b.urut === T.bonus.length - 1, klaim = !!G.klaim[no], isi = b.urut + 1, sisa = T.bonus.length - isi, B2 = TUJUAN[b.tujuan + 1];
  $('vHadiah').innerHTML = `<h1 class="vt tgh">${no === 90 ? 'Alhamdulillah, sampai umroh' : `Misi ${no} beres!`}</h1>
  <article class="kp ${baru && !klaim ? 'baru' : ''}">${gambar(b)}<div><small>Kamu dapat</small><h2>${esc(b.nama)}</h2><p>${esc(b.isi)}</p><p class="kb">Kabar warung: ${esc(KABAR[(no * 7) % KABAR.length])}</p></div>
  ${klaim ? `<div class="doa" role="status"><b>Aamiin.</b> ${DOA[T.nama]}</div>` : '<button class="primary big" data-a="klaim">Klaim ke Allah</button>'}</article>
  <div class="card"><div class="rj"><b>${isi} dari ${T.bonus.length} bonus ${T.nama}</b><span>${sisa ? `${sisa} lagi` : 'Lengkap'}</span></div><div class="prog"><i style="width:${isi / T.bonus.length * 100}%"></i></div></div>
  ${bagi}
  ${akhir ? `<div class="card"><h2>${no === 90 ? '7 tujuan, 90 bonus, 90 video' : `Liburan ${T.nama} lengkap!`}</h2><div class="kol">${(no === 90 ? TUJUAN.map(t => ({ foto: t.foto, nama: t.nama })) : T.bonus).map(y => `<span>${gambar(y)}<b>${esc(y.nama)}</b></span>`).join('')}</div></div>` : ''}
  ${no < jumlah() ? `<a class="btn pen" href="#tujuan-${b.tujuan + 1}">Lihat jadwal ${T.nama}</a>` : no === 90 ? '<a class="btn pen" href="#peta">Lihat petanya</a>' : `<a class="btn pen" href="#misi">${akhir ? `${B2.nama === 'Umroh' ? 'Berangkat' : 'Terbang'} ke ${B2.nama}` : `Lanjut misi ${no + 1}`}</a><p class="ket tgh">Istirahat dulu juga boleh. Besok tinggal lanjut.</p>`}`;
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
  const [h, k] = location.hash.slice(1).split('-'), b = kini(); document.querySelectorAll('.konfeti').forEach(c => c.remove());
  $('pita').hidden = !((h === 'konten' || h === 'edit') && !tamat()); $('pita').innerHTML = `<b>Misi ${b.no}</b><span>Bonusnya: ${esc(kecil(b.nama))}</span>`;
  if (h === 'misi') misi(); else if (h === 'peta') peta(); else if (h === 'tujuan') tujuan(+k - 1); else if (h === 'hadiah') hadiah(+k || 0); else if (!['konten', 'edit'].includes(h)) home();
}
document.addEventListener('rute', gambarSemua);
kt.siap.then(gambarSemua);
window.__game = { G, simpan, gambarSemua, IDE, SEMUA };
}
