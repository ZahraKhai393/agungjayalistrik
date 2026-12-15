# Inventory Google Sheets pribadi

Aplikasi ini memakai Google Apps Script dan Google Sheets. Tidak perlu membuat project Google Cloud atau mengaktifkan billing. Aplikasi web sebaiknya dibatasi untuk akun Anda sendiri.

## Pasang Apps Script

1. Buka [script.google.com](https://script.google.com/) dengan akun Google yang akan memiliki spreadsheet, lalu pilih **New project**.
2. Ganti isi file `Code.gs` dengan kode dari file ini.
3. Klik **+** di samping Files, pilih **HTML**, beri nama `Index`, lalu ganti isinya dengan kode dari `Index.html`.
4. Pilih fungsi `setupInventorySpreadsheet` di dropdown fungsi, lalu klik **Run**. Tinjau dan setujui permintaan akses Google Sheets. Fungsi ini membuat spreadsheet bernama **Inventory Agung Jaya Listrik**; jalankan lagi tidak membuat spreadsheet duplikat.
5. Untuk memakai data yang sudah tersimpan di browser, buka halaman inventory lama dan klik **Unduh Cadangan**. Simpan file `cadangan-inventory.json`.
6. Di Apps Script, pilih **Deploy > New deployment**, pilih jenis **Web app**, atur **Execute as: Me** dan **Who has access: Only myself**, lalu deploy. Buka URL web app.
7. Pada web app, pilih file cadangan JSON tadi dan klik **Import Cadangan**. Import hanya bekerja saat tab Inventory kosong agar data yang sudah tersimpan tidak tertimpa.

Setelah itu, tambah, edit, dan hapus barang melalui web app akan langsung memperbarui tab **Inventory** di spreadsheet.

## Perubahan kode

Jika kode diperbarui, buka **Deploy > Manage deployments**, edit deployment, pilih versi baru, lalu deploy kembali.
