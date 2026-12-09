// Daftar 14 lokasi
const daftarLokasi = [
    {
        id: "masjid",
        nama: "Masjid Manarul Ilmi",
        lat: -7.282362,
        lng: 112.793079
    },
    {
        id: "tower1",
        nama: "Tower 1 (ITS Tower 1)",
        lat: -7.285053,
        lng: 112.794101
    },
    {
        id: "tower2",
        nama: "Tower 2 (ITS Tower 2)",
        lat: -7.285246,
        lng: 112.795342
    },
    {
        id: "kantin",
        nama: "Kantin Pusat",
        lat: -7.283833,
        lng: 112.794111
    },
    {
        id: "elektro",
        nama: "Gedung Elektro",
        lat: -7.284912,
        lng: 112.796079
    },
    {
        id: "dkv",
        nama: "Gedung DKV",
        lat: -7.278542,
        lng: 112.796906
    },
    {
        id: "lingpus",
        nama: "Lingkaran Perpustakaan",
        lat: -7.281609,
        lng: 112.795474
    },
    {
        id: "rektorat",
        nama: "Rektorat",
        lat: -7.281444,
        lng: 112.794583
    },
    {
        id: "alumni",
        nama: "Taman Alumni",
        lat: -7.280772,
        lng: 112.791999
    },
    {
        id: "infinits",
        nama: "Taman INFINITS",
        lat: -7.286739,
        lng: 112.796041
    },
    {
        id: "informatika",
        nama: "Gedung Informatika",
        lat: -7.279574,
        lng: 112.797284
    },
    {
        id: "sipil",
        nama: "Gedung Teknik Sipil",
        lat: -7.280249,
        lng: 112.793149
    },
    {
        id: "grha",
        nama: "Grha Sepuluh Nopember",
        lat: -7.276927,
        lng: 112.791511
    },
    {
        id: "tower3",
        nama: "Tower 3 (ITS Tower 3)",
        lat: -7.278557,
        lng: 112.791557
    }
];

const daftarJalan = [
    ["grha", "tower3"],
    ["grha", "dkv"],
    ["tower3", "alumni"],
    ["alumni", "sipil"],
    ["alumni", "masjid"],
    ["sipil", "rektorat"],
    ["sipil", "dkv"],
    ["masjid", "rektorat"],
    ["masjid", "kantin"],
    ["rektorat", "lingpus"],
    ["lingpus", "dkv"],
    ["lingpus", "informatika"],
    ["dkv", "informatika"],
    ["lingpus", "kantin"],
    ["lingpus", "elektro"],
    ["kantin", "tower1"],
    ["tower1", "tower2"],
    ["tower2", "elektro"],
    ["tower2", "infinits"],
    ["elektro", "infinits"]
];
