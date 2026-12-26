/* Isi game: 7 tujuan, 90 bonus, usulan konten. Yang mau ganti kata-katanya cukup ubah file ini. */
window.MISI = (() => {
/* # hari, lalu: jenis | bonus | bayangannya | foto (nama di folder foto) atau @ikon */
const bonus = s => { let hari = ''; const o = []; for (const l of s.trim().split('\n')) { if (l[0] === '#') { hari = l.slice(1).trim(); continue; } const [jenis, nama, isi, g] = l.split('|').map(x => x.trim()); o.push({ hari, jenis, nama, isi, foto: g[0] === '@' ? '' : g, ikon: g[0] === '@' ? g.slice(1) : '' }); } return o; };
const TUJUAN = [
{ nama: 'Jakarta', lama: '2 hari 1 malam', foto: 'jakarta', bonus: bonus(`
# Hari 1
Tiket|Tiket Whoosh ke Jakarta|Duduk dekat jendela, kopi belum habis, udah sampai.|whoosh
Hotel|Gratis hotel 1 malam|Kasurnya empuk, bangun siang juga gak apa-apa.|hotelhi
Pengalaman|Jakarta Aquarium Safari|Lihat ikan, penguin, sama pertunjukan putri duyung.|@ikan
Jalan-jalan|Malam di Bundaran HI|Foto depan air mancur, gedungnya nyala semua.|hi
# Hari 2
Makan|Sarapan di hotel|Tinggal ambil, nambah juga boleh.|@bento
Pengalaman|Naik ke Monas|Lihat Jakarta dari atas, cari arah rumahmu.|monas
Jalan-jalan|Sepeda ontel di Kota Tua|Pinjam topi lebar, keliling alun-alun.|kotatua`) },
{ nama: 'Lombok', lama: '4 hari 3 malam', foto: 'lombok', bonus: bonus(`
# Hari 1
Tiket|Tiket pesawat ke Lombok|Lihat laut dari jendela pesawat.|@pesawat
Hotel|Gratis hotel 3 malam di Lombok|Buka gorden, langsung pohon kelapa.|kamar
Jalan-jalan|Pantai Tanjung Aan|Pasir putih, airnya bening sampai kelihatan kaki.|lombok
Pengalaman|Senja di Bukit Merese|Duduk di rumput, matahari turun ke laut.|merese
# Hari 2
Pengalaman|Nyebrang ke Gili Trawangan|Naik perahu, airnya hijau bening.|gili
Pengalaman|Snorkeling di Gili|Pakai pelampung, ikannya lewat di bawahmu.|snorkel
Jalan-jalan|Naik cidomo keliling Gili|Di pulau ini gak ada motor. Kamu naik kereta kuda.|cidomo
Pengalaman|Senja di pinggir pantai Gili|Kaki di pasir, es kelapa di sebelah.|senja
# Hari 3
Jalan-jalan|Mampir ke Desa Sade|Lihat ibu-ibu nenun kain di depan rumah.|@tas
Makan|Makan ayam taliwang|Pedas, pakai plecing kangkung.|@panci
Jalan-jalan|Lihat sirkuit Mandalika|Lintasan MotoGP, pinggirnya laut.|@kamera
# Hari 4
Pengalaman|Pagi di Sembalun|Udara dingin, Gunung Rinjani di depan mata.|rinjani
Makan|Sate bulayak|Lontongnya dililit daun, makannya sambil lesehan.|@panci
Oleh-oleh|Belanja kain tenun|Pulang bawa kain buat orang rumah.|@belanja`) },
{ nama: 'Gorontalo', lama: '3 hari 2 malam', foto: 'gorontalo', bonus: bonus(`
# Hari 1
Tiket|Tiket pesawat ke Gorontalo|Akhirnya nginjek Sulawesi.|@pesawat
Hotel|Gratis hotel 2 malam di Gorontalo|Istirahat dulu, besok ketemu ikan raksasa.|@hotel
Makan|Makan binte biluhuta|Sup jagung hangat, ada ikan dan kelapanya.|@mangkuk
# Hari 2
Pengalaman|Ketemu hiu paus di Botubarani|Naik perahu kecil, ikannya lebih besar dari mobil.|gorontalo
Pengalaman|Snorkeling di Olele|Karangnya warna-warni, dekat dari pantai.|@ikan
Jalan-jalan|Naik ke Benteng Otanaha|Tangganya banyak, danaunya kelihatan semua.|otanaha
# Hari 3
Jalan-jalan|Main ke Pulau Saronde|Pasir putih, sepi, serasa punya sendiri.|@pohon
Pengalaman|Pagi di Danau Limboto|Kabutnya tipis, nelayan lewat, kamu minum kopi.|limboto
Jalan-jalan|Lihat sulam karawo|Benang ditarik satu-satu, sabarnya luar biasa.|@tas
Oleh-oleh|Bawa pulang pia Gorontalo|Sekotak buat rumah, sekotak buat tetangga.|@belanja`) },
{ nama: 'Singapore', lama: '3 hari 2 malam', foto: 'singapore', bonus: bonus(`
# Hari 1
Tiket|Tiket pesawat ke Singapore|Paspormu kepakai, resmi ke luar negeri.|@pesawat
Hotel|Gratis hotel 2 malam di Singapore|Kamarnya kecil, pemandangannya gedung tinggi.|@hotel
Jalan-jalan|Foto sama Merlion|Pura-pura nampung air dari mulut singanya.|singapore
Pengalaman|Sore di Marina Bay|Duduk di pinggir air, gedung tinggi semua di depanmu.|marina
# Hari 2
Jalan-jalan|Gardens by the Bay|Pohon raksasa, malamnya nyala warna-warni.|gardens
Pengalaman|Seharian di Sentosa|Pantai, wahana, naik kereta gantung.|sentosa
Pengalaman|Main di Universal Studios|Teriak di roller coaster, capeknya enak.|uss
Makan|Makan nasi biryani|Di Kampong Glam, yang halal gampang dicari.|@panci
# Hari 3
Jalan-jalan|Mampir ke Masjid Sultan|Kubahnya emas, salat dulu di sini.|sultan
Jalan-jalan|Naik MRT keliling kota|Keretanya datang terus, gak sempat bengong.|@mrt
Oleh-oleh|Belanja di Bugis Street|Gantungan kunci buat semua langganan.|@belanja
Pengalaman|Air terjun di Bandara Changi|Air terjunnya di dalam gedung, baru pulang.|@kota`) },
{ nama: 'Malaysia', lama: '4 hari 3 malam', foto: 'malaysia', bonus: bonus(`
# Hari 1
Tiket|Tiket pesawat ke Kuala Lumpur|Ke luar negeri lagi, udah biasa.|@pesawat
Hotel|Gratis hotel 3 malam di KL|Dekat stasiun, ke mana-mana gampang.|@hotel
Jalan-jalan|Foto di Menara Petronas|Rebahan di trotoar biar puncaknya kefoto.|malaysia
# Hari 2
Pengalaman|Naik ke jembatan Petronas|Nyebrang di antara dua menara.|@kota
Jalan-jalan|Batu Caves|Tangga warna-warni, awas monyetnya.|batu
Makan|Nasi kandar|Kuahnya dicampur semua, jangan malu nambah.|@panci
# Hari 3
Pengalaman|Kereta gantung ke Genting|Tembus awan, udaranya dingin.|genting
Jalan-jalan|Masjid Putra di Putrajaya|Masjid merah muda di pinggir danau.|@masjid
Makan|Teh tarik malam-malam|Duduk di kedai, dengerin orang ngobrol.|@minum
# Hari 4
Jalan-jalan|Seharian di Melaka|Naik becak hias, musiknya kencang.|melaka
Jalan-jalan|Jalan di Petaling Street|Lapaknya rapat dan ramai, kayak warungmu hari ini.|petaling
Oleh-oleh|Belanja di Central Market|Cokelat sama kaus buat orang rumah.|cmarket`) },
{ nama: 'Jepang', lama: '6 hari 5 malam', foto: 'jepang', bonus: bonus(`
# Hari 1
Tiket|Tiket pesawat ke Tokyo|Terbang malam, bangun udah di Jepang.|@pesawat
Hotel|Gratis hotel 5 malam di Jepang|Toiletnya banyak tombol, coba satu-satu.|@hotel
Pengalaman|Nyebrang di Shibuya|Ratusan orang jalan bareng, gak ada yang nabrak.|@kota
# Hari 2
Jalan-jalan|Kuil Senso-ji|Lampion merahnya besar banget.|senso
Makan|Ramen halal|Kuahnya panas, udaranya dingin. Pas.|@mangkuk
Pengalaman|Belajar dari minimarket Jepang|Raknya rapi, bawa pulang idenya ke warung.|@minum
# Hari 3
Jalan-jalan|Lihat Gunung Fuji|Saljunya di puncak, kamu di bawahnya.|jepang
Pengalaman|Pagi di Danau Kawaguchi|Naik perahu, gunungnya kelihatan dari tengah danau.|kawaguchi
Pengalaman|Pegang salju|Bikin bola salju, lempar ke yang ngajak.|salju
# Hari 4
Pengalaman|Naik Shinkansen ke Kyoto|Kencang banget, tapi kopinya gak tumpah.|@shinkansen
Jalan-jalan|Gerbang merah Fushimi Inari|Jalan di bawah ribuan gerbang.|inari
Pengalaman|Pakai kimono di Kyoto|Jalan pelan-pelan, fotonya banyak.|@kamera
# Hari 5
Jalan-jalan|Kasih makan rusa di Nara|Rusanya bisa nunduk minta makan.|nara
# Hari 6
Makan|Jajan okonomiyaki di Osaka|Dimasak di depanmu. Tanya dulu yang halal.|osaka
Oleh-oleh|Belanja oleh-oleh Jepang|Kopernya nambah satu.|@koper`) },
{ nama: 'Umroh', lama: '10 hari', foto: 'umroh', bonus: bonus(`
# Persiapan
Pengalaman|Manasik umroh|Belajar bareng, biar tenang di sana.|@buku
Perlengkapan|Gratis koper dan kain ihram|Yang perempuan dapat mukena.|@koper
# Madinah
Tiket|Tiket pesawat ke Madinah|Berangkat. Orang rumah nganter sampai bandara.|@pesawat
Hotel|Gratis hotel dekat Masjid Nabawi|Kedengeran azan, tinggal jalan kaki.|@hotel
Ibadah|Salat di Masjid Nabawi|Payung besarnya kebuka pas pagi.|nabawi
Ibadah|Masuk ke Raudhah|Doa yang disimpan lama, sampaikan di sini.|kubah
Ziarah|Masjid Quba|Salat di masjid pertama yang dibangun Nabi.|@masjid
Ziarah|Jabal Uhud|Berdiri di tempat yang dulu cuma didengar di pengajian.|uhud
Jalan-jalan|Kebun kurma|Nyicip dulu, baru pilih yang paling manis.|@pohon
Oleh-oleh|Beli kurma Ajwa|Buat keluarga, tetangga, sama langganan.|@belanja
# Makkah
Ibadah|Niat ihram di Bir Ali|Dari sini perjalanan umrohnya mulai.|@tasbih
Pengalaman|Kereta cepat ke Makkah|Di luar gurun, di dalam baca talbiyah.|@shinkansen
Hotel|Gratis hotel dekat Masjidil Haram|Taruh tas, langsung ke masjid.|@hotel
Ibadah|Pertama kali lihat Ka'bah|Biasanya cuma lihat di kalender. Sekarang di depan mata.|umroh
Ibadah|Thawaf|Tujuh putaran, pelan-pelan aja.|@kabah
Ibadah|Minum air zamzam|Minum sambil berdoa.|@minum
Ibadah|Sa'i|Jalan dari Safa ke Marwah, tujuh kali.|@tasbih
Ibadah|Tahallul|Potong rambut, umrohnya selesai.|@gunting
Ziarah|Jabal Rahmah|Lihat padang Arafah dari dekat.|@pohon
Ibadah|Umroh, sampai tujuan|Telepon rumah. Bilang doanya udah disampaikan.|umroh`) },
];
/* kabar dari warung selama jalan-jalan: selalu buka, lancar, dan ramai */
const KABAR = `Warung buka dari pagi, pembelinya antre.
Yang jaga lapor: hari ini ramai, semua lancar.
Stok beras udah datang, langsung laku separuh.
Langganan nitip salam, belanjanya tambah banyak.
Kasir aman, catatan rapi, uangnya udah masuk.
Rak depan baru diisi, siangnya udah laku lagi.
Ada yang borong buat hajatan, pesanannya udah beres.
Warung tetap jalan, kamu nikmatin aja.
Pembeli baru nambah, katanya lihat videomu.
Telur habis dua kali, dua kali juga diisi lagi.
Sore ini paling ramai minggu ini.
Barang datang tepat waktu, gak ada yang kosong.
Yang utang datang sendiri, dibayar lunas.
Anak-anak jajan sepulang sekolah, warung penuh tawa.
Pesanan WA masuk terus, semuanya keantar.
Tutup warung malam ini, hitungannya untung.
Pelanggan lama balik lagi, bawa tetangganya.
Semua barang ada, pembeli pulang senang.`.split('\n');
/* usulan konten: rasa | judul | kalimat pembuka | arahnya. Semua bisa diganti di halaman misi. */
const IDE = `
debat|Uang kembalian diganti permen|"Kembaliannya permen aja ya, Bu?" Mukanya langsung berubah.|Ceritain momen kembalian diganti permen dari sisi pembeli dan sisi warung. Tutup: permen itu wajar atau bikin sebel?
lucu|Pembeli bilang "yang biasa"|Dia cuma bilang, "Beli yang biasa." Aku gak kenal orangnya.|Tebak-tebakan barang yang dimaksud pembeli, makin lama makin ngaco, akhirnya ketahuan maksudnya apa.
harga|Untung dari satu bungkus mi|Jual satu mi instan, untungnya segini doang.|Tunjukin harga modal dan harga jual satu bungkus mi, hitung untungnya, terus hitung berapa bungkus buat beli beras sekilo.
curhat|Buku utang paling tebal|Buku ini lebih tebal dari buku tabunganku.|Buka buku utang tanpa nunjukin nama. Cerita yang bayar tepat janji, yang ngilang, dan kenapa masih dikasih.
tips|Nolak ngutang tanpa bikin musuhan|Satu kalimat ini bikin yang mau ngutang gak tersinggung.|Praktikkan cara nolak yang halus, dari yang salah dulu, baru yang enak didengar.
lucu|Warung tutup, masih diketok|Pintu udah ditutup, lampu udah mati. "Buuu, beli!"|Adegan orang beli pas warung baru aja tutup, ternyata barangnya cuma seribuan. Dibukain gak?
debat|Minimarket atau warung|Minimarket buka di seberang. Tebak siapa yang ditinggal pembeli?|Bandingin apa yang minimarket punya dan apa yang cuma ada di warung: bisa eceran, bisa ngobrol, bisa ngutang.
harga|Uang seratus ribu dapat apa sekarang|Seratus ribu, dulu sekeranjang. Sekarang aku kasih lihat.|Ambil sembako seharga seratus ribu dari rak, taruh satu-satu di meja, hitung sambil jalan sampai uangnya habis.
curhat|Sehari jaga warung dari buka sampai tutup|Duduk doang katanya. Coba ikut sehari.|Cuplikan dari buka warung, angkat galon, layanin pembeli, makan keputus-putus, sampai nutup malam.
tips|Rak yang bikin orang nambah beli|Aku cuma geser satu barang. Yang beli nambah terus.|Sebelum dan sesudah nata barang: taruh kopi dekat gula, jajanan setinggi mata anak, barang murah dekat kasir.
lucu|Bocah lupa disuruh beli apa|"Kata Mama beli... hmm..." Terus dia lari pulang.|Anak kecil disuruh belanja, lupa di jalan, bolak-balik tiga kali. Barang yang dibawa pulang akhirnya apa?
debat|Tetangga minta harga saudara|"Masa sama tetangga gak dikurangin?"|Dilema ngasih harga murah ke tetangga padahal untungnya tipis. Tetangga dapat diskon atau semua sama?
harga|Barang laku yang ternyata bikin rugi|Barang ini paling laku. Rugi paling banyak juga dari sini.|Pilih satu barang laris, hitung modal, susut, plastik, ongkos belanja. Lihat sisa untungnya.
curhat|Gak pernah liburan sejak buka warung|Terakhir liburan? Sebelum warung ini buka.|Cerita jujur kenapa susah ninggalin warung, dan tempat yang paling pengen didatangi.
tips|Cara cepat cek uang palsu|Uang ini kelihatan biasa. Untung aku raba dulu.|Praktik dilihat, diraba, diterawang di meja kasir, pakai uang asli, sambil tetap ramah ke pembeli.
lucu|Tipe pembeli jam enam pagi|Belum jam enam, yang beli udah lima macam orang.|Tirukan tipe pembeli pagi: buru-buru, masih ngantuk, bawa uang besar, nanya doang, curhat dulu.
debat|Ngutang boleh atau dilarang|Tulisan "dilarang ngutang" dipasang. Yang ngutang malah nambah.|Untung dan rugi ngasih utang di warung. Kamu tim boleh asal kenal, atau tim gak ada utang sama sekali?
harga|Beras sekilo, untungnya berapa|Beras lima puluh kilo masuk. Untungnya bikin kaget.|Dari harga karung sampai harga per kilo, hitung untung dan berapa gram yang hilang tiap nimbang.
curhat|Suami istri gantian jaga warung|Kami serumah, tapi ketemunya di meja kasir.|Cerita bagi tugas jaga warung berdua atau sama keluarga, bagian yang capek dan yang bikin ketawa.
tips|Stok jangan sampai kedaluwarsa|Barang ini harus dibuang semua. Salahku satu.|Tunjukin cara naruh barang lama di depan, barang baru di belakang, dan tempel tanggal di kardus.
lucu|Pembeli salah sebut merek|Mintanya Aqua. Ambilnya merek lain. Dia bilang, "Nah, ini."|Kumpulan pembeli nyebut satu merek buat semua barang: sabun, air minum, popok, obat nyamuk.
debat|Nawar di warung kecil|Harganya dua ribu. "Seribu lima ratus aja, ya?"|Ceritain ditawar padahal untungnya cuma ratusan perak. Nawar di warung itu wajar atau kebangetan?
harga|Rokok ketengan, untungnya di mana|Satu bungkus dibuka, dijual satu-satu. Untungnya beda.|Hitung selisih untung barang yang dijual utuh dan eceran, pakai contoh kopi saset atau sampo saset juga boleh.
curhat|Hari paling sepi di warung|Jam sepuluh pagi. Laci kasir masih kosong.|Cerita hari yang sepi banget, apa yang kepikiran, dan satu pembeli yang datang nyelametin hari itu.
tips|Bikin paket hemat dari barang rak|Tiga barang ini susah laku. Dibungkus bareng, habis.|Rakit satu paket hemat: pilih barangnya, hitung harganya, tempel tulisannya, taruh di depan.
lucu|Pembeli curhat dulu, beli belakangan|Beli kopi satu, ceritanya tiga puluh menit.|Warung itu tempat curhat. Tirukan obrolannya, dan muka orang yang ngantre di belakang.
debat|Harga naik, bilang dulu atau diam|Harga udah ganti. Pembelinya belum tahu. Bilang gak?|Dua cara: pasang tulisan dulu, atau baru bilang pas ditanya. Mana yang bikin pembeli tetap balik?
harga|Grosir atau eceran, untung mana|Jual satu dus atau jual satu-satu? Aku hitung di depanmu.|Ambil satu barang yang sama, bandingkan untung jual sedus dan jual satuan, termasuk waktu lakunya.
curhat|Pembeli yang gak pernah aku lupa|Dia cuma beli gula. Tapi aku inget sampai sekarang.|Cerita satu pembeli yang baik, lucu, atau bikin terharu. Jangan sebut nama aslinya.
tips|Kembalian selalu kurang receh|Laci penuh uang, tapi gak bisa ngasih kembalian.|Tips ngumpulin receh, misah laci, dan bikin harga yang gampang dibayar pas.
lucu|Barang ghaib di warung|Aku yakin naruhnya di sini. Tadi pagi masih ada.|Nyari satu barang yang ditanya pembeli sambil kamera ngikutin, ketemu pas pembelinya udah pergi.
debat|Warung buka 24 jam, perlu gak|Tetangga buka sampai pagi. Aku ikut atau tidur?|Bandingkan capek, listrik, dan pembeli malam. Kamu tim buka terus atau tim tidur cukup?
harga|Modal pertama buka warung|Modal pertamaku segini. Sekarang lihat raknya.|Cerita modal awal, barang apa yang dibeli duluan, dan apa yang nyesel dibeli.
curhat|Dibilang "cuma" jaga warung|"Kerja apa?" "Jaga warung." "Oh, cuma jaga warung."|Jawab kata "cuma" itu dengan nunjukin apa aja yang dikerjain dan siapa yang dihidupin dari warung ini.
tips|Pasang harga biar gak ditanya terus|Seharian ditanya, "Ini berapa?" Akhirnya aku tulisin.|Bikin label harga dari kardus bekas, tulisan besar, posisi yang gampang kelihatan, sebelum dan sesudah.
lucu|Beli seribu, uangnya seratus ribu|Belanjanya seribu. Uangnya merah.|Adegan nyari kembalian sampai ke tetangga. Punya cara ngadepin yang begini?
debat|Plastik gratis atau bayar|"Plastiknya dobel ya." Itu juga dibeli, lho.|Hitung biaya plastik sebulan di warung. Dikasih gratis, bayar, atau suruh bawa sendiri?
harga|Telur pecah, siapa yang nanggung|Satu tray datang, tiga pecah. Untungnya langsung hilang.|Hitung berapa butir harus laku buat nutup telur yang pecah, dan cara nyimpen supaya aman.
curhat|Anak kecil nungguin orang tua jaga warung|Dia ngerjain PR di antara dus mi.|Cerita anak yang besar di warung, dari kamu sebagai orang tua, atau kamu yang dulu jadi anaknya.
tips|Belanja stok tanpa kalap|Ke agen niat beli lima. Pulang bawa dua puluh.|Tunjukin catatan stok: apa yang habis, apa yang masih, batas uang belanja, dan cara nolak barang yang belum perlu.
lucu|Suara khas warung|Tebak ini suara apa. Anak warung pasti tahu.|Rekam suara di warung: rolling door, timbangan, plastik, es batu dipecah, kerupuk dibuka. Penonton nebak.
debat|Pembeli lama atau pembeli baru|Dua orang datang bareng. Yang satu langganan. Duluan siapa?|Dilema ngelayanin langganan yang disebut dari jauh sementara ada pembeli baru yang udah berdiri di depan.
harga|Listrik kulkas minuman sebulan|Kulkas ini nyala terus. Yang bayar siapa?|Hitung berapa botol minuman dingin yang harus laku buat nutup listrik kulkasnya.
curhat|Capek yang gak kelihatan|Yang kelihatan duduk. Yang gak kelihatan ini.|Angkat karung, nata rak, belanja subuh, hitung uang malam. Tutup dengan alasan masih bertahan.
tips|Warung bersih dalam sepuluh menit|Sepuluh menit sebelum buka, aku cuma lakuin ini.|Video cepat sebelum dan sesudah: lap etalase, sapu, rapihin depan, buang kardus.
lucu|Nitip barang, lupa diambil|Barang ini dititip sebentar. Itu udah minggu kemarin.|Kumpulan barang titipan di warung: paket, kunci, helm. Ceritain yang paling aneh.
debat|Paket tetangga dititip di warung|"Titip di warung depan aja, Mas." Warung depan itu aku.|Seneng karena orangnya mampir, atau repot karena tanggung jawab? Minta pendapat penonton.
harga|Es batu, untungnya gede atau capeknya|Es batu harganya receh. Coba lihat hitungannya.|Hitung modal air, plastik, listrik, dan berapa bungkus laku sehari pas panas.
curhat|Rezeki datang dari yang gak disangka|Hampir nutup warung. Terus ada mobil berhenti.|Cerita pembeli besar yang datang tiba-tiba, atau pesanan yang bikin hari itu berubah.
tips|Foto barang biar pesanan WA masuk|Barangnya sama. Fotonya beda. Yang pesan nambah.|Praktik foto barang pakai HP: dekat jendela, latar polos, tulis harga, kirim ke status WA.
lucu|Belanja paket lengkap plus gosip|Beli bawang dapat kabar satu RT.|Tirukan ibu-ibu belanja sambil tukar kabar, warungnya mendadak rapat RT. Jangan sebut nama orang.
debat|Boleh coba dulu sebelum beli|"Ini manis gak?" Udah dibuka duluan bungkusnya.|Kerupuk, buah, atau jajanan dicoba dulu. Boleh satu, atau harus beli dulu?
harga|Minyak goreng curah dan kemasan|Dua minyak, harga beda. Untung warung yang mana?|Bandingkan modal, untung, dan yang paling sering dicari pembeli di warungmu.
curhat|Pertama kali warung untung|Untung pertamaku gak seberapa. Senyumnya seharian.|Cerita untung pertama, dibelikan apa, dan siapa yang pertama dikasih tahu.
tips|Nagih utang tanpa malu|Yang ngutang santai. Yang nagih malah deg-degan.|Contoh kalimat nagih lewat WA yang sopan, kapan waktunya, dan cara nyatat janji bayarnya.
lucu|Pembeli hantu|"Buuu!" Pas keluar, gak ada siapa-siapa.|Bolak-balik dipanggil, ternyata cuma nanya harga lalu pergi, atau bocah iseng. Bikin adegannya lucu.
debat|Barang titipan tetangga|Tetangga nitip jual gorengan. Terima atau tolak?|Untung titipan, sisa yang gak laku, dan rasa gak enak. Kamu biasanya gimana?
harga|Gaji sendiri dari warung|Pemilik warung digaji berapa? Aku hitung.|Hitung untung sehari dibagi jam jaga. Boleh pakai angka contoh. Penonton pasti bandingin sama gajinya.
curhat|Lebaran, warung tetap buka|Semua orang mudik. Warung ini nyala sendirian.|Cerita jaga warung pas hari besar, siapa yang datang, dan rasanya.
tips|Barang kecil dekat kasir|Barang seribuan ini diam-diam bayar listrik.|Pilih lima barang kecil buat ditaruh dekat kasir, hitung kalau laku sepuluh sehari.
lucu|Ditanya barang yang gak ada|"Ada steker kaki tiga?" Ini warung sembako, Pak.|Kumpulan permintaan paling aneh di warung, dan jawaban paling sabar yang pernah kamu kasih.
debat|QRIS atau uang tunai|"Bisa scan?" Bapak di belakang langsung nyodorin uang pas.|Enak dan ribetnya terima QRIS di warung. Pembelimu lebih banyak yang mana?
harga|Gula sekilo dibungkus kecil|Sekilo gula, dibagi empat. Untungnya beda berapa?|Nimbang gula jadi bungkus kecil di depan kamera, hitung selisih untung dan biaya plastiknya.
curhat|Yang bikin tetap buka tiap pagi|Badan minta tidur. Tangan tetap buka pintu warung.|Cerita alasan paling jujur kenapa tetap buka: anak, orang tua, cicilan, atau mimpi.
tips|Catat uang warung tanpa aplikasi ribet|Warung ramai, uangnya ke mana?|Pakai satu buku tiga kolom: masuk, keluar, diambil buat rumah. Tunjukin contoh satu hari.
lucu|Bahasa isyarat orang warung|Dia ngangkat dua jari. Aku langsung ambil barangnya.|Pembeli dan penjual yang udah hafal kode masing-masing. Bikin tebakan buat penonton.
debat|Jual murah biar ramai|Untung seratus perak asal ramai, atau untung lebih tapi sepi?|Bandingkan dua warung contoh dengan hitungan sederhana, minta penonton pilih.
harga|Harga barang tahun kemarin|Nota tahun kemarin ketemu di laci. Aku kaget.|Bandingkan nota lama dan nota baru untuk barang yang sama, satu-satu di depan kamera.
curhat|Pesan buat yang baru buka warung|Kalau baru buka warung, dengerin ini dulu.|Tiga hal yang kamu pengen tahu dari dulu, disampaikan santai kayak ke adik sendiri.
tips|Nyimpen beras biar gak kutuan|Buka karung, isinya gerak-gerak.|Tunjukin tempat simpan yang kering, alas kayu, karung ditutup, dan stok lama didahulukan.
lucu|Pembeli paling cepat|Tiga detik. Datang, naruh uang, ambil barang, hilang.|Bandingin pembeli tercepat dan pembeli paling lama milih. Kamu yang mana?
debat|Salah kembalian, dibalikin gak|Aku ngasih kembalian kelebihan. Dia udah jalan jauh.|Cerita kejadian salah kembalian dan apa yang terjadi. Kalau penonton yang nerima, dibalikin gak?
harga|Gorengan tetap seribu, kok bisa|Tepung naik, minyak naik. Gorengannya makin kecil.|Hitung modal satu gorengan dari barang yang ada di warungmu, terus jelasin kenapa ukurannya mengecil.
curhat|Barang yang selalu aku ingat dari warung orang tua|Bau minyak tanah, permen toples, buku utang.|Nostalgia warung zaman dulu, bandingkan sama rak yang sekarang.
tips|Tulisan di depan warung yang bikin mampir|Cuma ganti satu kalimat di kardus, yang mampir nambah.|Bandingkan tulisan biasa dan tulisan yang bikin orang nengok, tempel, rekam reaksinya.
lucu|Pasangan disuruh jaga warung|Aku tinggal sepuluh menit. Harganya ngawur semua.|Orang rumah gantiin jaga warung, gak hafal harga, akhirnya nelpon terus.
debat|Anak warung wajib bantu jaga|Libur sekolah, anak jaga warung. Kasihan atau bagus?|Dua pendapat orang tua, cerita pengalamanmu, minta penonton pilih.
harga|Belanja di agen beda seratus perak|Beda seratus perak per bungkus. Setahun jadi segini.|Kalikan selisih kecil itu dengan jumlah laku sebulan dan setahun.
curhat|Sakit tapi warung harus buka|Badan panas. Di luar udah ada yang manggil.|Cerita jaga warung pas sakit, siapa yang bantu, dan apa yang kamu pelajari.
tips|Naikin harga tanpa ditinggal pembeli|Naik lima ratus. Pembelinya tetap balik.|Kasih tahu dari jauh hari, tunjukin nota, kasih pilihan yang lebih kecil.
lucu|Kode rahasia keluarga warung|Di rumahku, semua jawaban ada di warung.|Hal-hal yang cuma dimengerti anak warung: makan mi tapi dicatat, jajan bayar sendiri, tidur di atas kardus.
debat|Terima uang receh sekantong|Bayarnya pakai receh sekantong. Terima gak?|Hitung bareng recehnya sambil ngobrol. Seneng dapat receh atau pusing ngitungnya?
harga|Satu dus mi, berapa yang dimakan sendiri|Stok kurang tiga. Pencurinya orang rumah.|Hitung untung yang hilang karena barang warung dipakai sendiri, dibawakan lucu.
curhat|Doa sebelum buka warung|Sebelum pintu dibuka, aku selalu diam sebentar.|Kebiasaan kecil sebelum buka warung dan harapan hari itu.
tips|Barang yang wajib ada pas tanggal tua|Tanggal tua, yang dicari cuma ini.|Tunjukin barang ukuran kecil yang laku di akhir bulan, dan cara nyetoknya.
lucu|Kucing penjaga warung|Yang jaga warungku bukan aku.|Ikutin kucing, ayam, atau siapa pun yang nongkrong di warungmu, kasih suara seolah dia bosnya.
debat|Warung pakai AC, masih warung gak|Raknya rapi, ber-AC, ada kasirnya. Masih warung?|Obrolin apa yang bikin warung tetap terasa warung. Penonton nambahin satu.
harga|Sekarung laku, uangnya buat apa|Uang sekarung beras lewat di tangan. Yang tinggal segini.|Bagi uang hasil jual satu karung: balik modal, plastik, ongkos, untung. Taruh uangnya bertumpuk di meja.
curhat|Buat yang ngatain warung kampungan|Yang dibilang kampungan ini nyekolahin anak sampai lulus.|Jawab dengan tenang, tunjukin hasil dari warung yang paling kamu banggakan.
debat|Mimpi warungmu lima tahun lagi|Kalau lima tahun lagi warung ini besar, siapa yang pertama aku ajak?|Cerita dari hari pertama sampai sekarang, mimpi berikutnya, tanya penonton mimpi mereka.
`.trim().split('\n').map(l => { const [rasa, judul, hook, arah] = l.split('|').map(x => x.trim()); return { rasa, judul, hook, arah }; });
/* sumber foto, ditulis di halaman peta */
const FOTO = `whoosh|KCIC400AF High Speed Train in Halim Station|nama dan lisensi di Wikimedia Commons|https://commons.wikimedia.org/wiki/File:KCIC400AF_High_Speed_Train_in_Halim_Station.jpg
jakarta|Adisurahman|CC BY-SA 4.0
hotelhi|Everyone Shipwreck Starco|CC BY-SA 2.0
hi|Thrillseekr|CC BY 2.0
monas|Iljam Kurniawan Gumilang|CC BY-SA 4.0
kotatua|CEphoto, Uwe Aranas|CC BY-SA 3.0
lombok|Suryanata budi|CC BY-SA 4.0
kamar|Gegewitak|CC BY-SA 4.0
merese|Ramantara|CC BY-SA 4.0
gili|Jorge Láscar|CC BY 2.0
snorkel|First Lombok Tour|CC BY-SA 4.0
cidomo|Will Kew|CC BY-SA 3.0
senja|Alexey Komarov|CC BY 3.0
rinjani|Hanif Dzaki|CC BY-SA 4.0
gorontalo|Derek Keats, hiu paus difoto di Laut Merah|CC BY 2.0
otanaha|Hendrik Saleh|CC BY-SA 4.0
limboto|22Kartika|CC BY-SA 3.0
singapore|Chandu7299|CC BY-SA 4.0
marina|-jkb-|CC BY-SA 3.0
gardens|AudaCity3371|CC BY-SA 3.0
sentosa|Sheba_Also|CC BY-SA 2.0
uss|ashleyt|CC BY-SA 2.0
sultan|Orderinchaos|CC BY-SA 4.0
malaysia|Adam Jones|CC BY-SA 2.0
batu|Allan Jay Quesada|CC BY-SA 4.0
genting|rajaraman sundaram|CC BY 3.0
melaka|File Malacca.jpg|CC BY-SA 3.0
petaling|Jakub Michankow|CC BY-SA 4.0
cmarket|Bearsmalaysia|CC BY-SA 3.0
jepang|::::=UT=::::|CC BY-SA 3.0
senso|そらみみ|CC BY-SA 3.0
kawaguchi|abu_9495|CC BY 3.0
salju|LuxTonnerre|CC BY 2.0
inari|Ajay Suresh|CC BY 2.0
nara|File Nara Japan deer in city.jpg|CC BY-SA 3.0
osaka|zezebono|CC BY-SA 2.0
nabawi|Americophile|CC BY-SA 3.0
kubah|Syed Wali Peeran|CC BY-SA 4.0
uhud|Tahir mq|CC BY-SA 4.0
umroh|nama pembuat belum tercatat|Wikimedia Commons`.split('\n').map(l => l.split('|'));
let n = 0; const SEMUA = []; TUJUAN.forEach((t, i) => { t.awal = n; t.bonus.forEach((b, k) => SEMUA.push({ ...b, no: ++n, tujuan: i, urut: k })); });
return { TUJUAN, SEMUA, KABAR, IDE, FOTO };
})();
