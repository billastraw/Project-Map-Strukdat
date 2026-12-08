/*
 * PENGENDALI TAMPILAN & INTERAKSI PETA (app.js)
 * ---------------------------------------------
 * File ini menghubungkan data (data.js) dan algoritma (algoritma.js)
 * dengan peta Leaflet serta tombol/panel di halaman HTML.
 */

// ===== 1. PERSIAPAN DATA & GRAPH =====
// Bangun graph (adjacency list) sekali saat halaman dimuat
const graphKampus = buatGraph(daftarLokasi, daftarJalan);

// Buat objek lookup agar mencari detail lokasi berdasarkan id cepat dan mudah
const petaLokasi = {};
for (let i = 0; i < daftarLokasi.length; i++) {
    const lokasi = daftarLokasi[i];
    petaLokasi[lokasi.id] = lokasi;
}

// Palet warna berbeda untuk setiap ruas perjalanan (leg)
const warnaRuas = [
    "#ef4444", // merah
    "#2563eb", // biru
    "#10b981", // hijau zamrud
    "#f59e0b", // kuning tua / amber
    "#8b5cf6", // ungu
    "#ec4899", // merah muda
    "#06b6d4", // sian
    "#84cc16", // hijau limau
    "#f97316", // oranye
    "#14b8a6"  // teal
];

// ===== 2. STATE (KONDISI) APLIKASI =====
let titikAwal = null;                // id lokasi titik awal (string) atau null
let daftarTujuan = [];               // array berisi id lokasi tujuan sesuai urutan klik
let modeAktif = "urut";              // "urut" atau "greedy"
let hasilRuteAktif = null;           // menyimpan hasil hitung rute terakhir (null jika belum dihitung)
let petaUrutanPenelusuran = {};      // untuk Mode Belajar BFS/DFS: { idLokasi: nomorLangkah }
let timerAnimasiPenelusuran = null;  // menyimpan id setInterval agar bisa dihentikan saat reset/ganti mode
let timerToast = null;               // menyimpan id setTimeout toast

// ===== 3. INISIALISASI PETA LEAFLET =====
const peta = L.map("peta").setView([-7.2816, 112.7947], 16);

// Gunakan tile gratis dari OpenStreetMap
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(peta);

// Layer khusus agar garis rute mudah dihapus & digambar ulang tanpa menghapus jalan dasar
const layerJalanDasar = L.layerGroup().addTo(peta);
const layerRute = L.layerGroup().addTo(peta);
const petaMarker = {}; // menyimpan objek L.marker berdasarkan id lokasi

// ===== 4. AMBIL ELEMEN HTML YANG DIBUTUHKAN =====
const wadahTitikAwal = document.getElementById("wadah-titik-awal");
const wadahDaftarTujuan = document.getElementById("wadah-daftar-tujuan");
const labelModeUrut = document.getElementById("label-mode-urut");
const labelModeGreedy = document.getElementById("label-mode-greedy");
const tombolHitung = document.getElementById("tombol-hitung");
const tombolReset = document.getElementById("tombol-reset");
const kartuHasil = document.getElementById("kartu-hasil");
const wadahChipUrutan = document.getElementById("wadah-chip-urutan");
const wadahRincianRuas = document.getElementById("wadah-rincian-ruas");
const teksTotalJarak = document.getElementById("teks-total-jarak");
const teksPerbandingan = document.getElementById("teks-perbandingan");
const tombolBfs = document.getElementById("tombol-bfs");
const tombolDfs = document.getElementById("tombol-dfs");
const wadahHasilPenelusuran = document.getElementById("wadah-hasil-penelusuran");
const judulPenelusuran = document.getElementById("judul-penelusuran");
const teksUrutanPenelusuran = document.getElementById("teks-urutan-penelusuran");
const elemenToast = document.getElementById("notifikasi-toast");

// ===== 5. FUNGSI BANTU TAMPILAN =====

/**
 * Menampilkan pesan singkat di bawah layar yang otomatis hilang (tanpa alert).
 */
function tampilkanToast(pesan) {
    if (timerToast !== null) {
        clearTimeout(timerToast);
    }

    elemenToast.textContent = pesan;
    elemenToast.classList.remove("tersembunyi");

    timerToast = setTimeout(function () {
        elemenToast.classList.add("tersembunyi");
        timerToast = null;
    }, 3200);
}

/**
 * Memformat angka jarak dalam meter agar rapi dibaca (misal: 1250 -> "1.250 m").
 */
function formatMeter(angkaMeter) {
    return angkaMeter.toLocaleString("id-ID") + " m";
}

/**
 * Menggambar seluruh jalan kampus sebagai garis abu-abu putus-putus.
 */
function gambarSemuaJalanDasar() {
    layerJalanDasar.clearLayers();

    for (let i = 0; i < daftarJalan.length; i++) {
        const lokasiA = petaLokasi[daftarJalan[i][0]];
        const lokasiB = petaLokasi[daftarJalan[i][1]];

        if (!lokasiA || !lokasiB) {
            continue;
        }

        L.polyline(
            [
                [lokasiA.lat, lokasiA.lng],
                [lokasiB.lat, lokasiB.lng]
            ],
            {
                color: "#64748b",
                weight: 2.5,
                opacity: 0.65,
                dashArray: "6, 6"
            }
        ).addTo(layerJalanDasar);
    }
}

/**
 * Membuat ikon lingkaran (L.divIcon) sesuai peran lokasi saat ini:
 * - ungu bernomor jika sedang dalam mode belajar BFS/DFS
 * - hijau "S" jika titik awal
 * - oranye bernomor jika tujuan (mengikuti urutan kunjungan sebenarnya jika rute sudah dihitung)
 * - biru kecil jika lokasi biasa
 */
function buatIkonMarker(idLokasi) {
    // Cek mode belajar terlebih dahulu agar highlight ungu terlihat jelas
    if (petaUrutanPenelusuran[idLokasi] !== undefined) {
        return L.divIcon({
            className: "wadah-ikon-marker",
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            html: '<div class="marker-lingkaran marker-penelusuran">' + petaUrutanPenelusuran[idLokasi] + "</div>"
        });
    }

    if (idLokasi === titikAwal) {
        return L.divIcon({
            className: "wadah-ikon-marker",
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            html: '<div class="marker-lingkaran marker-awal">S</div>'
        });
    }

    const indeksTujuan = daftarTujuan.indexOf(idLokasi);
    if (indeksTujuan !== -1) {
        // Default nomor mengikuti urutan klik pengguna (1, 2, 3, ...)
        let nomorTampil = indeksTujuan + 1;

        // Jika rute sudah dihitung, ubah nomor marker tujuan menjadi urutan kunjungan sebenarnya!
        // (Pada mode Greedy, urutan kunjungan bisa berbeda dengan urutan klik pengguna.)
        if (hasilRuteAktif !== null) {
            const posisiDiRute = hasilRuteAktif.urutan.indexOf(idLokasi);
            if (posisiDiRute > 0) {
                nomorTampil = posisiDiRute;
            }
        }

        return L.divIcon({
            className: "wadah-ikon-marker",
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            html: '<div class="marker-lingkaran marker-tujuan">' + nomorTampil + "</div>"
        });
    }

    // Marker biasa (biru kecil)
    return L.divIcon({
        className: "wadah-ikon-marker",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        html: '<div class="marker-lingkaran marker-biasa"></div>'
    });
}

/**
 * Memperbarui ikon seluruh marker di peta sesuai state terbaru.
 */
function perbaruiSemuaMarker() {
    for (let i = 0; i < daftarLokasi.length; i++) {
        const idLokasi = daftarLokasi[i].id;
        petaMarker[idLokasi].setIcon(buatIkonMarker(idLokasi));
    }
}

/**
 * Membuat seluruh marker lokasi sekali saat inisialisasi dan memasang tooltip + event klik.
 */
function buatSemuaMarker() {
    for (let i = 0; i < daftarLokasi.length; i++) {
        const lokasi = daftarLokasi[i];
        const marker = L.marker([lokasi.lat, lokasi.lng], {
            icon: buatIkonMarker(lokasi.id)
        }).addTo(peta);

        // Nama lokasi muncul sebagai tooltip saat kursor diarahkan (hover)
        marker.bindTooltip(lokasi.nama, {
            direction: "top",
            offset: [0, -10]
        });

        marker.on("click", function () {
            tanganiKlikMarker(lokasi.id);
        });

        petaMarker[lokasi.id] = marker;
    }
}

/**
 * Menghentikan animasi BFS/DFS jika sedang berjalan dan menghapus tanda ungu.
 */
function hentikanModeBelajar() {
    if (timerAnimasiPenelusuran !== null) {
        clearInterval(timerAnimasiPenelusuran);
        timerAnimasiPenelusuran = null;
    }
    petaUrutanPenelusuran = {};
}

/**
 * Menghapus gambar rute di peta dan menyembunyikan kartu hasil rute.
 */
function bersihkanHasilRute() {
    hasilRuteAktif = null;
    layerRute.clearLayers();
    kartuHasil.classList.add("tersembunyi");
}

// ===== 6. INTERAKSI PENGGUNA PADA MARKER & PANEL =====

function tanganiKlikMarker(idLokasi) {
    // Hentikan sorotan BFS/DFS jika pengguna mulai memilih titik rute
    hentikanModeBelajar();

    // Setiap perubahan titik awal atau tujuan menghapus hasil rute lama agar tidak membingungkan
    bersihkanHasilRute();

    if (titikAwal === null) {
        // Klik pertama menjadi titik awal
        titikAwal = idLokasi;
    } else if (idLokasi === titikAwal) {
        // Klik titik awal lagi untuk membatalkannya
        titikAwal = null;
    } else {
        const indeks = daftarTujuan.indexOf(idLokasi);
        if (indeks !== -1) {
            // Klik tujuan yang sudah dipilih berarti membatalkannya
            daftarTujuan.splice(indeks, 1);
        } else {
            // Klik marker baru berarti menambahkannya ke daftar tujuan
            daftarTujuan.push(idLokasi);
        }
    }

    perbaruiPanelPilihan();
    perbaruiSemuaMarker();
}

/**
 * Menggambar ulang daftar titik awal dan tujuan di panel kiri lengkap dengan tombol hapus (×).
 */
function perbaruiPanelPilihan() {
    // Render Titik Awal
    wadahTitikAwal.innerHTML = "";
    if (titikAwal === null) {
        wadahTitikAwal.innerHTML = '<p class="teks-kosong">Belum dipilih — klik marker di peta</p>';
    } else {
        const lokasi = petaLokasi[titikAwal];
        const item = document.createElement("div");
        item.className = "item-titik";

        const info = document.createElement("div");
        info.className = "info-titik";
        info.innerHTML =
            '<span class="lencana-titik lencana-awal">S</span>' +
            '<span class="nama-titik">' + lokasi.nama + "</span>";

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "tombol-hapus";
        tombolHapus.title = "Hapus titik awal";
        tombolHapus.innerHTML = "&times;";
        tombolHapus.addEventListener("click", function () {
            titikAwal = null;
            hentikanModeBelajar();
            bersihkanHasilRute();
            perbaruiPanelPilihan();
            perbaruiSemuaMarker();
        });

        item.appendChild(info);
        item.appendChild(tombolHapus);
        wadahTitikAwal.appendChild(item);
    }

    // Render Daftar Tujuan
    wadahDaftarTujuan.innerHTML = "";
    if (daftarTujuan.length === 0) {
        wadahDaftarTujuan.innerHTML = '<p class="teks-kosong">Belum ada tujuan — klik marker berikutnya</p>';
        return;
    }

    for (let i = 0; i < daftarTujuan.length; i++) {
        const idTujuan = daftarTujuan[i];
        const lokasi = petaLokasi[idTujuan];

        const item = document.createElement("div");
        item.className = "item-titik";

        const info = document.createElement("div");
        info.className = "info-titik";
        info.innerHTML =
            '<span class="lencana-titik lencana-tujuan">' + (i + 1) + "</span>" +
            '<span class="nama-titik">' + lokasi.nama + "</span>";

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "tombol-hapus";
        tombolHapus.title = "Hapus tujuan ini";
        tombolHapus.innerHTML = "&times;";
        tombolHapus.addEventListener("click", function () {
            const pos = daftarTujuan.indexOf(idTujuan);
            if (pos !== -1) {
                daftarTujuan.splice(pos, 1);
            }
            hentikanModeBelajar();
            bersihkanHasilRute();
            perbaruiPanelPilihan();
            perbaruiSemuaMarker();
        });

        item.appendChild(info);
        item.appendChild(tombolHapus);
        wadahDaftarTujuan.appendChild(item);
    }
}

// ===== 7. PERHITUNGAN & PENGGAMBARAN RUTE =====

/**
 * Menggambar seluruh ruas rute di peta.
 * Logika penting agar dua ruas yang lewat jalan sama tetap terlihat:
 * 1. Gambar SEMUA garis putih terlebih dahulu (sebagai bingkai/outline bawah),
 *    BARU gambar SEMUA garis berwarna di atasnya.
 * 2. Ruas yang lebih awal digambar lebih TEBAL, sehingga saat ruas berikutnya
 *    yang lebih tipis digambar di atasnya, warna ruas awal tetap terlihat di sisi kiri-kanan.
 */
function gambarRuteDiPeta(hasilRute) {
    layerRute.clearLayers();

    if (!hasilRute || hasilRute.ruas.length === 0) {
        return;
    }

    const semuaKoordinatBatas = [];
    const daftarSegmen = [];

    // Siapkan array koordinat [lat, lng] dan ketebalan untuk setiap ruas
    for (let i = 0; i < hasilRute.ruas.length; i++) {
        const ruas = hasilRute.ruas[i];
        const titikJalur = [];

        for (let j = 0; j < ruas.jalur.length; j++) {
            const lokasi = petaLokasi[ruas.jalur[j]];
            const koordinat = [lokasi.lat, lokasi.lng];
            titikJalur.push(koordinat);
            semuaKoordinatBatas.push(koordinat);
        }

        // Ruas awal lebih tebal (misal 11px), ruas berikutnya mengecil bertahap (minimal 5px)
        const tebalGaris = Math.max(5, 11 - i * 1.5);
        const warna = warnaRuas[i % warnaRuas.length];

        daftarSegmen.push({
            koordinat: titikJalur,
            tebal: tebalGaris,
            warna: warna
        });
    }

    // Tahap A: Gambar SEMUA garis putih di bawah terlebih dahulu
    for (let i = 0; i < daftarSegmen.length; i++) {
        const segmen = daftarSegmen[i];
        L.polyline(segmen.koordinat, {
            color: "#ffffff",
            weight: segmen.tebal + 4,
            opacity: 0.95,
            lineCap: "round",
            lineJoin: "round"
        }).addTo(layerRute);
    }

    // Tahap B: Gambar SEMUA garis berwarna di atas garis putih
    for (let i = 0; i < daftarSegmen.length; i++) {
        const segmen = daftarSegmen[i];
        L.polyline(segmen.koordinat, {
            color: segmen.warna,
            weight: segmen.tebal,
            opacity: 0.95,
            lineCap: "round",
            lineJoin: "round"
        }).addTo(layerRute);
    }

    // Zoom peta otomatis agar seluruh rute terlihat pas di layar
    if (semuaKoordinatBatas.length > 0) {
        const batas = L.latLngBounds(semuaKoordinatBatas);
        peta.fitBounds(batas, { padding: [45, 45] });
    }
}

/**
 * Menampilkan ringkasan chip urutan kunjungan, rincian tiap ruas,
 * total jarak, dan kalimat perbandingan dengan mode lainnya.
 */
function tampilkanKartuHasil(hasilUtama, hasilPembanding) {
    // 1. Chip urutan kunjungan: S Nama -> 1 Nama -> 2 Nama ...
    wadahChipUrutan.innerHTML = "";
    for (let i = 0; i < hasilUtama.urutan.length; i++) {
        const idLokasi = hasilUtama.urutan[i];
        const lokasi = petaLokasi[idLokasi];

        if (i > 0) {
            const panah = document.createElement("span");
            panah.className = "panah-chip";
            panah.textContent = "→";
            wadahChipUrutan.appendChild(panah);
        }

        const chip = document.createElement("span");
        chip.className = "chip-lokasi";

        const kelasLencana = i === 0 ? "lencana-awal" : "lencana-tujuan";
        const isiLencana = i === 0 ? "S" : i;

        chip.innerHTML =
            '<span class="chip-lencana ' + kelasLencana + '">' + isiLencana + "</span>" +
            "<span>" + lokasi.nama + "</span>";

        wadahChipUrutan.appendChild(chip);
    }

    // 2. Rincian jarak tiap ruas
    wadahRincianRuas.innerHTML = "";
    for (let i = 0; i < hasilUtama.ruas.length; i++) {
        const ruas = hasilUtama.ruas[i];
        const warna = warnaRuas[i % warnaRuas.length];
        const namaDari = petaLokasi[ruas.dari].nama;
        const namaKe = petaLokasi[ruas.ke].nama;

        // Ubah array id jalur menjadi teks nama lokasi yang dilewati
        const daftarNamaJalur = [];
        for (let j = 0; j < ruas.jalur.length; j++) {
            daftarNamaJalur.push(petaLokasi[ruas.jalur[j]].nama);
        }

        const itemRuas = document.createElement("div");
        itemRuas.className = "item-ruas";
        itemRuas.innerHTML =
            '<div class="strip-warna-ruas" style="background-color:' + warna + ';"></div>' +
            '<div class="isi-ruas">' +
                '<div class="baris-atas-ruas">' +
                    '<span class="judul-ruas">' + namaDari + " → " + namaKe + "</span>" +
                    '<span class="jarak-ruas">' + formatMeter(ruas.jarak) + "</span>" +
                "</div>" +
                '<p class="teks-jalur-ruas">Lewat: ' + daftarNamaJalur.join(" → ") + "</p>" +
            "</div>";

        wadahRincianRuas.appendChild(itemRuas);
    }

    // 3. Total jarak dalam kotak gelap
    teksTotalJarak.textContent = formatMeter(hasilUtama.total);

    // 4. Satu kalimat perbandingan dengan mode lainnya
    const namaModeLain = modeAktif === "urut" ? "Otomatis (Greedy)" : "Sesuai Urutan";
    const selisih = hasilUtama.total - hasilPembanding.total;

    if (selisih < 0) {
        teksPerbandingan.textContent =
            "Mode ini lebih pendek " + formatMeter(Math.abs(selisih)) +
            " dibandingkan mode " + namaModeLain + " (" + formatMeter(hasilPembanding.total) + ").";
    } else if (selisih > 0) {
        teksPerbandingan.textContent =
            "Mode ini lebih jauh " + formatMeter(selisih) +
            " dibandingkan mode " + namaModeLain + " (" + formatMeter(hasilPembanding.total) + ").";
    } else {
        teksPerbandingan.textContent =
            "Total jarak mode ini sama persis dengan mode " + namaModeLain +
            " (" + formatMeter(hasilPembanding.total) + ").";
    }

    kartuHasil.classList.remove("tersembunyi");
}

/**
 * Fungsi utama ketika tombol "Hitung Rute" ditekan (atau saat ganti mode ketika hasil tampil).
 */
function hitungRute() {
    // Validasi input pengguna tanpa alert()
    if (titikAwal === null) {
        tampilkanToast("Pilih titik awal terlebih dahulu dengan mengklik salah satu marker di peta.");
        return;
    }

    if (daftarTujuan.length === 0) {
        tampilkanToast("Pilih minimal satu lokasi tujuan di peta.");
        return;
    }

    // Cek keterhubungan seluruh tujuan dari titik awal memakai BFS
    if (!semuaTerhubung(graphKampus, titikAwal, daftarTujuan)) {
        tampilkanToast("Ada lokasi tujuan yang tidak bisa dicapai dari titik awal.");
        return;
    }

    // Hentikan animasi mode belajar supaya marker kembali menampilkan S dan nomor rute
    hentikanModeBelajar();

    // Hitung kedua mode agar bisa dibandingkan
    const hasilUrut = ruteSesuaiUrutan(graphKampus, titikAwal, daftarTujuan);
    const hasilGreedy = ruteGreedy(graphKampus, titikAwal, daftarTujuan);

    let hasilUtama = hasilUrut;
    let hasilPembanding = hasilGreedy;

    if (modeAktif === "greedy") {
        hasilUtama = hasilGreedy;
        hasilPembanding = hasilUrut;
    }

    hasilRuteAktif = hasilUtama;

    gambarRuteDiPeta(hasilUtama);
    tampilkanKartuHasil(hasilUtama, hasilPembanding);
    perbaruiSemuaMarker();
}

// ===== 8. MODE BELAJAR: ANIMASI BFS & DFS =====

function jalankanModeBelajar(jenisAlgoritma) {
    hentikanModeBelajar();

    // Jika titik awal belum dipilih, gunakan Rektorat sebagai titik awal simulasi belajar
    const mulaiId = titikAwal !== null ? titikAwal : "rektorat";
    const namaMulai = petaLokasi[mulaiId].nama;

    const urutan = jenisAlgoritma === "BFS"
        ? bfs(graphKampus, mulaiId)
        : dfs(graphKampus, mulaiId);

    // Tampilkan daftar urutan penelusuran sebagai teks
    const daftarNama = [];
    for (let i = 0; i < urutan.length; i++) {
        daftarNama.push((i + 1) + ". " + petaLokasi[urutan[i]].nama);
    }

    judulPenelusuran.textContent =
        "Urutan " + jenisAlgoritma + " (mulai dari " + namaMulai + "):";
    teksUrutanPenelusuran.textContent = daftarNama.join(" → ");
    wadahHasilPenelusuran.classList.remove("tersembunyi");

    // Nyalakan marker menjadi ungu satu per satu secara bertahap agar alurnya mudah diamati
    let indeksLangkah = 0;
    perbaruiSemuaMarker();

    timerAnimasiPenelusuran = setInterval(function () {
        if (indeksLangkah >= urutan.length) {
            clearInterval(timerAnimasiPenelusuran);
            timerAnimasiPenelusuran = null;
            return;
        }

        const idNode = urutan[indeksLangkah];
        petaUrutanPenelusuran[idNode] = indeksLangkah + 1;
        petaMarker[idNode].setIcon(buatIkonMarker(idNode));
        indeksLangkah = indeksLangkah + 1;
    }, 380);
}

// ===== 9. EVENT LISTENER TOMBOL, RADIO, DAN PETA =====

// Ganti mode rute (Sesuai Urutan vs Otomatis Greedy)
const daftarRadioMode = document.querySelectorAll('input[name="modeRute"]');
for (let i = 0; i < daftarRadioMode.length; i++) {
    daftarRadioMode[i].addEventListener("change", function (event) {
        modeAktif = event.target.value;

        // Pindahkan border biru aktif ke kartu radio yang terpilih
        if (modeAktif === "urut") {
            labelModeUrut.classList.add("aktif");
            labelModeGreedy.classList.remove("aktif");
        } else {
            labelModeGreedy.classList.add("aktif");
            labelModeUrut.classList.remove("aktif");
        }

        // Jika hasil rute sedang tampil, langsung hitung ulang otomatis
        if (hasilRuteAktif !== null) {
            hitungRute();
        }
    });
}

tombolHitung.addEventListener("click", hitungRute);

tombolReset.addEventListener("click", function () {
    titikAwal = null;
    daftarTujuan = [];
    hentikanModeBelajar();
    bersihkanHasilRute();
    wadahHasilPenelusuran.classList.add("tersembunyi");
    perbaruiPanelPilihan();
    perbaruiSemuaMarker();
    peta.setView([-7.2816, 112.7947], 16);
});

tombolBfs.addEventListener("click", function () {
    jalankanModeBelajar("BFS");
});

tombolDfs.addEventListener("click", function () {
    jalankanModeBelajar("DFS");
});

// Klik area kosong di peta memunculkan popup koordinat (lat, lng) untuk memudahkan edit data.js
peta.on("click", function (event) {
    const lat = event.latlng.lat.toFixed(6);
    const lng = event.latlng.lng.toFixed(6);

    L.popup()
        .setLatLng(event.latlng)
        .setContent(
            "<strong>Koordinat Peta</strong><br>" +
            "lat: <code>" + lat + "</code><br>" +
            "lng: <code>" + lng + "</code>"
        )
        .openOn(peta);
});

// ===== 10. JALANKAN SAAT HALAMAN PERTAMA KALI DIBUKA =====
gambarSemuaJalanDasar();
buatSemuaMarker();
perbaruiPanelPilihan();
