/*
 * MODUL ALGORITMA GRAPH & NAVIGASI MULTI TUJUAN
 * ---------------------------------------------
 * File ini HANYA berisi logika struktur data graph dan algoritma.
 * Tidak ada kode DOM, HTML, atau Leaflet di sini supaya logika algoritma
 * terpisah bersih dari tampilan dan mudah dipresentasikan.
 */

/**
 * 1. RUMUS HAVERSINE: menghitung jarak permukaan bumi antara dua titik koordinat.
 * Mengapa pakai Haversine, bukan Pythagoras biasa?
 * Karena bumi berbentuk bulat (bola), bukan bidang datar. Rumus Haversine
 * memperhitungkan kelengkungan bumi agar jarak dalam meter jauh lebih akurat.
 */
function hitungJarakMeter(lat1, lng1, lat2, lng2) {
    const radiusBumiMeter = 6371000; // jari-jari rata-rata bumi dalam meter

    // Ubah selisih derajat lintang dan bujur menjadi radian karena Math.sin/cos memakai radian
    const selisihLat = (lat2 - lat1) * (Math.PI / 180);
    const selisihLng = (lng2 - lng1) * (Math.PI / 180);

    const lat1Rad = lat1 * (Math.PI / 180);
    const lat2Rad = lat2 * (Math.PI / 180);

    // Bagian inti rumus Haversine (menghitung sudut tengah di bola bumi)
    const a =
        Math.sin(selisihLat / 2) * Math.sin(selisihLat / 2) +
        Math.cos(lat1Rad) * Math.cos(lat2Rad) *
        Math.sin(selisihLng / 2) * Math.sin(selisihLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Bulatkan ke meter terdekat agar angka jarak rapi saat ditampilkan
    return Math.round(radiusBumiMeter * c);
}

/**
 * 2. MEMBUAT GRAPH BERBENTUK ADJACENCY LIST
 * Mengapa Adjacency List, bukan Adjacency Matrix?
 * Karena jumlah jalan jauh lebih sedikit daripada seluruh kemungkinan pasangan lokasi
 * (sparse graph). Adjacency list hanya menyimpan jalan yang benar-benar ada,
 * sehingga lebih hemat memori dan lebih cepat saat menelusuri tetangga suatu node.
 *
 * Contoh hasil:
 * {
 *   lingpus: [{ ke: "rektorat", jarak: 100 }, { ke: "kantin", jarak: 290 }],
 *   rektorat: [{ ke: "lingpus", jarak: 100 }, ...]
 * }
 */
function buatGraph(daftarLokasi, daftarJalan) {
    const graph = {};
    const petaLokasi = {};

    // Langkah 1: Siapkan daftar tetangga kosong [] untuk setiap lokasi,
    // sekaligus simpan lookup agar mencari koordinat berdasarkan id lebih cepat (O(1)).
    for (let i = 0; i < daftarLokasi.length; i++) {
        const lokasi = daftarLokasi[i];
        graph[lokasi.id] = [];
        petaLokasi[lokasi.id] = lokasi;
    }

    // Langkah 2: Masukkan setiap jalan ke kedua arah (karena jalan kampus dua arah).
    for (let i = 0; i < daftarJalan.length; i++) {
        const idA = daftarJalan[i][0];
        const idB = daftarJalan[i][1];

        const lokasiA = petaLokasi[idA];
        const lokasiB = petaLokasi[idB];

        // Lewati jika ada id yang tidak ditemukan agar tidak error
        if (!lokasiA || !lokasiB) {
            continue;
        }

        // Hitung panjang jalan otomatis dari koordinat kedua titik
        const jarak = hitungJarakMeter(lokasiA.lat, lokasiA.lng, lokasiB.lat, lokasiB.lng);

        // Tambahkan edge A -> B dan B -> A (undirected / dua arah)
        graph[idA].push({ ke: idB, jarak: jarak });
        graph[idB].push({ ke: idA, jarak: jarak });
    }

    return graph;
}

/**
 * 3. BREADTH-FIRST SEARCH (BFS)
 * Menelusuri graph secara melebar lapis demi lapis mulai dari node terdekat.
 * Menggunakan struktur data QUEUE (antrean FIFO: masuk di belakang, keluar di depan)
 * dengan array biasa dan method .shift().
 * Mengembalikan array berisi urutan id node yang dikunjungi.
 */
function bfs(graph, mulaiId) {
    if (!graph[mulaiId]) {
        return [];
    }

    const urutanKunjungan = [];
    const sudahDikunjungi = {}; // penanda agar node yang sama tidak masuk antrean berkali-kali
    const antrean = [];         // Queue

    // Masukkan titik awal ke antrean dan tandai sudah dikunjungi sejak awal
    // (menandai saat masuk antrean penting supaya tidak terjadi duplikasi di antrean)
    antrean.push(mulaiId);
    sudahDikunjungi[mulaiId] = true;

    while (antrean.length > 0) {
        // Ambil elemen paling depan dari antrean (FIFO)
        const nodeSekarang = antrean.shift();
        urutanKunjungan.push(nodeSekarang);

        // Cek semua tetangga langsung dari nodeSekarang
        const daftarTetangga = graph[nodeSekarang];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            // Hanya masukkan tetangga yang belum pernah dikunjungi
            if (!sudahDikunjungi[idTetangga]) {
                sudahDikunjungi[idTetangga] = true;
                antrean.push(idTetangga);
            }
        }
    }

    return urutanKunjungan;
}

/**
 * 4. DEPTH-FIRST SEARCH (DFS)
 * Menelusuri graph secara mendalam (menyelusuri satu cabang sampai mentok,
 * baru mundur/backtrack ke cabang lain).
 * Menggunakan REKURSI karena call stack fungsi otomatis berperan sebagai Stack.
 * Mengembalikan array berisi urutan id node yang dikunjungi.
 */
function dfs(graph, mulaiId) {
    if (!graph[mulaiId]) {
        return [];
    }

    const urutanKunjungan = [];
    const sudahDikunjungi = {};

    // Fungsi rekursif internal agar variabel sudahDikunjungi & urutanKunjungan tetap terjaga
    function telusuri(nodeId) {
        sudahDikunjungi[nodeId] = true;
        urutanKunjungan.push(nodeId);

        const daftarTetangga = graph[nodeId];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            if (!sudahDikunjungi[idTetangga]) {
                telusuri(idTetangga);
            }
        }
    }

    telusuri(mulaiId);
    return urutanKunjungan;
}

/**
 * 5. CEK KETERHUBUNGAN DENGAN BFS
 * Memastikan seluruh tujuan bisa dicapai dari titikAwal sebelum menghitung rute.
 * Mengapa memakai BFS? Karena BFS mengunjungi semua node yang terhubung ke titikAwal
 * tanpa memedulikan bobot jarak, sehingga cukup sekali jalan untuk mengecek semua tujuan.
 */
function semuaTerhubung(graph, titikAwal, daftarTujuan) {
    if (!graph[titikAwal]) {
        return false;
    }

    const nodeTerjangkau = bfs(graph, titikAwal);

    // Ubah hasil BFS menjadi objek lookup agar pengecekan setiap tujuan cepat
    const petaTerjangkau = {};
    for (let i = 0; i < nodeTerjangkau.length; i++) {
        petaTerjangkau[nodeTerjangkau[i]] = true;
    }

    for (let i = 0; i < daftarTujuan.length; i++) {
        const idTujuan = daftarTujuan[i];
        if (!petaTerjangkau[idTujuan]) {
            return false; // ada minimal satu tujuan yang terputus dari titik awal
        }
    }

    return true;
}

/**
 * 6. ALGORITMA DIJKSTRA (VERSI SEDERHANA TANPA HEAP)
 * Mencari jalur terpendek (berbobot jarak meter) dari satu titik asal ke satu titik tujuan.
 * Karena jumlah lokasi hanya 14 node, pencarian node dengan jarak terkecil
 * cukup memakai loop biasa (O(V^2)) yang jauh lebih mudah dipahami daripada Min-Heap.
 *
 * Mengembalikan { jarak, jalur } dengan jalur berupa array id dari asal sampai tujuan.
 */
function dijkstra(graph, asal, tujuan) {
    // Jika asal sama dengan tujuan, jaraknya 0 dan jalurnya hanya titik itu sendiri
    if (asal === tujuan) {
        return { jarak: 0, jalur: [asal] };
    }

    const jarak = {};      // jarak terpendek sementara dari asal ke tiap node
    const sebelumnya = {}; // mencatat "lewat node mana" untuk menyusun jalur mundur nanti
    const sudahDipilih = {}; // node yang jarak terpendeknya sudah final

    const semuaNode = Object.keys(graph);

    // Langkah 1: Inisialisasi semua jarak sebagai Infinity (tak hingga) dan belum punya pendahulu
    for (let i = 0; i < semuaNode.length; i++) {
        const idNode = semuaNode[i];
        jarak[idNode] = Infinity;
        sebelumnya[idNode] = null;
        sudahDipilih[idNode] = false;
    }

    // Jarak dari asal ke asal sendiri pasti 0
    jarak[asal] = 0;

    // Langkah 2: Ulangi maksimal sebanyak jumlah node
    for (let langkah = 0; langkah < semuaNode.length; langkah++) {
        // Cari node yang BELUM dipilih dengan nilai jarak terkecil menggunakan loop biasa
        let nodeTerkecil = null;
        let jarakTerkecil = Infinity;

        for (let i = 0; i < semuaNode.length; i++) {
            const idNode = semuaNode[i];
            if (!sudahDipilih[idNode] && jarak[idNode] < jarakTerkecil) {
                jarakTerkecil = jarak[idNode];
                nodeTerkecil = idNode;
            }
        }

        // Jika tidak ada lagi node yang bisa dijangkau, hentikan pencarian
        if (nodeTerkecil === null) {
            break;
        }

        // Jika node target sudah terpilih sebagai jarak terkecil, jawabannya sudah pasti optimal
        if (nodeTerkecil === tujuan) {
            break;
        }

        // Tandai node ini sudah final (tidak perlu dievaluasi lagi)
        sudahDipilih[nodeTerkecil] = true;

        // Langkah 3 (Relaksasi): Periksa semua tetangga dari nodeTerkecil.
        // Jika melewati nodeTerkecil menghasilkan jarak yang lebih pendek, perbarui catatannya.
        const daftarTetangga = graph[nodeTerkecil];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const tetangga = daftarTetangga[i];

            if (sudahDipilih[tetangga.ke]) {
                continue;
            }

            const jarakBaru = jarak[nodeTerkecil] + tetangga.jarak;
            if (jarakBaru < jarak[tetangga.ke]) {
                jarak[tetangga.ke] = jarakBaru;
                sebelumnya[tetangga.ke] = nodeTerkecil;
            }
        }
    }

    // Jika jarak tujuan tetap Infinity, berarti tujuan tidak bisa dicapai
    if (jarak[tujuan] === Infinity) {
        return { jarak: Infinity, jalur: [] };
    }

    // Langkah 4: Susun jalur secara mundur dari tujuan -> asal memakai catatan "sebelumnya"
    const jalurTerbalik = [];
    let penunjuk = tujuan;

    while (penunjuk !== null) {
        jalurTerbalik.push(penunjuk);
        penunjuk = sebelumnya[penunjuk];
    }

    // Balikkan urutannya agar menjadi asal -> ... -> tujuan
    const jalur = [];
    for (let i = jalurTerbalik.length - 1; i >= 0; i--) {
        jalur.push(jalurTerbalik[i]);
    }

    return {
        jarak: jarak[tujuan],
        jalur: jalur
    };
}

/**
 * 7. MODE WAJIB 1: RUTE SESUAI URUTAN INPUT
 * Tujuan dikunjungi persis sesuai urutan yang diklik pengguna.
 * Untuk setiap perpindahan (titikAwal -> tujuan1, tujuan1 -> tujuan2, dst.),
 * kita tetap menggunakan Dijkstra agar jalan yang ditempuh di peta adalah yang terpendek.
 */
function ruteSesuaiUrutan(graph, titikAwal, daftarTujuan) {
    const urutan = [titikAwal];
    const ruas = [];
    let total = 0;
    let posisiSekarang = titikAwal;

    for (let i = 0; i < daftarTujuan.length; i++) {
        const tujuanBerikutnya = daftarTujuan[i];
        const hasil = dijkstra(graph, posisiSekarang, tujuanBerikutnya);

        ruas.push({
            dari: posisiSekarang,
            ke: tujuanBerikutnya,
            jarak: hasil.jarak,
            jalur: hasil.jalur
        });

        total = total + hasil.jarak;
        urutan.push(tujuanBerikutnya);
        posisiSekarang = tujuanBerikutnya;
    }

    return {
        urutan: urutan,
        ruas: ruas,
        total: total
    };
}

/**
 * 8. MODE WAJIB 2: RUTE OTOMATIS (GREEDY / NEAREST NEIGHBOR)
 * Urutan input diabaikan. Dari posisi sekarang, algoritma selalu memilih tujuan
 * yang BELUM dikunjungi dengan jarak LEWAT JALAN (hasil Dijkstra) paling pendek.
 * Mengapa pakai jarak Dijkstra, bukan garis lurus?
 * Karena di kampus nyata orang berjalan mengikuti jalan yang ada, bukan menembus gedung.
 */
function ruteGreedy(graph, titikAwal, daftarTujuan) {
    const urutan = [titikAwal];
    const ruas = [];
    let total = 0;
    let posisiSekarang = titikAwal;

    // Salin daftar tujuan ke array baru agar array asli milik pengguna tidak ikut berubah
    const sisaTujuan = [];
    for (let i = 0; i < daftarTujuan.length; i++) {
        sisaTujuan.push(daftarTujuan[i]);
    }

    // Ulangi terus selama masih ada tujuan yang belum dikunjungi
    while (sisaTujuan.length > 0) {
        let indeksTerdekat = -1;
        let hasilTerdekat = null;

        // Bandingkan jarak lewat jalan dari posisiSekarang ke setiap sisa tujuan
        for (let i = 0; i < sisaTujuan.length; i++) {
            const kandidatTujuan = sisaTujuan[i];
            const hasil = dijkstra(graph, posisiSekarang, kandidatTujuan);

            if (hasilTerdekat === null || hasil.jarak < hasilTerdekat.jarak) {
                hasilTerdekat = hasil;
                indeksTerdekat = i;
            }
        }

        const tujuanTerpilih = sisaTujuan[indeksTerdekat];

        ruas.push({
            dari: posisiSekarang,
            ke: tujuanTerpilih,
            jarak: hasilTerdekat.jarak,
            jalur: hasilTerdekat.jalur
        });

        total = total + hasilTerdekat.jarak;
        urutan.push(tujuanTerpilih);

        // Pindah ke tujuan terpilih dan hapus dari daftar sisaTujuan
        posisiSekarang = tujuanTerpilih;
        sisaTujuan.splice(indeksTerdekat, 1);
    }

    return {
        urutan: urutan,
        ruas: ruas,
        total: total
    };
}
