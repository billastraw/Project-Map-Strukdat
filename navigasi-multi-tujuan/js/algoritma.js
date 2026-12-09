/**Rumus Haversine memperhitungkan kelengkungan bumi agar jarak dalam meter jauh lebih akurat.
 */
function hitungJarakMeter(lat1, lng1, lat2, lng2) {
    const radiusBumiMeter = 6371000;

    const selisihLat = (lat2 - lat1) * (Math.PI / 180);
    const selisihLng = (lng2 - lng1) * (Math.PI / 180);

    const lat1Rad = lat1 * (Math.PI / 180);
    const lat2Rad = lat2 * (Math.PI / 180);

    const a =
        Math.sin(selisihLat / 2) * Math.sin(selisihLat / 2) +
        Math.cos(lat1Rad) * Math.cos(lat2Rad) *
        Math.sin(selisihLng / 2) * Math.sin(selisihLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(radiusBumiMeter * c);
}

function buatGraph(daftarLokasi, daftarJalan) {
    const graph = {};
    const petaLokasi = {};

    for (let i = 0; i < daftarLokasi.length; i++) {
        const lokasi = daftarLokasi[i];
        graph[lokasi.id] = [];
        petaLokasi[lokasi.id] = lokasi; //ini ambil dari data. karena lokasi dari
        //di atas jadi daftarLokasi[i] 
    }

    for (let i = 0; i < daftarJalan.length; i++) {
        const idA = daftarJalan[i][0];
        const idB = daftarJalan[i][1];

        const lokasiA = petaLokasi[idA];
        const lokasiB = petaLokasi[idB];

        if (!lokasiA || !lokasiB) {
            continue;
        }

        const jarak = hitungJarakMeter(lokasiA.lat, lokasiA.lng, lokasiB.lat, lokasiB.lng);

        graph[idA].push({ ke: idB, jarak: jarak });
        graph[idB].push({ ke: idA, jarak: jarak });
    }

    return graph;
}

function bfs(graph, mulaiId) {
    if (!graph[mulaiId]) {
        return [];
    }

    const urutanKunjungan = [];
    const sudahDikunjungi = {};
    const antrean = [];      

    antrean.push(mulaiId);
    sudahDikunjungi[mulaiId] = true;

    while (antrean.length > 0) {
        const nodeSekarang = antrean.shift();
        urutanKunjungan.push(nodeSekarang);

        const daftarTetangga = graph[nodeSekarang];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            if (!sudahDikunjungi[idTetangga]) {
                sudahDikunjungi[idTetangga] = true;
                antrean.push(idTetangga);
            }
        }
    }

    return urutanKunjungan;
}

function dfs(graph, mulaiId) {
    if (!graph[mulaiId]) {
        return [];
    }

    const urutanKunjungan = [];
    const sudahDikunjungi = {};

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

function semuaTerhubung(graph, titikAwal, daftarTujuan) {
    if (!graph[titikAwal]) {
        return false;
    }

    const nodeTerjangkau = bfs(graph, titikAwal);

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

function dijkstra(graph, asal, tujuan) {
    if (asal === tujuan) {
        return { jarak: 0, jalur: [asal] };
    }

    const jarak = {};
    const sebelumnya = {};
    const sudahDipilih = {};

    const semuaNode = Object.keys(graph);

    for (let i = 0; i < semuaNode.length; i++) {
        const idNode = semuaNode[i];
        jarak[idNode] = Infinity;
        sebelumnya[idNode] = null;
        sudahDipilih[idNode] = false;
    }

    jarak[asal] = 0;

    for (let langkah = 0; langkah < semuaNode.length; langkah++) {
        let nodeTerkecil = null;
        let jarakTerkecil = Infinity;

        for (let i = 0; i < semuaNode.length; i++) {
            const idNode = semuaNode[i];
            if (!sudahDipilih[idNode] && jarak[idNode] < jarakTerkecil) {
                jarakTerkecil = jarak[idNode];
                nodeTerkecil = idNode;
            }
        }

        if (nodeTerkecil === null) {
            break;
        }

        if (nodeTerkecil === tujuan) {
            break;
        }

        sudahDipilih[nodeTerkecil] = true;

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

    if (jarak[tujuan] === Infinity) {
        return { jarak: Infinity, jalur: [] };
    }

    const jalurTerbalik = [];
    let penunjuk = tujuan;

    while (penunjuk !== null) {
        jalurTerbalik.push(penunjuk);
        penunjuk = sebelumnya[penunjuk];
    }

    const jalur = [];
    for (let i = jalurTerbalik.length - 1; i >= 0; i--) {
        jalur.push(jalurTerbalik[i]);
    }

    return {
        jarak: jarak[tujuan],
        jalur: jalur
    };
}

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

function ruteGreedy(graph, titikAwal, daftarTujuan) {
    const urutan = [titikAwal];
    const ruas = [];
    let total = 0;
    let posisiSekarang = titikAwal;

    const sisaTujuan = [];
    for (let i = 0; i < daftarTujuan.length; i++) {
        sisaTujuan.push(daftarTujuan[i]);
    }

    while (sisaTujuan.length > 0) {
        let indeksTerdekat = -1;
        let hasilTerdekat = null;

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

        posisiSekarang = tujuanTerpilih;
        sisaTujuan.splice(indeksTerdekat, 1);
    }

    return {
        urutan: urutan,
        ruas: ruas,
        total: total
    };
}

function bangunTreeBfs(graph, mulaiId) {
    const urutanBfs = bfs(graph, mulaiId);
    if (urutanBfs.length === 0) {
        return null;
    }

    const rootId = urutanBfs[0];
    const nodes = {};

    nodes[rootId] = {
        id: rootId,
        parent: null,
        children: [],
        level: 0
    };

    for (let i = 0; i < urutanBfs.length; i++) {
        const idInduk = urutanBfs[i];
        const daftarTetangga = graph[idInduk];

        for (let j = 0; j < daftarTetangga.length; j++) {
            const idTetangga = daftarTetangga[j].ke;

            if (!nodes[idTetangga]) {
                nodes[idTetangga] = {
                    id: idTetangga,
                    parent: idInduk,
                    children: [],
                    level: nodes[idInduk].level + 1
                };
                nodes[idInduk].children.push(idTetangga);
            }
        }
    }

    return {
        rootId: rootId,
        nodes: nodes
    };
}
