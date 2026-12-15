# Backend Machine Learning - Agung Jaya Listrik

Modul backend ini dibangun khusus untuk memenuhi kebutuhan Capstone Project / Skripsi:
**Sistem Prediksi Peluang Persetujuan Penawaran Harga (SPH: Deal vs Batal) Berbasis Machine Learning**.

---

## 1. Struktur Folder

```
backend/
├── dataset_sph.csv       <- Dataset simulasi 250 SPH (bukan data asli perusahaan; pemisah ';')
├── requirements.txt      <- Library Python yang dibutuhkan
├── train_model.py        <- Skrip training & evaluasi model (Random Forest & Logistic Regression)
├── model_sph.pkl         <- Model Machine Learning terlatih siap pakai (pipeline Scikit-Learn)
├── app.py                <- REST API Server (Flask) penyedia endpoint /api/predict
└── README.md             <- Panduan penggunaan & materi Bab 4 skripsi
```

---

## 2. Cara Menjalankan Backend

Buka terminal di root proyek, lalu jalankan:

### Langkah 0: Instal library (sekali saja)
```bash
pip install -r backend/requirements.txt
```
*scikit-learn dikunci di versi 1.6.1 karena `model_sph.pkl` disimpan dengan versi itu.*

### Langkah 1: Melatih Ulang Model (Jika dataset diubah/ditambah)
```bash
python backend/train_model.py
```
*Output akan menampilkan akurasi model, Precision, Recall, F1-Score, dan Confusion Matrix.*

### Langkah 2: Menyalakan Server API Backend
```bash
python backend/app.py
```
Server akan aktif di: `http://127.0.0.1:5000`

---

## 3. Integrasi Frontend

Halaman web yang sudah terintegrasi langsung dengan API ini:
- **[riwayat-sph.html](../riwayat-sph.html)**: tombol ikon grafik **"Prediksi peluang deal"** pada SPH berstatus *Menunggu*. Tombol ini mengirim 8 fitur SPH ke `POST /api/predict` dan menampilkan peluang Deal/Batal, tingkat prioritas, dan rekomendasi.

> **Catatan Fleksibilitas:**
> Jika server Python sedang tidak aktif, website tetap berjalan memakai *fallback* aturan sederhana. Pada kondisi ini modal menampilkan **"Metode: Aturan sederhana"** beserta peringatan, sehingga tidak tertukar dengan hasil Random Forest. Begitu `python backend/app.py` dijalankan, modal menampilkan **"Metode: Random Forest · akurasi 76%"**.
>
> Server berjalan di `127.0.0.1` (laptop sendiri). Versi website di Vercel hanya memakai Random Forest jika dibuka di laptop yang sedang menjalankan `app.py`.

---

## 4. Materi untuk Laporan Skripsi / Capstone (Bab 4)

- **Algoritma Utama:** Random Forest Classifier (`n_estimators=100`, `max_depth=6`)
- **Algoritma Pembanding:** Logistic Regression
- **Fitur Input ($X$):**
  1. `kategori_klien` (Kontraktor, Instansi, Toko Listrik, Perorangan)
  2. `nilai_sph` (Nominal rupiah penawaran)
  3. `jumlah_item` (Banyaknya jenis material listrik)
  4. `total_qty` (Total kuantitas barang)
  5. `diskon_persen` (Persentase potongan harga)
  6. `lama_tunggu_hari` (Hari sejak penawaran dibuat)
  7. `jumlah_followup` (Frekuensi follow-up yang dilakukan)
  8. `histori_repeat_order` (Apakah klien pernah bertransaksi sebelumnya)
- **Target ($Y$):** `status_sph` (Deal = 1, Batal = 0)
- **Pembagian data:** 80% latih (200 SPH), 20% uji (50 SPH), stratified, `random_state=42`
- **Hasil evaluasi pada data uji (dari `train_model.py`):**

| Model | Akurasi | Precision Deal | Recall Deal | Recall Batal |
|---|---|---|---|---|
| Random Forest | 76,0% | 0,750 | 0,900 | 0,550 |
| Logistic Regression | 72,0% | 0,750 | 0,800 | 0,600 |

- **Fitur paling berpengaruh (feature importance RF):** lama_tunggu_hari (0,228), jumlah_followup (0,173), total_qty (0,163), nilai_sph (0,133)
- **Keterbatasan:** dataset masih simulasi; di halaman riwayat SPH, `diskon_persen` dikirim 0 dan kategori klien ditebak dari nama perusahaan.
