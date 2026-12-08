# Aplikasi Navigasi Multi Tujuan — Kampus ITS Sukolilo

Aplikasi web interaktif untuk menentukan rute kunjungan ke beberapa titik tujuan di Kampus ITS Sukolilo, Surabaya (mirip fitur multi-tujuan pada aplikasi transportasi daring). Seluruh algoritma struktur data graph dan pencarian rute ditulis secara mandiri menggunakan JavaScript murni tanpa library routing eksternal maupun framework.

## Fitur Utama

| Fitur | Keterangan |
| :--- | :--- |
| **Peta Interaktif ITS Sukolilo** | Menampilkan 14 lokasi penting kampus ITS dan 20 ruas jalan dua arah di atas peta OpenStreetMap. |
| **Pemilihan Multi Tujuan** | Pilih 1 titik awal dan beberapa titik tujuan langsung dari peta. |
| **Mode Sesuai Urutan** | Mengunjungi tujuan persis sesuai urutan input pengguna; tiap ruas dihitung jalur terpendeknya. |
| **Mode Otomatis (Greedy)** | Mengunjungi tujuan belum dikunjungi yang terdekat lewat jalan. |
| **Perbandingan Otomatis** | Menampilkan selisih total jarak antara mode yang dipilih dan mode pembandingnya secara langsung. |
| **Visualisasi Jalur Bertumpuk** | Setiap ruas diberi warna berbeda dengan bingkai putih dan ketebalan mengecil bertahap agar ruas yang melewati jalan sama tetap terlihat. |
| **Mode Belajar: BFS & DFS** | Simulasi penelusuran graph langkah demi langkah (marker menyala ungu bernomor) beserta urutan teksnya. |
| **Popup Koordinat Peta** | Klik area kosong di peta untuk melihat koordinat `(lat, lng)` sehingga memudahkan penambahan data lokasi baru. |

---

## Video Simulasi

> **Link Video Simulasi:** `[Belum diisi — masukkan tautan YouTube / Google Drive video demo di sini]`

---

## Cara Menjalankan

1. **Buka Langsung:** Buka folder `navigasi-multi-tujuan/`, lalu klik ganda (*double-click*) file `index.html` untuk membukanya di browser.
2. **Atau via VS Code Live Server:** Buka folder `navigasi-multi-tujuan/` di VS Code, klik kanan pada `index.html`, lalu pilih **Open with Live Server**.

---

## Cara Memakai Aplikasi

1. **Pilih Titik Awal:** Klik salah satu marker biru di peta. Marker berubah menjadi hijau bertanda **S**.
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

### Contoh Nyata dari Data Aplikasi Ini
Uji kombinasi berikut di aplikasi:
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
