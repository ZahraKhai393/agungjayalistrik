"""
setup_database.py
Skrip untuk membuat dan mengisi database SQL toko alat listrik Agung Jaya Listrik:
1. Menghasilkan file SQL murni: backend/database_schema.sql (untuk di-import ke phpMyAdmin / MySQL XAMPP)
2. Membuat database SQLite lokal: backend/agungjaya.db (bisa langsung dibuka & dilihat di VS Code)
3. Menghubungkan ke MySQL XAMPP jika MySQL sedang berjalan.
"""

import os
import sqlite3
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SQL_FILE_PATH = os.path.join(BASE_DIR, "database_schema.sql")
SQLITE_DB_PATH = os.path.join(BASE_DIR, "agungjaya.db")

print("=" * 65)
print("MEMBUAT DATABASE & DATASET SQL - AGUNG JAYA LISTRIK")
print("=" * 65)

# -------------------------------------------------------------
# 1. DEFINISI DATASET LENGKAP TOKO LISTRIK
# -------------------------------------------------------------

users_data = [
    (1, "admin", "admin123", "Administrator Toko", "admin"),
    (2, "kasir", "kasir123", "Staf Penjualan & Kasir", "kasir"),
    (3, "agung", "agung123", "Agung Praditya (Direktur)", "owner")
]

inventory_data = [
    (1, "KBL-001", "Kabel Supreme NYM 2x1.5mm (Roll 50m)", "Kabel", 45, 10, 310000, 385000, "roll", "Rak A-01"),
    (2, "KBL-002", "Kabel Supreme NYM 3x2.5mm (Roll 50m)", "Kabel", 30, 8, 550000, 680000, "roll", "Rak A-02"),
    (3, "KBL-003", "Kabel Eterna NYA 1.5mm (Roll 100m)", "Kabel", 50, 15, 235000, 295000, "roll", "Rak A-03"),
    (4, "KBL-004", "Kabel Eterna NYM 2x2.5mm (Roll 50m)", "Kabel", 35, 10, 435000, 540000, "roll", "Rak A-04"),
    (5, "KBL-005", "Kabel Jembo NYY 4x6mm (Per Meter)", "Kabel", 120, 25, 48000, 65000, "meter", "Gudang B"),
    (6, "MCB-001", "MCB Schneider Domae 1P 6A", "MCB & Breaker", 120, 20, 38000, 52000, "pcs", "Rak B-01"),
    (7, "MCB-002", "MCB Schneider Domae 1P 10A", "MCB & Breaker", 150, 20, 38000, 52000, "pcs", "Rak B-01"),
    (8, "MCB-003", "MCB Schneider Domae 1P 16A", "MCB & Breaker", 100, 20, 41000, 55000, "pcs", "Rak B-02"),
    (9, "MCB-004", "MCB Schneider Domae 1P 20A", "MCB & Breaker", 80, 15, 43000, 58000, "pcs", "Rak B-02"),
    (10, "MCB-005", "MCCB Schneider EZC100F 3P 100A", "MCB & Breaker", 12, 3, 675000, 850000, "pcs", "Rak B-05"),
    (11, "LMP-001", "Lampu Philips LED Bulb 12W Putih (Cool Daylight)", "Lampu", 200, 30, 31000, 42000, "pcs", "Rak C-01"),
    (12, "LMP-002", "Lampu Philips LED Bulb 18W Putih (Cool Daylight)", "Lampu", 150, 25, 47000, 62000, "pcs", "Rak C-01"),
    (13, "LMP-003", "Lampu Sorot LED Floodlight 50W IP65 Outdoor", "Lampu", 40, 10, 135000, 185000, "pcs", "Rak C-03"),
    (14, "LMP-004", "Downlight LED Philips 4 inch 9W Putih", "Lampu", 90, 20, 40000, 55000, "pcs", "Rak C-02"),
    (15, "AKS-001", "Saklar Single Panasonic Wide Series (WEJ 78029)", "Aksesoris", 180, 30, 17500, 24000, "pcs", "Rak D-01"),
    (16, "AKS-002", "Saklar Ganda Panasonic Wide Series", "Aksesoris", 160, 30, 28500, 38000, "pcs", "Rak D-01"),
    (17, "AKS-003", "Stop Kontak Panasonic Wide Series CP Arde", "Aksesoris", 220, 40, 20500, 28000, "pcs", "Rak D-02"),
    (18, "AKS-004", "Box MCB Outbow Presto 4 Grup Transparan", "Aksesoris", 65, 15, 24000, 35000, "pcs", "Rak D-03"),
    (19, "AKS-005", "Pipa Conduit Clipsal / EGA 20mm (Panjang 4m)", "Pipa & Conduit", 300, 50, 13000, 18000, "batang", "Gudang Pipa"),
    (20, "AKS-006", "Isolasi Listrik 3M Temflex 1700 Hitam", "Aksesoris", 250, 50, 6500, 9500, "roll", "Etalase Depan")
]

sph_data = [
    (1, "SPH-2024-001", "2024-01-10", "PT Citra Mandiri Teknik", "Kontraktor", "Jl. Salemba Raya No. 12, Jakarta Pusat", 18500000, 6, 5, 2, 2, 1, "Deal", None),
    (2, "SPH-2024-002", "2024-01-18", "Toko Listrik Terang Baru", "Toko Listrik", "Pasar Senen Blok III Lt. 1, Jakarta", 4200000, 4, 2, 7, 1, 0, "Deal", None),
    (3, "SPH-2024-003", "2024-01-25", "Bpk. H. Hendra (Proyek Ruko)", "Perorangan", "Jl. Rawasari Barat No. 45, Jakarta Pusat", 3800000, 3, 0, 1, 1, 0, "Deal", None),
    (4, "SPH-2024-004", "2024-02-04", "CV Surya Kencana Konstruksi", "Kontraktor", "Kawasan Industri Pulo Gadung, Jakarta Timur", 45000000, 14, 8, 14, 0, 0, "Batal", "Harga kompetitor distributor Glodok lebih murah 3%"),
    (5, "SPH-2024-005", "2024-02-12", "RSUD Cipta Sehat", "Instansi", "Jl. Raden Saleh No. 8, Jakarta Pusat", 14200000, 8, 2, 3, 2, 1, "Deal", None),
    (6, "SPH-2024-006", "2024-02-20", "CV Sinar Terang Abadi", "Kontraktor", "Rukan Mangga Dua Square, Jakarta Utara", 32400000, 12, 5, 3, 2, 1, "Deal", None),
    (7, "SPH-2024-007", "2024-03-05", "PT Wijaya Prima Elektrik", "Kontraktor", "Gedung Cyber 2 Lt. 15, Kuningan, Jakarta", 28000000, 9, 3, 18, 1, 0, "Batal", "Proyek instalasi ditunda oleh pemilik gedung"),
    (8, "SPH-2024-008", "2024-03-14", "Dinas Pekerjaan Umum & Tata Air", "Instansi", "Jl. Kebon Sirih No. 22, Jakarta Pusat", 24600000, 11, 0, 4, 3, 1, "Deal", None),
    (9, "SPH-2024-009", "2024-03-22", "Toko Abadi Jaya Lampu", "Toko Listrik", "Jl. Percetakan Negara No. 88, Jakarta Pusat", 6900000, 5, 8, 2, 1, 1, "Deal", None),
    (10, "SPH-2024-010", "2024-04-02", "Bpk. Agus Salim (Pabrik Biskuit)", "Perorangan", "Kawasan Pergudangan Pluit, Jakarta Utara", 9200000, 4, 0, 21, 0, 0, "Batal", "Customer memilih spesifikasi kabel lain"),
    (11, "SPH-2024-011", "2024-04-15", "TB Sumber Rezeki Material", "Toko Listrik", "Jl. Cempaka Putih Tengah, Jakarta Pusat", 11500000, 7, 7, 2, 2, 1, "Deal", None),
    (12, "SPH-2024-012", "2024-04-26", "Ibu Ratna (Renovasi Kos 2 Lt)", "Perorangan", "Jl. Paseban No. 34, Senen, Jakarta Pusat", 2450000, 2, 0, 1, 1, 0, "Deal", None),
    (13, "SPH-2024-013", "2024-05-08", "CV Makmur Sentosa", "Kontraktor", "Jl. Pramuka Raya No. 102, Jakarta Timur", 12300000, 5, 5, 3, 2, 1, "Deal", None),
    (14, "SPH-2024-014", "2024-05-18", "CV Jaya Abadi Listrik", "Kontraktor", "Jl. Kramat Raya No. 50, Jakarta Pusat", 16500000, 6, 5, 4, 1, 1, "Menunggu", None),
    (15, "SPH-2024-015", "2024-05-22", "PT Berkah Mandiri Properti", "Kontraktor", "Jl. Letjen Suprapto No. 18, Jakarta Pusat", 21000000, 8, 3, 2, 0, 0, "Menunggu", None)
]

invoice_data = [
    (1, "INV-2024-001", "SPH-2024-001", "2024-01-14", "2024-02-14", "PT Citra Mandiri Teknik", 18500000, "Lunas", "Transfer BCA"),
    (2, "INV-2024-002", "SPH-2024-002", "2024-01-20", "2024-02-04", "Toko Listrik Terang Baru", 4200000, "Lunas", "Tunai"),
    (3, "INV-2024-003", "SPH-2024-003", "2024-01-27", "2024-02-10", "Bpk. H. Hendra (Proyek Ruko)", 3800000, "Lunas", "Transfer Mandiri"),
    (4, "INV-2024-004", "SPH-2024-005", "2024-02-16", "2024-03-18", "RSUD Cipta Sehat", 14200000, "Lunas", "SP2D / Bank DKI"),
    (5, "INV-2024-005", "SPH-2024-006", "2024-02-24", "2024-03-26", "CV Sinar Terang Abadi", 32400000, "Lunas", "Transfer BCA"),
    (6, "INV-2024-006", "SPH-2024-008", "2024-03-18", "2024-04-18", "Dinas Pekerjaan Umum & Tata Air", 24600000, "Lunas", "SP2D / Bank DKI"),
    (7, "INV-2024-007", "SPH-2024-009", "2024-03-25", "2024-04-08", "Toko Abadi Jaya Lampu", 6900000, "Lunas", "Transfer BCA"),
    (8, "INV-2024-008", "SPH-2024-011", "2024-04-18", "2024-05-02", "TB Sumber Rezeki Material", 11500000, "Lunas", "Bilyet Giro"),
    (9, "INV-2024-009", "SPH-2024-012", "2024-04-28", "2024-05-12", "Ibu Ratna (Renovasi Kos 2 Lt)", 2450000, "Lunas", "Tunai"),
    (10, "INV-2024-010", "SPH-2024-013", "2024-05-11", "2024-06-11", "CV Makmur Sentosa", 12300000, "Belum Lunas", "Tempo 30 Hari")
]

pengeluaran_data = [
    (1, "2024-01-05", "Sewa Kios", "Sewa Kios Pasar Kenari Lama AKS Lt. 2 Bulan Januari", 3500000, "Kas Toko"),
    (2, "2024-01-25", "Gaji Karyawan", "Gaji 2 staf gudang & 1 kasir toko bulan Januari", 9000000, "Transfer BCA"),
    (3, "2024-01-28", "Operasional", "Listrik kios, IPL Pasar Kenari, & internet WiFi", 1250000, "Kas Toko"),
    (4, "2024-02-05", "Sewa Kios", "Sewa Kios Pasar Kenari Lama AKS Lt. 2 Bulan Februari", 3500000, "Kas Toko"),
    (5, "2024-02-15", "Transportasi", "Bensin mobil pick-up pengiriman kabel proyek Senayan", 450000, "Kas Toko"),
    (6, "2024-02-25", "Gaji Karyawan", "Gaji staf & kasir toko bulan Februari", 9000000, "Transfer BCA"),
    (7, "2024-03-05", "Sewa Kios", "Sewa Kios Pasar Kenari Lama AKS Lt. 2 Bulan Maret", 3500000, "Kas Toko"),
    (8, "2024-03-12", "Perlengkapan", "Belanja lakban cokelat, kardus packing, & plastik wrap", 380000, "Kas Toko"),
    (9, "2024-03-25", "Gaji Karyawan", "Gaji staf & kasir toko bulan Maret", 9000000, "Transfer BCA"),
    (10, "2024-04-05", "Sewa Kios", "Sewa Kios Pasar Kenari Lama AKS Lt. 2 Bulan April", 3500000, "Kas Toko"),
    (11, "2024-04-25", "Gaji Karyawan", "Gaji staf & kasir toko bulan April", 9000000, "Transfer BCA"),
    (12, "2024-05-05", "Sewa Kios", "Sewa Kios Pasar Kenari Lama AKS Lt. 2 Bulan Mei", 3500000, "Kas Toko")
]


# -------------------------------------------------------------
# 2. GENERATE FILE SQL MURNI (UNTUK PHPMYADMIN / MYSQL XAMPP)
# -------------------------------------------------------------

sql_content = f"""-- ============================================================
-- DATABASE SCHEMA & DUMMY DATA - AGUNG JAYA LISTRIK
-- Capstone Project / Skripsi Sistem Informasi Toko Alat Listrik
-- Lokasi Usaha: Pasar Kenari Lama AKS Lt.2 No.190 Jakarta Pusat
-- Tanggal Generate: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
-- ============================================================

CREATE DATABASE IF NOT EXISTS `agungjaya_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `agungjaya_db`;

-- 1. TABEL PENGGUNA SISTEM
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `nama_lengkap` VARCHAR(100) NOT NULL,
    `role` ENUM('admin', 'kasir', 'owner') DEFAULT 'kasir',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. TABEL INVENTORY / STOK BARANG
DROP TABLE IF EXISTS `inventory`;
CREATE TABLE `inventory` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `kode_barang` VARCHAR(30) NOT NULL UNIQUE,
    `nama_barang` VARCHAR(150) NOT NULL,
    `kategori` VARCHAR(50) NOT NULL,
    `stok` INT NOT NULL DEFAULT 0,
    `min_stok` INT NOT NULL DEFAULT 5,
    `harga_modal` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `harga_jual` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `satuan` VARCHAR(20) NOT NULL DEFAULT 'pcs',
    `lokasi_rak` VARCHAR(50) DEFAULT '-',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. TABEL SPH (SURAT PENAWARAN HARGA)
DROP TABLE IF EXISTS `sph`;
CREATE TABLE `sph` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `no_sph` VARCHAR(50) NOT NULL UNIQUE,
    `tanggal` DATE NOT NULL,
    `klien` VARCHAR(150) NOT NULL,
    `kategori_klien` ENUM('Kontraktor', 'Instansi', 'Toko Listrik', 'Perorangan') NOT NULL,
    `alamat` TEXT,
    `nilai_sph` DECIMAL(15, 2) NOT NULL,
    `jumlah_item` INT NOT NULL DEFAULT 1,
    `diskon_persen` INT DEFAULT 0,
    `lama_tunggu_hari` INT DEFAULT 1,
    `jumlah_followup` INT DEFAULT 0,
    `histori_repeat_order` TINYINT(1) DEFAULT 0,
    `status` ENUM('Menunggu', 'Deal', 'Batal') DEFAULT 'Menunggu',
    `alasan_batal` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. TABEL INVOICE / FAKTUR PENJUALAN
DROP TABLE IF EXISTS `invoice`;
CREATE TABLE `invoice` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `no_invoice` VARCHAR(50) NOT NULL UNIQUE,
    `no_sph_ref` VARCHAR(50) NULL,
    `tanggal` DATE NOT NULL,
    `jatuh_tempo` DATE NOT NULL,
    `klien` VARCHAR(150) NOT NULL,
    `total_tagihan` DECIMAL(15, 2) NOT NULL,
    `status_pembayaran` ENUM('Lunas', 'Belum Lunas') DEFAULT 'Belum Lunas',
    `metode_pembayaran` VARCHAR(50) DEFAULT 'Transfer Bank',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. TABEL PENGELUARAN OPERASIONAL TOKO
DROP TABLE IF EXISTS `pengeluaran`;
CREATE TABLE `pengeluaran` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `tanggal` DATE NOT NULL,
    `kategori` VARCHAR(50) NOT NULL,
    `keterangan` TEXT NOT NULL,
    `jumlah` DECIMAL(15, 2) NOT NULL,
    `sumber_dana` VARCHAR(50) DEFAULT 'Kas Toko',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- INSERT DUMMY DATA LENGKAP
-- ============================================================

-- Data Users
INSERT INTO `users` (`id`, `username`, `password`, `nama_lengkap`, `role`) VALUES
"""

# Tambah isi users
user_rows = [f"({u[0]}, '{u[1]}', '{u[2]}', '{u[3]}', '{u[4]}')" for u in users_data]
sql_content += ",\n".join(user_rows) + ";\n\n"

# Tambah isi inventory
sql_content += "INSERT INTO `inventory` (`id`, `kode_barang`, `nama_barang`, `kategori`, `stok`, `min_stok`, `harga_modal`, `harga_jual`, `satuan`, `lokasi_rak`) VALUES\n"
inv_rows = [f"({i[0]}, '{i[1]}', '{i[2]}', '{i[3]}', {i[4]}, {i[5]}, {i[6]}, {i[7]}, '{i[8]}', '{i[9]}')" for i in inventory_data]
sql_content += ",\n".join(inv_rows) + ";\n\n"

# Tambah isi SPH
sql_content += "INSERT INTO `sph` (`id`, `no_sph`, `tanggal`, `klien`, `kategori_klien`, `alamat`, `nilai_sph`, `jumlah_item`, `diskon_persen`, `lama_tunggu_hari`, `jumlah_followup`, `histori_repeat_order`, `status`, `alasan_batal`) VALUES\n"
sph_rows = []
for s in sph_data:
    alasan = f"'{s[13]}'" if s[13] else "NULL"
    sph_rows.append(f"({s[0]}, '{s[1]}', '{s[2]}', '{s[3]}', '{s[4]}', '{s[5]}', {s[6]}, {s[7]}, {s[8]}, {s[9]}, {s[10]}, {s[11]}, '{s[12]}', {alasan})")
sql_content += ",\n".join(sph_rows) + ";\n\n"

# Tambah isi Invoice
sql_content += "INSERT INTO `invoice` (`id`, `no_invoice`, `no_sph_ref`, `tanggal`, `jatuh_tempo`, `klien`, `total_tagihan`, `status_pembayaran`, `metode_pembayaran`) VALUES\n"
inv_f_rows = [f"({f[0]}, '{f[1]}', '{f[2]}', '{f[3]}', '{f[4]}', '{f[5]}', {f[6]}, '{f[7]}', '{f[8]}')" for f in invoice_data]
sql_content += ",\n".join(inv_f_rows) + ";\n\n"

# Tambah isi Pengeluaran
sql_content += "INSERT INTO `pengeluaran` (`id`, `tanggal`, `kategori`, `keterangan`, `jumlah`, `sumber_dana`) VALUES\n"
peng_rows = [f"({p[0]}, '{p[1]}', '{p[2]}', '{p[3]}', {p[4]}, '{p[5]}')" for p in pengeluaran_data]
sql_content += ",\n".join(peng_rows) + ";\n"

with open(SQL_FILE_PATH, "w", encoding="utf-8") as f:
    f.write(sql_content)

print(f"[OK] File SQL Schema & Data berhasil dibuat: {SQL_FILE_PATH}")


# -------------------------------------------------------------
# 3. BUAT DATABASE SQLITE (BISA DIBUKA LANGSUNG DI VS CODE)
# -------------------------------------------------------------

if os.path.exists(SQLITE_DB_PATH):
    try:
        os.remove(SQLITE_DB_PATH)
    except Exception:
        pass

conn = sqlite3.connect(SQLITE_DB_PATH)
cursor = conn.cursor()

# Skema SQLite
cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    nama_lengkap TEXT NOT NULL,
    role TEXT DEFAULT 'kasir',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kode_barang TEXT UNIQUE NOT NULL,
    nama_barang TEXT NOT NULL,
    kategori TEXT NOT NULL,
    stok INTEGER NOT NULL DEFAULT 0,
    min_stok INTEGER NOT NULL DEFAULT 5,
    harga_modal REAL NOT NULL DEFAULT 0,
    harga_jual REAL NOT NULL DEFAULT 0,
    satuan TEXT NOT NULL DEFAULT 'pcs',
    lokasi_rak TEXT DEFAULT '-',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS sph (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    no_sph TEXT UNIQUE NOT NULL,
    tanggal TEXT NOT NULL,
    klien TEXT NOT NULL,
    kategori_klien TEXT NOT NULL,
    alamat TEXT,
    nilai_sph REAL NOT NULL,
    jumlah_item INTEGER NOT NULL DEFAULT 1,
    diskon_persen INTEGER DEFAULT 0,
    lama_tunggu_hari INTEGER DEFAULT 1,
    jumlah_followup INTEGER DEFAULT 0,
    histori_repeat_order INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Menunggu',
    alasan_batal TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS invoice (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    no_invoice TEXT UNIQUE NOT NULL,
    no_sph_ref TEXT,
    tanggal TEXT NOT NULL,
    jatuh_tempo TEXT NOT NULL,
    klien TEXT NOT NULL,
    total_tagihan REAL NOT NULL,
    status_pembayaran TEXT DEFAULT 'Belum Lunas',
    metode_pembayaran TEXT DEFAULT 'Transfer Bank',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS pengeluaran (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tanggal TEXT NOT NULL,
    kategori TEXT NOT NULL,
    keterangan TEXT NOT NULL,
    jumlah REAL NOT NULL,
    sumber_dana TEXT DEFAULT 'Kas Toko',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""")

# Masukkan data ke SQLite
cursor.executemany("INSERT INTO users VALUES (?, ?, ?, ?, ?, datetime('now'))", [(u[0], u[1], u[2], u[3], u[4]) for u in users_data])
cursor.executemany("INSERT INTO inventory VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))", inventory_data)
cursor.executemany("INSERT INTO sph VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))", sph_data)
cursor.executemany("INSERT INTO invoice VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))", invoice_data)
cursor.executemany("INSERT INTO pengeluaran VALUES (?, ?, ?, ?, ?, ?, datetime('now'))", pengeluaran_data)

conn.commit()
conn.close()

print(f"[OK] Database SQLite berhasil dibuat: {SQLITE_DB_PATH}")
print(f"     -> Berisi tabel: users, inventory, sph, invoice, pengeluaran")
print("=" * 65)
