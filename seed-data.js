/**
 * seed-data.js — PT Agung Jaya Listrik
 *
 * 1) Data contoh (SPH & Invoice) untuk browser/database yang masih kosong.
 *    Semua angka konsisten: total = jumlah (qty x harga) setiap item,
 *    invoice memakai item & nilai SPH asalnya, dan nomor dokumen berurutan
 *    per bulan (format NNN/BB/SPH/TTTT dan INV/NNN/BB/TTTT) sesuai generator nomor aplikasi.
 *
 * 2) window.ajlRepairData(): merapikan data yang sudah tersimpan (localStorage/Supabase):
 *    - menghitung ulang total dokumen dari daftar item,
 *    - memperbaiki data contoh versi lama (total tidak cocok & nomor loncat),
 *    - melengkapi tanggalISO dan tanggal keputusan SPH.
 *    Dipanggil otomatis saat halaman dibuka dan setelah sinkronisasi Supabase.
 */
(function () {
    const DEFAULT_SPH = [
    {
        "id": 1704860400000,
        "no": "001/01/SPH/2024",
        "perusahaan": "PT Citra Mandiri Teknik",
        "alamat": "Jl. Salemba Raya No. 12, Jakarta Pusat",
        "tanggal": "10 Jan 2024",
        "tanggalISO": "2024-01-10",
        "total": 18510000,
        "status": "Deal",
        "items": [
            {
                "nama": "Kabel Supreme NYM 3x2.5mm (Roll 50m)",
                "qty": 20,
                "harga": 680000,
                "satuan": "roll"
            },
            {
                "nama": "MCB Schneider Domae 1P 16A",
                "qty": 50,
                "harga": 55000,
                "satuan": "pcs"
            },
            {
                "nama": "Pipa Conduit Clipsal 20mm (4m)",
                "qty": 120,
                "harga": 18000,
                "satuan": "batang"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-01-11",
                "cara": "WhatsApp",
                "catatan": "Kirim dokumen SPH via WA ke Pak Budi",
                "berikutnya": "2024-01-12"
            },
            {
                "tanggal": "2024-01-12",
                "cara": "Telepon",
                "catatan": "Konfirmasi ketersediaan kabel Supreme, klien deal",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-01-12"
    },
    {
        "id": 1705551600000,
        "no": "002/01/SPH/2024",
        "perusahaan": "Toko Listrik Terang Baru",
        "alamat": "Pasar Senen Blok III Lt. 1, Jakarta Pusat",
        "tanggal": "18 Jan 2024",
        "tanggalISO": "2024-01-18",
        "total": 4200000,
        "status": "Deal",
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 12W Putih",
                "qty": 60,
                "harga": 42000,
                "satuan": "pcs"
            },
            {
                "nama": "Stop Kontak Panasonic Wide Series",
                "qty": 60,
                "harga": 28000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-01-19",
                "cara": "WhatsApp",
                "catatan": "Toko setuju harga retail grosir",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-01-19"
    },
    {
        "id": 1706156400000,
        "no": "003/01/SPH/2024",
        "perusahaan": "Bpk. H. Hendra (Proyek Ruko)",
        "alamat": "Jl. Rawasari Barat No. 45, Jakarta Pusat",
        "tanggal": "25 Jan 2024",
        "tanggalISO": "2024-01-25",
        "total": 3810000,
        "status": "Deal",
        "items": [
            {
                "nama": "Kabel Eterna NYM 2x2.5mm (Roll 50m)",
                "qty": 5,
                "harga": 540000,
                "satuan": "roll"
            },
            {
                "nama": "Box MCB Presto 4 Grup",
                "qty": 4,
                "harga": 35000,
                "satuan": "pcs"
            },
            {
                "nama": "MCB Schneider 1P 10A",
                "qty": 15,
                "harga": 52000,
                "satuan": "pcs"
            },
            {
                "nama": "Saklar Ganda Panasonic",
                "qty": 5,
                "harga": 38000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-01-26",
                "cara": "WhatsApp",
                "catatan": "Pak Hendra setuju, minta kirim segera",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-01-26"
    },
    {
        "id": 1707020400000,
        "no": "001/02/SPH/2024",
        "perusahaan": "CV Surya Kencana Konstruksi",
        "alamat": "Kawasan Industri Pulo Gadung, Jakarta Timur",
        "tanggal": "04 Feb 2024",
        "tanggalISO": "2024-02-04",
        "total": 41000000,
        "status": "Batal",
        "alasanBatal": "Harga kompetitor distributor Glodok lebih murah 3%",
        "items": [
            {
                "nama": "Kabel Jembo NYY 4x6mm (Per Meter)",
                "qty": 500,
                "harga": 65000,
                "satuan": "meter"
            },
            {
                "nama": "MCCB Schneider EZC100F 3P 100A",
                "qty": 10,
                "harga": 850000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-02-05",
                "cara": "WhatsApp",
                "catatan": "Penawaran masuk tahap evaluasi procurement",
                "berikutnya": "2024-02-08"
            },
            {
                "tanggal": "2024-02-08",
                "cara": "Telepon",
                "catatan": "Klien memilih supplier Glodok",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-02-08"
    },
    {
        "id": 1707711600000,
        "no": "002/02/SPH/2024",
        "perusahaan": "RSUD Cipta Sehat",
        "alamat": "Jl. Raden Saleh No. 8, Jakarta Pusat",
        "tanggal": "12 Feb 2024",
        "tanggalISO": "2024-02-12",
        "total": 11550000,
        "status": "Deal",
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 18W Putih",
                "qty": 100,
                "harga": 62000,
                "satuan": "pcs"
            },
            {
                "nama": "Downlight LED Philips 4 inch 9W",
                "qty": 80,
                "harga": 55000,
                "satuan": "pcs"
            },
            {
                "nama": "Isolasi Listrik 3M Temflex 1700",
                "qty": 100,
                "harga": 9500,
                "satuan": "roll"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-02-13",
                "cara": "WhatsApp",
                "catatan": "Bagian logistik RSUD menyetujui penawaran SP2D",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-02-13"
    },
    {
        "id": 1708402800000,
        "no": "003/02/SPH/2024",
        "perusahaan": "CV Sinar Terang Abadi",
        "alamat": "Rukan Mangga Dua Square, Jakarta Utara",
        "tanggal": "20 Feb 2024",
        "tanggalISO": "2024-02-20",
        "total": 30980000,
        "status": "Deal",
        "items": [
            {
                "nama": "Kabel Supreme NYM 3x2.5mm (Roll 50m)",
                "qty": 35,
                "harga": 680000,
                "satuan": "roll"
            },
            {
                "nama": "MCB Schneider 1P 20A",
                "qty": 60,
                "harga": 58000,
                "satuan": "pcs"
            },
            {
                "nama": "Lampu Sorot LED Floodlight 50W Outdoor",
                "qty": 20,
                "harga": 185000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-02-21",
                "cara": "Telepon",
                "catatan": "Negosiasi diskon 3%, disepakati Deal",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-02-21"
    },
    {
        "id": 1709612400000,
        "no": "001/03/SPH/2024",
        "perusahaan": "PT Wijaya Prima Elektrik",
        "alamat": "Gedung Cyber 2 Lt. 15, Kuningan, Jakarta Selatan",
        "tanggal": "05 Mar 2024",
        "tanggalISO": "2024-03-05",
        "total": 22000000,
        "status": "Batal",
        "alasanBatal": "Proyek instalasi gedung ditunda oleh pemilik gedung",
        "items": [
            {
                "nama": "Kabel Supreme NYM 2x1.5mm (Roll 50m)",
                "qty": 40,
                "harga": 385000,
                "satuan": "roll"
            },
            {
                "nama": "MCB Schneider 1P 16A",
                "qty": 120,
                "harga": 55000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-03-06",
                "cara": "WhatsApp",
                "catatan": "Menunggu persetujuan manajemen gedung",
                "berikutnya": "2024-03-15"
            },
            {
                "tanggal": "2024-03-15",
                "cara": "WhatsApp",
                "catatan": "Proyek resmi dibatalkan sementara",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-03-15"
    },
    {
        "id": 1710390000000,
        "no": "002/03/SPH/2024",
        "perusahaan": "Dinas Pekerjaan Umum & Tata Air",
        "alamat": "Jl. Kebon Sirih No. 22, Jakarta Pusat",
        "tanggal": "14 Mar 2024",
        "tanggalISO": "2024-03-14",
        "total": 22900000,
        "status": "Deal",
        "items": [
            {
                "nama": "Lampu Sorot LED Floodlight 50W Outdoor",
                "qty": 80,
                "harga": 185000,
                "satuan": "pcs"
            },
            {
                "nama": "Kabel Eterna NYM 2x2.5mm (Roll 50m)",
                "qty": 15,
                "harga": 540000,
                "satuan": "roll"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-03-15",
                "cara": "WhatsApp",
                "catatan": "Pengadaan anggaran triwulan I disetujui",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-03-15"
    },
    {
        "id": 1711081200000,
        "no": "003/03/SPH/2024",
        "perusahaan": "Toko Abadi Jaya Lampu",
        "alamat": "Jl. Percetakan Negara No. 88, Jakarta Pusat",
        "tanggal": "22 Mar 2024",
        "tanggalISO": "2024-03-22",
        "total": 6120000,
        "status": "Deal",
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 12W Putih",
                "qty": 100,
                "harga": 42000,
                "satuan": "pcs"
            },
            {
                "nama": "Saklar Single Panasonic Wide Series",
                "qty": 80,
                "harga": 24000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-03-23",
                "cara": "WhatsApp",
                "catatan": "Order rutin mingguan toko cabang",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-03-23"
    },
    {
        "id": 1712031600000,
        "no": "001/04/SPH/2024",
        "perusahaan": "Bpk. Agus Salim (Pabrik Biskuit)",
        "alamat": "Kawasan Pergudangan Pluit, Jakarta Utara",
        "tanggal": "02 Apr 2024",
        "tanggalISO": "2024-04-02",
        "total": 8240000,
        "status": "Batal",
        "alasanBatal": "Customer memilih spesifikasi kabel lain",
        "items": [
            {
                "nama": "Kabel Jembo NYY 4x6mm (Per Meter)",
                "qty": 100,
                "harga": 65000,
                "satuan": "meter"
            },
            {
                "nama": "MCB Schneider 1P 20A",
                "qty": 30,
                "harga": 58000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-04-03",
                "cara": "WhatsApp",
                "catatan": "Klien menanyakan opsi kabel tahan panas",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-04-03"
    },
    {
        "id": 1713154800000,
        "no": "002/04/SPH/2024",
        "perusahaan": "TB Sumber Rezeki Material",
        "alamat": "Jl. Cempaka Putih Tengah, Jakarta Pusat",
        "tanggal": "15 Apr 2024",
        "tanggalISO": "2024-04-15",
        "total": 10500000,
        "status": "Deal",
        "items": [
            {
                "nama": "Kabel Supreme NYM 2x1.5mm (Roll 50m)",
                "qty": 20,
                "harga": 385000,
                "satuan": "roll"
            },
            {
                "nama": "Stop Kontak Panasonic CP Arde",
                "qty": 100,
                "harga": 28000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-04-16",
                "cara": "Telepon",
                "catatan": "Konfirmasi pengiriman via kurir toko",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-04-16"
    },
    {
        "id": 1715142000000,
        "no": "001/05/SPH/2024",
        "perusahaan": "CV Makmur Sentosa",
        "alamat": "Jl. Pramuka Raya No. 102, Jakarta Timur",
        "tanggal": "08 Mei 2024",
        "tanggalISO": "2024-05-08",
        "total": 9750000,
        "status": "Deal",
        "items": [
            {
                "nama": "MCB Schneider 1P 10A",
                "qty": 100,
                "harga": 52000,
                "satuan": "pcs"
            },
            {
                "nama": "Pipa Conduit Clipsal 20mm (4m)",
                "qty": 200,
                "harga": 18000,
                "satuan": "batang"
            },
            {
                "nama": "Isolasi Listrik 3M Temflex 1700",
                "qty": 100,
                "harga": 9500,
                "satuan": "roll"
            }
        ],
        "followups": [
            {
                "tanggal": "2024-05-09",
                "cara": "WhatsApp",
                "catatan": "Klien setuju pembayaran tempo 30 hari",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2024-05-09"
    },
    {
        "id": 1795417200000,
        "no": "003/11/SPH/2026",
        "perusahaan": "PT. Hutama Mulya Jaya",
        "alamat": "Kawasan Industri Pulo Gadung, Jakarta Timur",
        "tanggal": "23 Nov 2026",
        "tanggalISO": "2026-11-23",
        "total": 13840000,
        "status": "Menunggu",
        "items": [
            {
                "nama": "Kabel Supreme NYM 3x2.5mm (Roll 50m)",
                "qty": 15,
                "harga": 680000,
                "satuan": "roll"
            },
            {
                "nama": "MCB Schneider 1P 16A",
                "qty": 40,
                "harga": 55000,
                "satuan": "pcs"
            },
            {
                "nama": "Pipa Conduit Clipsal 20mm (4m)",
                "qty": 80,
                "harga": 18000,
                "satuan": "batang"
            }
        ],
        "followups": []
    },
    {
        "id": 1795420800000,
        "no": "002/11/SPH/2026",
        "perusahaan": "PT. Hutama Karya",
        "alamat": "Jl. MT Haryono Kav. 8, Cawang, Jakarta Timur",
        "tanggal": "18 Nov 2026",
        "tanggalISO": "2026-11-18",
        "total": 24600000,
        "status": "Batal",
        "alasanBatal": "Spesifikasi teknis proyek beralih ke merek lain",
        "items": [
            {
                "nama": "Kabel Jembo NYY 4x6mm (Per Meter)",
                "qty": 300,
                "harga": 65000,
                "satuan": "meter"
            },
            {
                "nama": "MCCB Schneider EZC100F 3P 100A",
                "qty": 6,
                "harga": 850000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2026-11-19",
                "cara": "Telepon",
                "catatan": "Klien konfirmasi pembatalan proyek",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2026-11-19"
    },
    {
        "id": 1795424400000,
        "no": "001/11/SPH/2026",
        "perusahaan": "PT. Rifan Jaya Mandiri",
        "alamat": "Ruko Cempaka Mas Blok D-15, Jakarta Pusat",
        "tanggal": "16 Nov 2026",
        "tanggalISO": "2026-11-16",
        "total": 8260000,
        "status": "Deal",
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 18W Putih",
                "qty": 80,
                "harga": 62000,
                "satuan": "pcs"
            },
            {
                "nama": "Saklar Ganda Panasonic",
                "qty": 50,
                "harga": 38000,
                "satuan": "pcs"
            },
            {
                "nama": "Stop Kontak Panasonic CP Arde",
                "qty": 50,
                "harga": 28000,
                "satuan": "pcs"
            }
        ],
        "followups": [
            {
                "tanggal": "2026-11-17",
                "cara": "WhatsApp",
                "catatan": "PO pelanggan diterima, penawaran disetujui",
                "berikutnya": ""
            }
        ],
        "tanggalKeputusan": "2026-11-17"
    }
];

    const DEFAULT_INVOICE = [
    {
        "id": 1705206000000,
        "no": "INV/001/01/2024",
        "noSPH": "001/01/SPH/2024",
        "perusahaan": "PT Citra Mandiri Teknik",
        "alamat": "Jl. Salemba Raya No. 12, Jakarta Pusat",
        "tanggal": "14 Jan 2024",
        "tanggalISO": "2024-01-14",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 18510000,
        "items": [
            {
                "nama": "Kabel Supreme NYM 3x2.5mm (Roll 50m)",
                "qty": 20,
                "harga": 680000,
                "satuan": "roll"
            },
            {
                "nama": "MCB Schneider Domae 1P 16A",
                "qty": 50,
                "harga": 55000,
                "satuan": "pcs"
            },
            {
                "nama": "Pipa Conduit Clipsal 20mm (4m)",
                "qty": 120,
                "harga": 18000,
                "satuan": "batang"
            }
        ],
        "sphId": 1704860400000
    },
    {
        "id": 1705724400000,
        "no": "INV/002/01/2024",
        "noSPH": "002/01/SPH/2024",
        "perusahaan": "Toko Listrik Terang Baru",
        "alamat": "Pasar Senen Blok III Lt. 1, Jakarta Pusat",
        "tanggal": "20 Jan 2024",
        "tanggalISO": "2024-01-20",
        "bank": "Tunai / Kasir",
        "status": "Lunas",
        "dp": 0,
        "total": 4200000,
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 12W Putih",
                "qty": 60,
                "harga": 42000,
                "satuan": "pcs"
            },
            {
                "nama": "Stop Kontak Panasonic Wide Series",
                "qty": 60,
                "harga": 28000,
                "satuan": "pcs"
            }
        ],
        "sphId": 1705551600000
    },
    {
        "id": 1706329200000,
        "no": "INV/003/01/2024",
        "noSPH": "003/01/SPH/2024",
        "perusahaan": "Bpk. H. Hendra (Proyek Ruko)",
        "alamat": "Jl. Rawasari Barat No. 45, Jakarta Pusat",
        "tanggal": "27 Jan 2024",
        "tanggalISO": "2024-01-27",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 3810000,
        "items": [
            {
                "nama": "Kabel Eterna NYM 2x2.5mm (Roll 50m)",
                "qty": 5,
                "harga": 540000,
                "satuan": "roll"
            },
            {
                "nama": "Box MCB Presto 4 Grup",
                "qty": 4,
                "harga": 35000,
                "satuan": "pcs"
            },
            {
                "nama": "MCB Schneider 1P 10A",
                "qty": 15,
                "harga": 52000,
                "satuan": "pcs"
            },
            {
                "nama": "Saklar Ganda Panasonic",
                "qty": 5,
                "harga": 38000,
                "satuan": "pcs"
            }
        ],
        "sphId": 1706156400000
    },
    {
        "id": 1708057200000,
        "no": "INV/001/02/2024",
        "noSPH": "002/02/SPH/2024",
        "perusahaan": "RSUD Cipta Sehat",
        "alamat": "Jl. Raden Saleh No. 8, Jakarta Pusat",
        "tanggal": "16 Feb 2024",
        "tanggalISO": "2024-02-16",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 11550000,
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 18W Putih",
                "qty": 100,
                "harga": 62000,
                "satuan": "pcs"
            },
            {
                "nama": "Downlight LED Philips 4 inch 9W",
                "qty": 80,
                "harga": 55000,
                "satuan": "pcs"
            },
            {
                "nama": "Isolasi Listrik 3M Temflex 1700",
                "qty": 100,
                "harga": 9500,
                "satuan": "roll"
            }
        ],
        "sphId": 1707711600000
    },
    {
        "id": 1708748400000,
        "no": "INV/002/02/2024",
        "noSPH": "003/02/SPH/2024",
        "perusahaan": "CV Sinar Terang Abadi",
        "alamat": "Rukan Mangga Dua Square, Jakarta Utara",
        "tanggal": "24 Feb 2024",
        "tanggalISO": "2024-02-24",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 30980000,
        "items": [
            {
                "nama": "Kabel Supreme NYM 3x2.5mm (Roll 50m)",
                "qty": 35,
                "harga": 680000,
                "satuan": "roll"
            },
            {
                "nama": "MCB Schneider 1P 20A",
                "qty": 60,
                "harga": 58000,
                "satuan": "pcs"
            },
            {
                "nama": "Lampu Sorot LED Floodlight 50W Outdoor",
                "qty": 20,
                "harga": 185000,
                "satuan": "pcs"
            }
        ],
        "sphId": 1708402800000
    },
    {
        "id": 1710735600000,
        "no": "INV/001/03/2024",
        "noSPH": "002/03/SPH/2024",
        "perusahaan": "Dinas Pekerjaan Umum & Tata Air",
        "alamat": "Jl. Kebon Sirih No. 22, Jakarta Pusat",
        "tanggal": "18 Mar 2024",
        "tanggalISO": "2024-03-18",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 22900000,
        "items": [
            {
                "nama": "Lampu Sorot LED Floodlight 50W Outdoor",
                "qty": 80,
                "harga": 185000,
                "satuan": "pcs"
            },
            {
                "nama": "Kabel Eterna NYM 2x2.5mm (Roll 50m)",
                "qty": 15,
                "harga": 540000,
                "satuan": "roll"
            }
        ],
        "sphId": 1710390000000
    },
    {
        "id": 1711299600001,
        "no": "INV/002/03/2024",
        "noSPH": "003/03/SPH/2024",
        "perusahaan": "Toko Abadi Jaya Lampu",
        "alamat": "Jl. Percetakan Negara No. 88, Jakarta Pusat",
        "tanggal": "25 Mar 2024",
        "tanggalISO": "2024-03-25",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 6120000,
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 12W Putih",
                "qty": 100,
                "harga": 42000,
                "satuan": "pcs"
            },
            {
                "nama": "Saklar Single Panasonic Wide Series",
                "qty": 80,
                "harga": 24000,
                "satuan": "pcs"
            }
        ],
        "sphId": 1711081200000
    },
    {
        "id": 1713373200001,
        "no": "INV/001/04/2024",
        "noSPH": "002/04/SPH/2024",
        "perusahaan": "TB Sumber Rezeki Material",
        "alamat": "Jl. Cempaka Putih Tengah, Jakarta Pusat",
        "tanggal": "18 Apr 2024",
        "tanggalISO": "2024-04-18",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 10500000,
        "items": [
            {
                "nama": "Kabel Supreme NYM 2x1.5mm (Roll 50m)",
                "qty": 20,
                "harga": 385000,
                "satuan": "roll"
            },
            {
                "nama": "Stop Kontak Panasonic CP Arde",
                "qty": 100,
                "harga": 28000,
                "satuan": "pcs"
            }
        ],
        "sphId": 1713154800000
    },
    {
        "id": 1715401200000,
        "no": "INV/001/05/2024",
        "noSPH": "001/05/SPH/2024",
        "perusahaan": "CV Makmur Sentosa",
        "alamat": "Jl. Pramuka Raya No. 102, Jakarta Timur",
        "tanggal": "11 Mei 2024",
        "tanggalISO": "2024-05-11",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Belum Lunas",
        "dp": 0,
        "total": 9750000,
        "items": [
            {
                "nama": "MCB Schneider 1P 10A",
                "qty": 100,
                "harga": 52000,
                "satuan": "pcs"
            },
            {
                "nama": "Pipa Conduit Clipsal 20mm (4m)",
                "qty": 200,
                "harga": 18000,
                "satuan": "batang"
            },
            {
                "nama": "Isolasi Listrik 3M Temflex 1700",
                "qty": 100,
                "harga": 9500,
                "satuan": "roll"
            }
        ],
        "sphId": 1715142000000
    },
    {
        "id": 1795428000000,
        "no": "INV/001/11/2026",
        "noSPH": "001/11/SPH/2026",
        "perusahaan": "PT. Rifan Jaya Mandiri",
        "alamat": "Ruko Cempaka Mas Blok D-15, Jakarta Pusat",
        "tanggal": "17 Nov 2026",
        "tanggalISO": "2026-11-17",
        "bank": "BCA 123-456-7890 a.n. PT Agung Jaya Listrik",
        "status": "Lunas",
        "dp": 0,
        "total": 8260000,
        "items": [
            {
                "nama": "Lampu Philips LED Bulb 18W Putih",
                "qty": 80,
                "harga": 62000,
                "satuan": "pcs"
            },
            {
                "nama": "Saklar Ganda Panasonic",
                "qty": 50,
                "harga": 38000,
                "satuan": "pcs"
            },
            {
                "nama": "Stop Kontak Panasonic CP Arde",
                "qty": 50,
                "harga": 28000,
                "satuan": "pcs"
            }
        ],
        "sphId": 1795424400000
    }
];

    // Sidik data contoh versi lama: id -> [nomor, total, tanggalISO] (untuk perbaikan sekali jalan)
    const SEED_LAMA = {"sph": {"1704860400000": ["001/01/SPH/2024", 18500000, "2024-01-10"], "1705551600000": ["002/01/SPH/2024", 4200000, "2024-01-18"], "1706156400000": ["003/01/SPH/2024", 3800000, "2024-01-25"], "1707020400000": ["004/02/SPH/2024", 45000000, "2024-02-04"], "1707711600000": ["005/02/SPH/2024", 14200000, "2024-02-12"], "1708402800000": ["006/02/SPH/2024", 32400000, "2024-02-20"], "1709612400000": ["007/03/SPH/2024", 28000000, "2024-03-05"], "1710390000000": ["008/03/SPH/2024", 24600000, "2024-03-14"], "1711081200000": ["009/03/SPH/2024", 6900000, "2024-03-22"], "1712031600000": ["010/04/SPH/2024", 9200000, "2024-04-02"], "1713154800000": ["011/04/SPH/2024", 11500000, "2024-04-15"], "1715142000000": ["013/05/SPH/2024", 12300000, "2024-05-08"], "1795417200000": ["001/11/SPH/2026", 15400000, "2026-11-23"], "1795420800000": ["002/11/SPH/2026", 26800000, "2026-11-18"], "1795424400000": ["003/11/SPH/2026", 8900000, "2026-11-16"]}, "inv": {"1705206000000": ["INV/001/01/2024", 18500000, "2024-01-14"], "1705724400000": ["INV/002/01/2024", 4200000, "2024-01-20"], "1706329200000": ["INV/003/01/2024", 3800000, "2024-01-27"], "1708057200000": ["INV/004/02/2024", 14200000, "2024-02-16"], "1708748400000": ["INV/005/02/2024", 32400000, "2024-02-24"], "1710735600000": ["INV/006/03/2024", 24600000, "2024-03-18"], "1715401200000": ["INV/010/05/2024", 12300000, "2024-05-11"], "1795428000000": ["INV/001/11/2026", 8900000, "2026-11-17"]}};
    const PETA_NOMOR_SPH = {"001/01/SPH/2024": "001/01/SPH/2024", "002/01/SPH/2024": "002/01/SPH/2024", "003/01/SPH/2024": "003/01/SPH/2024", "004/02/SPH/2024": "001/02/SPH/2024", "005/02/SPH/2024": "002/02/SPH/2024", "006/02/SPH/2024": "003/02/SPH/2024", "007/03/SPH/2024": "001/03/SPH/2024", "008/03/SPH/2024": "002/03/SPH/2024", "009/03/SPH/2024": "003/03/SPH/2024", "010/04/SPH/2024": "001/04/SPH/2024", "011/04/SPH/2024": "002/04/SPH/2024", "013/05/SPH/2024": "001/05/SPH/2024", "003/11/SPH/2026": "001/11/SPH/2026", "002/11/SPH/2026": "002/11/SPH/2026", "001/11/SPH/2026": "003/11/SPH/2026"};
    const ID_INVOICE_BARU = [1711299600001, 1713373200001];

    const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const PETA_BULAN = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5, jul: 6, agu: 7, agt: 7, ags: 7, aug: 7, sep: 8, okt: 9, oct: 9, nov: 10, des: 11, dec: 11 };

    function baca(k) { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : null; } catch (e) { return null; } }
    function tulis(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
    function salin(o) { return JSON.parse(JSON.stringify(o)); }
    function keISO(str) {
        if (!str) return '';
        str = String(str).trim();
        let m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (m) return m[1] + '-' + m[2] + '-' + m[3];
        m = str.match(/(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/);
        if (m) {
            const b = PETA_BULAN[m[2].slice(0, 3).toLowerCase()];
            if (b !== undefined) return m[3] + '-' + String(b + 1).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
        }
        m = str.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
        if (m) return m[3] + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
        return '';
    }
    function totalItem(items) {
        return (items || []).reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.harga) || 0), 0);
    }
    function itemBerharga(items) {
        return Array.isArray(items) && items.length > 0 && items.some(i => Number(i.harga) > 0);
    }

    // Samakan nomor SPH rujukan: utamakan sphId, jika tidak ada pakai peta nomor lama -> baru
    function sinkronNoSPH(x, sphNow) {
        if (x.sphId) {
            const s = sphNow.find(s => s.id === x.sphId);
            if (s && s.no !== x.noSPH) { x.noSPH = s.no; return true; }
            return false;
        }
        if (x.noSPH && PETA_NOMOR_SPH[x.noSPH] && !sphNow.some(s => s.no === x.noSPH)) { x.noSPH = PETA_NOMOR_SPH[x.noSPH]; return true; }
        return false;
    }

    // ===== Isi data contoh bila masih kosong =====
    if (!(baca('data_sph') || []).length) tulis('data_sph', salin(DEFAULT_SPH));
    if (!(baca('data_invoice') || []).length) tulis('data_invoice', salin(DEFAULT_INVOICE));

    // ===== Perbaikan data tersimpan =====
    window.ajlRepairData = function () {
        let berubah = false;
        const sph = baca('data_sph');
        const inv = baca('data_invoice');

        if (sph) {
            let ubah = false;
            sph.forEach((s, idx) => {
                const lama = SEED_LAMA.sph[String(s.id)];
                const benar = DEFAULT_SPH.find(x => x.id === s.id);
                // Data contoh versi lama yang belum pernah diedit pengguna -> ganti versi benar
                if (lama && benar && s.no === lama[0] && Number(s.total) === lama[1] && s.tanggalISO === lama[2]) {
                    const tetap = { status: s.status, followups: s.followups, alasanBatal: s.alasanBatal, tanggalKeputusan: s.tanggalKeputusan };
                    sph[idx] = Object.assign(salin(benar), s.status !== benar.status ? tetap : {});
                    ubah = true;
                    return;
                }
                if (!s.tanggalISO) { const iso = keISO(s.tanggal); if (iso) { s.tanggalISO = iso; ubah = true; } }
                if (itemBerharga(s.items)) {
                    const t = totalItem(s.items);
                    if (Number(s.total) !== t) { s.total = t; ubah = true; }
                }
                if ((s.status === 'Deal' || s.status === 'Batal') && !s.tanggalKeputusan) {
                    const f = (s.followups || []).map(x => keISO(x.tanggal)).filter(Boolean).sort();
                    s.tanggalKeputusan = f.length ? f[f.length - 1] : (s.tanggalISO || '');
                    if (s.tanggalKeputusan) ubah = true;
                }
            });
            if (ubah) { tulis('data_sph', sph); berubah = true; }
        }

        if (inv) {
            let ubah = false;
            const sphNow = baca('data_sph') || [];
            inv.forEach((i, idx) => {
                const lama = SEED_LAMA.inv[String(i.id)];
                const benar = DEFAULT_INVOICE.find(x => x.id === i.id);
                if (lama && benar && i.no === lama[0] && Number(i.total) === lama[1] && i.tanggalISO === lama[2]) {
                    inv[idx] = Object.assign(salin(benar), { status: i.status, dp: i.dp || 0 });
                    ubah = true;
                    return;
                }
                if (sinkronNoSPH(i, sphNow)) ubah = true;
                if (!i.tanggalISO) { const iso = keISO(i.tanggal); if (iso) { i.tanggalISO = iso; ubah = true; } }
                if (itemBerharga(i.items)) {
                    const t = totalItem(i.items);
                    if (Number(i.total) !== t) { i.total = t; ubah = true; }
                }
                const dp = Number(i.dp) || 0;
                if (dp > (Number(i.total) || 0)) { i.dp = Number(i.total) || 0; ubah = true; }
            });
            // Invoice contoh yang sebelumnya belum ada (deal tanpa invoice) - ditambahkan sekali saja
            if (!localStorage.getItem('ajl_seed_v2')) {
                ID_INVOICE_BARU.forEach(id => {
                    const baru = DEFAULT_INVOICE.find(x => x.id === id);
                    if (!baru || inv.some(x => x.id === id || x.noSPH === baru.noSPH)) return;
                    if (!sphNow.some(s => s.id === baru.sphId)) return;
                    if (inv.some(x => x.no === baru.no)) return;
                    inv.push(salin(baru));
                    ubah = true;
                });
            }
            if (ubah) { tulis('data_invoice', inv); berubah = true; }
        }

        // Dokumen lain yang merujuk nomor SPH contoh versi lama
        ['data_surat_jalan', 'data_po'].forEach(k => {
            const arr = baca(k);
            if (!arr) return;
            const sphNow = baca('data_sph') || [];
            let ubah = false;
            arr.forEach(x => {
                if (sinkronNoSPH(x, sphNow)) ubah = true;
                if (!x.tanggalISO && x.tanggal) { const iso = keISO(x.tanggal); if (iso) { x.tanggalISO = iso; ubah = true; } }
                if (k === 'data_po' && itemBerharga(x.items)) {
                    const t = totalItem(x.items);
                    if (Number(x.total) !== t) { x.total = t; ubah = true; }
                }
            });
            if (ubah) { tulis(k, arr); berubah = true; }
        });

        localStorage.setItem('ajl_seed_v2', '1');
        return berubah;
    };

    try { window.ajlRepairData(); } catch (e) { console.warn('[AJL] Perbaikan data gagal:', e); }

    // Kembalikan seluruh SPH & Invoice ke data contoh (dipakai saat demo)
    window.resetDataBawaanToko = function () {
        tulis('data_sph', salin(DEFAULT_SPH));
        tulis('data_invoice', salin(DEFAULT_INVOICE));
        window.location.reload();
    };
})();
