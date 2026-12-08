# Aplikasi Navigasi Multi Tujuan — Kampus ITS Sukolilo

Aplikasi web interaktif untuk menentukan rute kunjungan ke beberapa titik tujuan di Kampus ITS Sukolilo, Surabaya (mirip fitur multi-tujuan pada aplikasi transportasi daring). Seluruh algoritma struktur data graph dan pencarian rute ditulis secara mandiri menggunakan JavaScript murni tanpa library routing eksternal maupun framework.

Dibuat untuk memenuhi **Project 2 Mata Kuliah Struktur Data dan Analisa Algoritma (EC234303)**, Departemen Teknik Komputer, Institut Teknologi Sepuluh Nopember (ITS).

---

## Fitur Utama

| Fitur | Keterangan |
| :--- | :--- |
| **Peta Interaktif ITS Sukolilo** | Menampilkan 14 lokasi penting kampus ITS dan 20 ruas jalan dua arah di atas peta OpenStreetMap (Leaflet.js 1.9.4). |
| **Pemilihan Multi Tujuan** | Pilih 1 titik awal (**S**) dan beberapa titik tujuan langsung dari peta, lengkap dengan tombol hapus (`×`) di panel kontrol. |
| **Mode Sesuai Urutan** | Mengunjungi tujuan persis sesuai urutan input pengguna; tiap ruas dihitung jalur terpendeknya dengan **Dijkstra**. |
| **Mode Otomatis (Greedy)** | Mengunjungi tujuan belum dikunjungi yang terdekat lewat jalan (**Nearest Neighbor** berbasis jarak Dijkstra). |
| **Perbandingan Otomatis** | Menampilkan selisih total jarak antara mode yang dipilih dan mode pembandingnya secara langsung. |
| **Visualisasi Jalur Bertumpuk** | Setiap ruas diberi warna berbeda dengan bingkai putih dan ketebalan mengecil bertahap agar ruas yang melewati jalan sama tetap terlihat. |
| **Mode Belajar: BFS & DFS** | Simulasi penelusuran graph langkah demi langkah (marker menyala ungu bernomor) beserta urutan teksnya. |
| **Popup Koordinat Peta** | Klik area kosong di peta untuk melihat koordinat `(lat, lng)` sehingga memudahkan penambahan data lokasi baru. |

---

## Video Simulasi

> **Link Video Simulasi:** `[Belum diisi — masukkan tautan YouTube / Google Drive video demo di sini]`

---

## Cara Menjalankan

Aplikasi ini tidak membutuhkan `npm`, server backend, atau proses build apa pun.

1. **Buka Langsung:** Buka folder `navigasi-multi-tujuan/`, lalu klik ganda (*double-click*) file `index.html` untuk membukanya di browser (Chrome, Edge, atau Firefox).
2. **Atau via VS Code Live Server:** Buka folder `navigasi-multi-tujuan/` di VS Code, klik kanan pada `index.html`, lalu pilih **Open with Live Server**.

*(Pastikan komputer terhubung ke internet agar tile peta OpenStreetMap dan library Leaflet dari CDN jsdelivr dapat dimuat.)*

---

## Cara Memakai Aplikasi

1. **Pilih Titik Awal (`S`):** Klik salah satu marker biru di peta. Marker berubah menjadi hijau bertanda **S**.
2. **Pilih Titik Tujuan:** Klik satu atau beberapa marker lain. Marker tujuan berubah menjadi oranye bernomor (`1`, `2`, `3`, ...). Klik marker tujuan lagi atau klik tombol `×` di panel kiri untuk membatalkan.
3. **Pilih Mode Rute:** Pilih **Sesuai Urutan** atau **Otomatis (Greedy)**.
4. **Tekan "Hitung Rute":** Garis rute warna-warni muncul di peta, nomor marker tujuan otomatis menyesuaikan urutan kunjungan sebenarnya, dan panel kiri menampilkan ringkasan tiap ruas serta total jarak.
   - Jika Anda mengganti mode saat hasil sedang tampil, rute akan langsung dihitung ulang otomatis.
5. **Mode Belajar BFS & DFS:** Klik **Jalankan BFS** atau **Jalankan DFS** untuk melihat animasi urutan penelusuran graph dari titik awal (atau dari Rektorat jika titik awal belum dipilih).
6. **Reset:** Klik tombol **Reset** untuk membersihkan seluruh pilihan dan mengembalikan tampilan peta ke posisi awal.

---

## Struktur Folder

```text
navigasi-multi-tujuan/
├── index.html        -> Kerangka halaman web dan urutan pemuatan script
├── css/
│   └── style.css     -> Seluruh tampilan panel, kartu, marker, toast, dan layout responsif
├── js/
│   ├── data.js       -> Daftar 14 lokasi (node) dan 20 jalan (edge) Kampus ITS
│   ├── algoritma.js  -> Implementasi Haversine, Graph, BFS, DFS, Dijkstra, Urut, dan Greedy
│   └── app.js        -> Peta Leaflet, interaksi klik pengguna, animasi, dan pembaruan tampilan
└── README.md         -> Dokumentasi project dan analisis algoritma
```

---

## Representasi Graph & Analisis Algoritma

### 1. Representasi Graph (`buatGraph`)
Peta kampus dimodelkan sebagai **Undirected Weighted Graph** (graph tak berarah berbobot) dalam bentuk **Adjacency List**:
- **Simpul (Vertex / $V$):** 14 lokasi kampus ITS Sukolilo.
- **Sisi (Edge / $E$):** 20 jalan dua arah yang menghubungkan pasangan lokasi.
- **Bobot Sisi:** Panjang jalan dalam satuan meter yang dihitung otomatis dari koordinat `(lat, lng)` menggunakan **Rumus Haversine** (`hitungJarakMeter`), karena permukaan bumi melengkung.

Contoh bentuk Adjacency List di memori:
```js
{
  rektorat: [
    { ke: "sipil", jarak: 207 },
    { ke: "masjid", jarak: 195 },
    { ke: "lingpus", jarak: 100 }
  ],
  ...
}
```
Mengapa menggunakan **Adjacency List** dan bukan *Adjacency Matrix*? Karena dari $14 \times 13 / 2 = 91$ kemungkinan pasangan lokasi, hanya 20 pasang yang terhubung langsung (*sparse graph*). Adjacency List menghemat memori ($O(V + E)$ dibanding $O(V^2)$) dan lebih cepat saat menelusuri tetangga suatu simpul.

### 2. Kompleksitas Waktu Setiap Algoritma

Misalkan $V$ adalah jumlah lokasi ($14$), $E$ adalah jumlah jalan ($20$), dan $K$ adalah jumlah tujuan yang dipilih pengguna:

| Algoritma | Cara Kerja Singkat | Kompleksitas Waktu |
| :--- | :--- | :--- |
| **BFS (`bfs`)** | Menelusuri graph lapis demi lapis menggunakan **Queue** (`array` + `.shift()`). Juga dipakai oleh `semuaTerhubung()` untuk memastikan seluruh tujuan dapat dicapai. | $O(V + E)$ |
| **DFS (`dfs`)** | Menelusuri satu cabang sedalam mungkin menggunakan **Rekursi** (*call stack* sebagai Stack) sebelum mundur (*backtrack*). | $O(V + E)$ |
| **Dijkstra Sederhana (`dijkstra`)** | Mencari jalur terpendek dari 1 asal ke 1 tujuan. Node berjarak terkecil dicari memakai loop biasa (tanpa Min-Heap), dan jalur disusun mundur memakai catatan `sebelumnya`. | $O(V^2)$ |
| **Sesuai Urutan (`ruteSesuaiUrutan`)** | Memanggil Dijkstra sebanyak $K$ kali untuk tiap ruas sesuai urutan klik pengguna. | $O(K \cdot V^2)$ |
| **Otomatis / Greedy (`ruteGreedy`)** | Pada setiap langkah ke-$i$, menjalankan Dijkstra ke seluruh sisa tujuan yang belum dikunjungi ($K, K-1, \dots, 1$) untuk memilih yang paling dekat lewat jalan. | $O(K^2 \cdot V^2)$ |

*(Catatan: Untuk $V = 14$ dan $K \le 13$, seluruh perhitungan berjalan dalam hitungan kurang dari beberapa milidetik di browser, sehingga kesederhanaan loop $O(V^2)$ jauh lebih mudah dipahami saat presentasi tanpa mengorbankan kecepatan.)*

---

## Mengapa Greedy Belum Tentu Menghasilkan Rute Terpendek?

Algoritma **Greedy (Nearest Neighbor)** mengambil keputusan terbaik *secara lokal* pada setiap langkah (selalu pergi ke tujuan terdekat dari posisi sekarang), tanpa memperhitungkan konsekuensi jarak untuk langkah-langkah berikutnya. Akibatnya, Greedy bisa "terjebak" mengambil titik dekat terlebih dahulu lalu harus menempuh perjalanan balik yang jauh di akhir.

### Contoh Nyata dari Data Aplikasi Ini
Coba uji langsung kombinasi berikut di aplikasi:
- **Titik Awal (`S`):** Lingkaran Perpustakaan (`lingpus`)
- **Daftar Tujuan:** Masjid Manarul Ilmi (`masjid`), Gedung Elektro (`elektro`), Grha Sepuluh Nopember (`grha`)

**1. Yang dilakukan Mode Otomatis (Greedy):**
- Dari **Lingkaran Perpustakaan**, jarak lewat jalan ke masing-masing tujuan adalah:
  - ke **Masjid Manarul Ilmi** = **295 m** *(lewat Rektorat)* — **dipilih karena paling dekat**
  - ke Gedung Elektro = 373 m
  - ke Grha Sepuluh Nopember = 879 m
- Dari **Masjid Manarul Ilmi**, tujuan tersisa:
  - ke **Gedung Elektro** = **563 m** *(lewat Kantin Pusat → Tower 1 → Tower 2)* — **dipilih**
  - ke Grha Sepuluh Nopember = 645 m
- Dari **Gedung Elektro**, tersisa **Grha Sepuluh Nopember** di ujung utara = **1.208 m** *(lewat Tower 2 → Tower 1 → Kantin Pusat → Masjid → Taman Alumni → Tower 3)*.
- **Total Jarak Greedy:** `295 + 563 + 1.208 = 2.066 m`

**2. Urutan Lain yang Lebih Pendek (Mode Sesuai Urutan: Elektro → Masjid → Grha):**
- `Lingkaran Perpustakaan → Gedung Elektro` = **373 m**
- `Gedung Elektro → Masjid Manarul Ilmi` = **563 m** *(lewat Tower 2 → Tower 1 → Kantin Pusat)*
- `Masjid Manarul Ilmi → Grha Sepuluh Nopember` = **645 m** *(lewat Taman Alumni → Tower 3)*
- **Total Jarak Urutan Ini:** `373 + 563 + 645 = 1.581 m`

**Kesimpulan:** Pada kasus nyata di atas, rute **Greedy (`2.066 m`) lebih jauh 485 meter** dibandingkan rute `Lingkaran Perpustakaan → Gedung Elektro → Masjid Manarul Ilmi → Grha Sepuluh Nopember` (`1.581 m`) karena keputusan serakah di awal memaksa perjalanan bolak-balik melintasi kampus di langkah terakhir.

### Kaitannya dengan Travelling Salesman Problem (TSP)
Masalah menentukan urutan kunjungan terpendek ke sejumlah titik tujuan merupakan variasi dari **Travelling Salesman Problem (TSP)** (*Open-loop TSP* / *Shortest Hamiltonian Path* pada himpunan tujuan). TSP termasuk masalah **NP-Hard**, artinya mencari rute yang dijamin 100% paling pendek memerlukan pengecekan kombinasi urutan yang tumbuh faktorial ($K!$). Oleh karena itu, **Greedy Nearest Neighbor** sering digunakan sebagai algoritma *heuristik* yang cepat ($O(K^2 \cdot V^2)$) dan umumnya menghasilkan rute yang cukup baik, meskipun tidak selalu menjamin solusi optimal global.

---

## Cara Menambah atau Mengubah Lokasi

Seluruh data lokasi dan jalan tersimpan rapi di [js/data.js](js/data.js):

1. Buka aplikasi di browser, lalu klik area kosong di peta pada posisi gedung baru yang diinginkan untuk melihat popup koordinat `lat` dan `lng`.
2. Buka `js/data.js`, lalu tambahkan objek baru ke dalam array `daftarLokasi`:
   ```js
   {
       id: "perpustakaan_baru",
       nama: "Nama Lokasi Baru",
       keterangan: "Deskripsi singkat lokasi",
       lat: -7.281000,
       lng: 112.795000
   }
   ```
3. Hubungkan `id` lokasi baru tersebut ke minimal satu lokasi lain di array `daftarJalan`:
   ```js
   ["lingpus", "perpustakaan_baru"]
   ```
4. Simpan file dan muat ulang browser (*refresh*). Panjang jalan dan struktur graph akan dihitung ulang secara otomatis.
