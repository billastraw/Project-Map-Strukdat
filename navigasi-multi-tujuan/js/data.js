/*
 * DATA LOKASI DAN JALAN KAMPUS ITS SUKOLILO, SURABAYA
 * --------------------------------------------------
 * File ini hanya berisi data mentah (koordinat dan hubungan antar lokasi).
 * Panjang jalan tidak ditulis manual, melainkan akan dihitung otomatis
 * oleh fungsi buatGraph() di algoritma.js menggunakan rumus Haversine.
 */

// Daftar 14 lokasi penting di Kampus ITS Sukolilo beserta koordinat (lat, lng)
const daftarLokasi = [
    {
        id: "masjid",
        nama: "Masjid Manarul Ilmi",
        keterangan: "Masjid utama di pusat kampus ITS, sebelah barat Rektorat",
        lat: -7.282362,
        lng: 112.793079
    },
    {
        id: "tower1",
        nama: "Tower 1 (ITS Tower 1)",
        keterangan: "Gedung Menara Sains / kawasan perkuliahan bersama",
        lat: -7.285053,
        lng: 112.794101
    },
    {
        id: "tower2",
        nama: "Tower 2 (ITS Tower 2)",
        keterangan: "Gedung perkuliahan terpadu di sisi selatan kampus",
        lat: -7.285246,
        lng: 112.795342
    },
    {
        id: "kantin",
        nama: "Kantin Pusat",
        keterangan: "Pusat kuliner mahasiswa dekat kawasan SCC dan Masjid",
        lat: -7.283833,
        lng: 112.794111
    },
    {
        id: "elektro",
        nama: "Gedung Elektro",
        keterangan: "Departemen Teknik Elektro (FTEIC)",
        lat: -7.284912,
        lng: 112.796079
    },
    {
        id: "dkv",
        nama: "Gedung DKV",
        keterangan: "Departemen Desain Komunikasi Visual (FDKBD)",
        lat: -7.278542,
        lng: 112.796906
    },
    {
        id: "lingpus",
        nama: "Lingkaran Perpustakaan",
        keterangan: "Bundaran dan kawasan Perpustakaan Pusat ITS",
        lat: -7.281609,
        lng: 112.795474
    },
    {
        id: "rektorat",
        nama: "Rektorat",
        keterangan: "Gedung Pusat Administrasi / Rektorat ITS",
        lat: -7.281444,
        lng: 112.794583
    },
    {
        id: "alumni",
        nama: "Taman Alumni",
        keterangan: "Taman terbuka di sisi barat kampus dekat Teknik Sipil",
        lat: -7.280772,
        lng: 112.791999
    },
    {
        id: "infinits",
        nama: "Taman INFINITS",
        keterangan: "Kawasan ruang terbuka hijau dan Danau 8 ITS",
        lat: -7.286739,
        lng: 112.796041
    },
    {
        id: "informatika",
        nama: "Gedung Informatika",
        keterangan: "Departemen Teknik Informatika (FTEIC)",
        lat: -7.279574,
        lng: 112.797284
    },
    {
        id: "sipil",
        nama: "Gedung Teknik Sipil",
        keterangan: "Departemen Teknik Sipil (FTSPK)",
        lat: -7.280249,
        lng: 112.793149
    },
    {
        id: "grha",
        nama: "Grha Sepuluh Nopember",
        keterangan: "Gedung serbaguna dan auditorium utama di gerbang utara",
        lat: -7.276927,
        lng: 112.791511
    },
    {
        id: "tower3",
        nama: "Tower 3 (ITS Tower 3)",
        keterangan: "Gedung menara baru di kawasan Fakultas Vokasi ITS",
        lat: -7.278557,
        lng: 112.791557
    }
];

/*
 * Daftar jalan (edge) yang menghubungkan dua lokasi.
 * Setiap elemen adalah pasangan [idLokasiA, idLokasiB].
 * Semua jalan dianggap dua arah (graph tak berarah / undirected graph),
 * dan sengaja tidak semua titik dihubungkan langsung agar algoritma
 * Dijkstra benar-benar mencari jalur terpendek melewati titik perantara.
 */
const daftarJalan = [
    // Kawasan utara & barat kampus
    ["grha", "tower3"],
    ["grha", "dkv"],
    ["tower3", "alumni"],
    ["alumni", "sipil"],
    ["alumni", "masjid"],

    // Poros tengah kampus (Sipil - Masjid - Rektorat - Lingkaran Perpustakaan)
    ["sipil", "rektorat"],
    ["sipil", "dkv"],
    ["masjid", "rektorat"],
    ["masjid", "kantin"],
    ["rektorat", "lingpus"],

    // Kawasan timur laut (Lingkaran Perpustakaan - DKV - Informatika)
    ["lingpus", "dkv"],
    ["lingpus", "informatika"],
    ["dkv", "informatika"],

    // Kawasan selatan kampus (Kantin - Tower 1 - Tower 2 - Elektro - Taman INFINITS)
    ["lingpus", "kantin"],
    ["lingpus", "elektro"],
    ["kantin", "tower1"],
    ["tower1", "tower2"],
    ["tower2", "elektro"],
    ["tower2", "infinits"],
    ["elektro", "infinits"]
];
