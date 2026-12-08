# Catatan Revisi — Desember 2026

## Tampilan
- Navigasi baru: sidebar kiri (Ringkasan / Penjualan / Pembelian & Operasional) + topbar berisi breadcrumb, status sinkron, dan tombol **Buat Dokumen**. Di HP sidebar menjadi menu geser.
- Navbar lama di setiap halaman dihapus. Sekarang semua halaman memakai `assets/ajl-core.js` + `assets/ajl.css`.
- Logo dipotong ulang (`assets/logo-ajl.png`, `assets/logo-mark.png`). File `logoAJL.png` asli berisi banyak ruang putih sehingga logonya tampak sangat kecil.
- Dashboard ditata ulang: kartu KPI, ringkasan penagihan, bilah status, dan grafik batang bertumpuk.
- Riwayat SPH: ada kolom **Nilai**, tombol aksi dibuat ringkas, dan urutan default **terbaru**.
- Riwayat Invoice: urutan terbaru dan tampilan **sisa tagihan**. Inventory: kolom **nilai persediaan** + total. Jadwal: tanggal dalam format Indonesia dengan label Hari ini / Mendatang / Lewat.

## Dokumen cetak (SPH, Invoice, PO, Surat Jalan)
- Kop surat sama di semua dokumen dan diambil dari satu sumber, yaitu `AJL.company` di `assets/ajl-core.js`.
- Ukuran A4, tabel memiliki baris **TOTAL** dan **terbilang**. Tombol Download PDF hanya mencetak dokumen, dan nama file mengikuti nomor dokumen.
- Invoice menampilkan status (badge), Ref. SPH, DP, dan sisa tagihan.
- Surat Jalan: kolom pengemudi tidak lagi berisi jenis kendaraan, dan kendaraan ditulis "Mobil Box · B 1234 XX".

## Perbaikan data
- Data contoh: semua **total = Σ(qty × harga)**. Sebelumnya 14 dari 15 SPH dan 7 dari 8 invoice tidak cocok, misalnya SPH tertulis Rp 45 jt padahal isi itemnya hanya Rp 41 jt.
- Item dan nilai invoice sekarang sama dengan SPH asalnya.
- Nomor dokumen berurutan **per bulan**, sesuai generator aplikasi. Contoh: 004/02 → 001/02, INV/010/05 → INV/001/05, dan urutan nomor SPH Nov 2026 kini mengikuti tanggal.
- Tanggal keputusan diisi, sehingga "rata-rata waktu keputusan" di dashboard bisa dihitung.
- `window.ajlRepairData()` memperbaiki data **yang sudah tersimpan** di browser/Supabase secara otomatis, hanya sekali. Data contoh lama yang belum diedit diganti versi benar, total dokumen dihitung ulang dari item, dan nomor SPH rujukan disesuaikan.
- "Terbitkan invoice langsung" dari Riwayat SPH sebelumnya mengambil nomor terbesar dari semua bulan (bisa menghasilkan INV/011/12). Sekarang nomornya berurutan per bulan, dan ada peringatan bila SPH sudah punya invoice.
- Laporan: "Laba/Rugi Bersih" diganti menjadi **Arus Kas Bersih**, karena angkanya adalah kas masuk − pengeluaran (belum termasuk HPP), jadi belum bisa disebut laba.

## Keamanan dasar (prototipe)
- Halaman aplikasi wajib login. Login hanya menerima akun demo (`agung@…` / `trisha@…`, sandi `admin123`). Sebelumnya sandi apa pun diterima.
- Tombol "Reset Data" (hapus seluruh SPH, ikut terhapus di Supabase) dihapus dari form SPH.
- Klaim "Enkripsi Sesi 256-bit" di halaman login dihapus karena tidak benar.

## Yang perlu diisi sendiri
- `assets/ajl-core.js` → `COMPANY.rekening`: nomor rekening di data lama (BCA 123-456-7890) adalah contoh. Ganti dengan rekening asli.
- Penandatangan dokumen ada di `COMPANY.penandatangan`. Saat ini SPH dan Invoice ditandatangani Direktur, sedangkan PO dan Surat Jalan oleh Admin.
