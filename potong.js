/* Merapikan rekaman suara: rekaman dipecah di tiap jeda, tiap potongan ditulis Gemini,
   lalu bagian yang salah dan diulang dibuang. Yang dipakai selalu ucapan terakhir. */
(root => {
'use strict';
const norma = w => w.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '');
/* kata yang hanya muncul karena salah ngomong */
const SALAH = new Set('salah ulang ulangi ulangin diulang diulangi maaf sori sorry bentar sebentar'.split(' '));
const ISI = new Set('eh em emm hmm hm anu aduh duh ya yah oke ok deh dulu lagi eee ee aa'.split(' '));
function jarak(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
const sama = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && !/\d/.test(a + b) && jarak(a, b) <= Math.floor(Math.max(a.length, b.length) / 4));
/* berapa kata a (berurutan) yang muncul lagi di awal b; kata terakhir a boleh terpotong */
function cocok(a, b, buntung) {
  let p = new Array(b.length + 1).fill(0);
  for (let i = 0; i < a.length; i++) { const q = [0]; for (let j = 0; j < b.length; j++) { const s = sama(a[i], b[j]) || (buntung && i === a.length - 1 && a[i].length >= 2 && b[j].startsWith(a[i])); q[j + 1] = Math.max(q[j], p[j + 1], s ? p[j] + 1 : 0); } p = q; }
  return p[b.length];
}
const memuat = (T, x) => { for (let i = 0; i + x.length <= T.length; i++) { let k = 0; while (k < x.length && sama(T[i + k], x[k])) k++; if (k === x.length) return true; } return false; };

/* seg: [{ s, e, teks, ulang }]. Hasil: satu array boolean per potongan, true = kata itu dibuang */
function cariUlangan(seg, naskah) {
  const W = []; seg.forEach((g, k) => (g.teks || '').split(/\s+/).filter(Boolean).forEach((raw, i) => W.push({ k, i, n: norma(raw), putus: /(\.{2,}|…|-|–)["”']?$/.test(raw), buang: false })));
  const T = (naskah || '').split(/\s+/).map(norma).filter(Boolean), diNaskah = new Set(T);
  const inti = w => SALAH.has(w.n) && !diNaskah.has(w.n);
  /* "ulang dari duh ya": ekor pendek sesudah kata "ulang" juga bukan isi */
  seg.forEach((g, k) => { const L = W.filter(w => w.k === k); let x = -1; L.forEach((w, i) => { if (inti(w) && /^(ulang|diulang)/.test(w.n)) x = i; }); if (x >= 0 && L.length - 1 - x <= 3) for (let i = x; i < L.length; i++) L[i].ekor = true; });
  const salah = w => inti(w) || !!w.ekor;
  const jeda = (a, b) => a.k === b.k ? 0 : seg[b.k].s - seg[a.k].e;
  for (let putar = 0; putar < 60; putar++) {
    const C = W.filter(w => w.n && !w.buang && !salah(w)); let best = null;
    for (let j = 1; j < C.length; j++) {
      const awal = C[j].k !== C[j - 1].k;
      for (let i = Math.max(0, j - 220); i < j; i++) {
        const L = j - i; if (!sama(C[i].n, C[j].n) && !(L === 1 && C[i].n.length >= 2 && C[j].n.startsWith(C[i].n) && awal)) continue;
        let a = C.slice(i, j); while (a.length > 1 && ISI.has(a[a.length - 1].n) && a[a.length - 1].k !== a[a.length - 2].k) a = a.slice(0, -1);
        const n = a.length, b = C.slice(j, j + Math.ceil(n * 1.4) + 4), putus = a[n - 1].putus || a[n - 1].n.length < 3 || awal, m = cocok(a.map(x => x.n), b.map(x => x.n), putus), r = n > 3 && a[n - 1].putus && m < n ? m / (n - 1) : m / n;
        const tanda = W.some(w => salah(w) && (w.k > a[0].k || (w.k === a[0].k && w.i > a[0].i)) && (w.k < C[j].k || (w.k === C[j].k && w.i < C[j].i)));
        const kataAI = a.some(x => seg[x.k].ulang), jd = jeda(C[j - 1], C[j]); let ok;
        if (n >= 4) ok = m >= 3 && (T.length || kataAI || tanda ? r >= .66 : r >= (n >= 8 ? .75 : .9)) && (awal || m >= 5 || r === 1 || a[n - 1].putus || tanda || (T.length > 0 && r >= .9));
        else ok = m === n && awal && (tanda || kataAI || a[n - 1].putus || (n >= 2 && jd >= .35 && (T.length > 0 || n === 3)));
        if (!ok) continue;
        /* pengulangan yang memang ada di script jangan dibuang */
        if (T.length && memuat(T, [...a, ...b.slice(0, Math.min(n, 3))].map(x => x.n))) continue;
        const nilai = m + (awal ? .5 : 0) + r; if (!best || nilai > best.nilai) best = { nilai, dari: C[i], ke: C[j] };
      }
    }
    if (!best) {
      /* rekaman berhenti di tengah pengulangan: sisa pendek di ujung yang sudah lengkap sebelumnya */
      for (let j = C.length - 3; j > 0; j--) {
        if (C[j].k === C[j - 1].k) continue; const e = C.slice(j).map(x => x.n); if (e.length > 25) break;
        for (let i = 0; i + e.length <= j; i++) if (sama(C[i].n, e[0]) && cocok(e, C.slice(i, i + e.length + 2).map(x => x.n), true) >= Math.max(3, e.length * .8) && !(T.length && memuat(T.slice(-e.length - 2), e.slice(0, -1)))) { best = { dari: C[j], ke: null }; break; }
        if (best) break;
      }
      if (!best) break;
    }
    const p = W.indexOf(best.dari), q = best.ke ? W.indexOf(best.ke) : W.length; for (let x = p; x < q; x++) W[x].buang = true;
  }
  /* "eh salah, ulang ya": buang kalau berdiri sendiri atau menempel pada bagian yang dibuang */
  const H = seg.map(() => []); W.forEach(w => { H[w.k][w.i] = w.buang; });
  seg.forEach((g, k) => { const L = W.filter(w => w.k === k); if (L.length && !L.every(w => w.buang) && L.some(salah) && L.every(w => w.buang || salah(w) || ISI.has(w.n) || !w.n) && (L.some(w => /^(salah|ulang|diulang)/.test(w.n)) || [k - 1, k + 1].some(x => H[x] && H[x].length && H[x].every(Boolean)))) H[k] = L.map(() => true); });
  return H;
}

/* potongan ucapan di antara jeda. Potongan yang kepanjangan dipecah di titik paling pelan. */
function bagi(A, db) {
  const f = A.fps, out = []; let s = A.s0; for (const p of A.pauses) if (p.e - p.s >= .2) { out.push([s, p.s]); s = p.e; } out.push([s, A.s1]);
  const pecah = ([a, b]) => { if (b - a <= 6) return [[a, b]]; let t = 0, m = Infinity; for (let i = Math.round((a + 1.2) * f); i < (b - 1.2) * f; i++) { const v = (db[i - 1] + db[i] + db[i + 1]) / 3 + Math.abs(i / f - (a + b) / 2) * .6; if (v < m) { m = v; t = i / f; } } return [...pecah([a, t]), ...pecah([t, b])]; };
  return out.flatMap(pecah).filter(([a, b]) => b - a >= .12).map(([s, e]) => { let n = 0; for (let i = Math.round(s * f); i < e * f; i++) n += A.v[i] ? 1 : 0; return { s, e, bunyi: n / f }; });
}
/* Mencocokkan teks dengan potongan suara. Gemini tahu apa yang diucapkan, tapi waktunya kurang tepat,
   jadi tiap potongan diisi kata yang panjangnya pas: dihitung dari suku kata, jeda, dan perkiraan waktu Gemini.
   frasa: [{ mulai, teks, ulang }], pot: [{ s, e, bunyi }] (bunyi = detik yang benar-benar ada suaranya) */
const suku = w => Math.max(1, (w.toLowerCase().match(/[aiueoy]+/g) || []).length) + (/\d/.test(w) ? w.replace(/\D/g, '').length : 0) + .35;
function ratakan(frasa, pot) {
  if (!pot.length) return null; const W = [], tot = pot.reduce((a, p) => a + p.bunyi, 0), S = frasa.map(f => (f.teks || '').split(/\s+/).filter(Boolean)); let laju = tot / Math.max(1, S.flat().reduce((a, w) => a + suku(w), 0));
  frasa.forEach((f, n) => { let t = isFinite(f.mulai) ? f.mulai : null; const nx = frasa[n + 1], sk = S[n].reduce((a, w) => a + suku(w), 0), sisa = t != null && nx && isFinite(nx.mulai) ? Math.max(.05, nx.mulai - t) : Infinity, l = Math.min(laju, sisa / Math.max(sk, .1)); S[n].forEach(raw => { W.push({ raw, n: norma(raw), sk: suku(raw), t, ulang: f.ulang, tutup: /[.,?!;:…]["”']?$/.test(raw) }); if (t != null) t += suku(raw) * l; }); });
  /* kata kembar di detik yang sama hanyalah salah dengar */
  for (let i = W.length - 2; i >= 0; i--) for (let j = i + 1; j <= i + 2 && j < W.length; j++) if (W[i].t != null && W[j].t != null && W[j].t - W[i].t < .12 && W[i].n && W[j].n.startsWith(W[i].n)) { W.splice(i, 1); break; }
  const N = W.length, K = pot.length, cum = [0]; W.forEach((w, i) => cum.push(cum[i] + w.sk)); if (!N) return null; laju = tot / cum[N];
  /* jam Gemini biasanya lebih cepat sedikit: cari gesernya yang paling pas */
  const hitung = geser => {
    let D = new Float64Array(N + 1).fill(Infinity); D[0] = 0; const asal = [];
    for (const p of pot) {
      const E = new Float64Array(N + 1).fill(Infinity), B = new Int32Array(N + 1).fill(-1); const luar = W.map(w => { if (w.t == null) return 0; const t = w.t + geser; return Math.min(2.5, Math.max(0, p.s - .1 - t, t - p.e + .1)) * 1.3; });
      for (let i = 0; i <= N; i++) {
        if (D[i] === Infinity) continue; const kosong = D[i] + .6 + p.bunyi * 3; if (kosong < E[i]) { E[i] = kosong; B[i] = i; }
        let m = 0; for (let j = i + 1; j <= N; j++) {
          if (j - 1 > i && /(\.{2,}|…)$/.test(W[j - 2].raw)) m += .5; /* sesudah kata yang terpotong biasanya ada jeda */
          m += luar[j - 1]; const d = (cum[j] - cum[i]) * laju; if (d > p.bunyi * 3.5 + 1.2) break;
          const c = D[i] + m + (Math.log((d + .2) / (p.bunyi + .2)) / .5) ** 2 + (j === N || W[j - 1].tutup ? 0 : .6); if (c < E[j]) { E[j] = c; B[j] = i; }
        }
      }
      D = E; asal.push(B);
    }
    if (D[N] === Infinity) return null; const out = []; let j = N; for (let k = K - 1; k >= 0; k--) { const i = asal[k][j]; out[k] = [i, j]; j = i; } return { nilai: D[N], out };
  };
  let best = null; for (let g = -.6; g <= 1.21; g += .15) { const r = hitung(g); if (r && (!best || r.nilai < best.nilai)) best = { ...r, g }; } if (!best) return null;
  return { ragu: best.nilai / K, geser: best.g, seg: pot.map((p, k) => { const w = W.slice(...best.out[k]); return { s: p.s, e: p.e, teks: w.map(x => x.raw).join(' '), ulang: w.length > 0 && w.filter(x => x.ulang).length > w.length / 2 }; }) };
}
/* berapa bagian teks a yang juga ada, berurutan, di teks b (0 sampai 1) */
function mirip(a, b) { const x = a.split(/\s+/).map(norma).filter(Boolean), y = b.split(/\s+/).map(norma).filter(Boolean); return x.length ? cocok(x, y) / Math.max(x.length, y.length) : 0; }
/* salah dengar kecil dibetulkan pakai ejaan di script: "melonjo" jadi "melongo" */
function ejaan(teks, naskah) {
  const K = [...new Set((naskah || '').split(/\s+/).map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(w => w.length >= 4))], N = new Set(K.map(norma));
  return teks.split(' ').map(w => { const n = norma(w); if (n.length < 5 || N.has(n) || /\d|\.{2,}|…/.test(w)) return w; const c = K.filter(k => jarak(n, norma(k)) === 1); if (c.length !== 1) return w; const inti = w.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/u); return !inti ? w : w.replace(inti[0], /^\p{Lu}/u.test(inti[0]) ? c[0][0].toUpperCase() + c[0].slice(1) : c[0].toLowerCase()); }).join(' ');
}
root.POTONG = { ratakan, ejaan, mirip, cariUlangan, bagi, norma };
if (typeof module !== 'undefined') module.exports = root.POTONG;
})(typeof window !== 'undefined' ? window : globalThis);
