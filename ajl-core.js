/**
 * ajl-core.js — inti tampilan PT Agung Jaya Listrik
 *  - Profil perusahaan (satu tempat untuk kop surat, rekening, penandatangan)
 *  - Cek sesi login
 *  - Kerangka aplikasi: sidebar + topbar (menggantikan navbar lama di tiap halaman)
 *  - Utilitas: format Rupiah, tanggal, terbilang, kop surat & tanda tangan dokumen, cetak dokumen
 */
(function () {
    'use strict';

    // ======================================================================
    // 1. PROFIL PERUSAHAAN — ubah di sini, otomatis berlaku di semua dokumen
    // ======================================================================
    const COMPANY = {
        nama: 'PT Agung Jaya Listrik',
        merek: 'AGUNG JAYA LISTRIK',
        bidang: 'Mechanical Electrical, Cable Accessories SUTR & SUTM, Termination & Jointing KIT, Arester, Trafo, Panel',
        alamat: 'Pasar Kenari Lama AKS Lt. 2 No. 190, Jakarta Pusat 10150',
        telepon: '0812-8578-9047',
        email: 'info@agungjayalistrik.com',
        web: 'agungjayalistrik.com',
        // Rekening default di invoice. GANTI dengan nomor rekening perusahaan yang sebenarnya.
        rekening: 'BCA 123-456-7890 a.n. PT Agung Jaya Listrik',
        penandatangan: {
            direktur: { nama: 'Agung Praditya', jabatan: 'Direktur Utama' },
            admin: { nama: 'Trisha Indriyani', jabatan: 'Admin Operasional' }
        },
        ketentuanSPH: [
            'Harga yang tercantum dalam penawaran ini dapat berubah sewaktu-waktu tanpa pemberitahuan terlebih dahulu.'
        ]
    };

    const AJL = window.AJL = window.AJL || {};
    AJL.company = COMPANY;

    // ======================================================================
    // 2. SESI LOGIN
    // ======================================================================
    const halaman = (location.pathname.split('/').pop() || 'index.html').replace(/\?.*$/, '');
    const namaFile = /\.html$/.test(halaman) ? halaman : (halaman ? halaman + '.html' : 'index.html');
    const HALAMAN_PUBLIK = ['index.html', 'login.html', 'logout.html'];

    function bacaSesi() {
        try { return JSON.parse(localStorage.getItem('sesi_aktif')) || null; } catch (e) { return null; }
    }
    AJL.sesi = bacaSesi();
    if (!HALAMAN_PUBLIK.includes(namaFile) && !AJL.sesi) {
        location.replace('login.html');
        return;
    }

    // ======================================================================
    // 3. UTILITAS
    // ======================================================================
    const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    AJL.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    AJL.rp = n => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
    AJL.angka = n => (Number(n) || 0).toLocaleString('id-ID');
    AJL.tglPanjang = iso => {
        const p = String(iso || '').split('-');
        if (p.length !== 3) return '-';
        return (+p[2]) + ' ' + BULAN[+p[1] - 1] + ' ' + p[0];
    };

    const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    function eja(n) {
        n = Math.floor(n);
        if (n < 12) return SATUAN[n];
        if (n < 20) return eja(n - 10) + ' belas';
        if (n < 100) return eja(n / 10) + ' puluh' + (n % 10 ? ' ' + eja(n % 10) : '');
        if (n < 200) return 'seratus' + (n - 100 ? ' ' + eja(n - 100) : '');
        if (n < 1000) return eja(n / 100) + ' ratus' + (n % 100 ? ' ' + eja(n % 100) : '');
        if (n < 2000) return 'seribu' + (n - 1000 ? ' ' + eja(n - 1000) : '');
        if (n < 1e6) return eja(n / 1000) + ' ribu' + (n % 1000 ? ' ' + eja(n % 1000) : '');
        if (n < 1e9) return eja(n / 1e6) + ' juta' + (n % 1e6 ? ' ' + eja(n % 1e6) : '');
        if (n < 1e12) return eja(n / 1e9) + ' miliar' + (n % 1e9 ? ' ' + eja(n % 1e9) : '');
        return eja(n / 1e12) + ' triliun' + (n % 1e12 ? ' ' + eja(n % 1e12) : '');
    }
    AJL.terbilang = n => {
        n = Math.round(Number(n) || 0);
        if (n === 0) return 'Nol rupiah';
        const t = eja(Math.abs(n)).replace(/\s+/g, ' ').trim() + ' rupiah';
        return (n < 0 ? 'minus ' : '') + t.charAt(0).toUpperCase() + t.slice(1);
    };

    // Kop surat & tanda tangan dokumen
    AJL.kopHTML = () => `
        <div class="doc-kop">
            <img src="assets/logo-ajl.png" alt="Agung Jaya Listrik">
            <div class="kop-txt">
                <div class="kop-nama">${AJL.esc(COMPANY.merek)}</div>
                <div class="kop-tag">${AJL.esc(COMPANY.bidang)}</div>
                <div class="kop-kontak"><span>${AJL.esc(COMPANY.alamat)}</span></div>
                <div class="kop-kontak"><span>Telp/WA ${AJL.esc(COMPANY.telepon)}</span><span>${AJL.esc(COMPANY.email)}</span></div>
                <div class="kop-kontak"><span>${AJL.esc(COMPANY.web)}</span></div>
            </div>
        </div>`;
    AJL.ttdHTML = (siapa, salam) => {
        const p = COMPANY.penandatangan[siapa] || COMPANY.penandatangan.direktur;
        return `<div class="blk"><div>${AJL.esc(salam || 'Hormat kami,')}</div><div style="font-weight:700">${AJL.esc(COMPANY.nama)}</div>
            <div class="space"></div><div class="nm">${AJL.esc(p.nama)}</div><div class="jb">${AJL.esc(p.jabatan)}</div></div>`;
    };
    AJL.isiTemplateDokumen = function (root) {
        (root || document).querySelectorAll('[data-ajl="kop"]').forEach(el => { el.innerHTML = AJL.kopHTML(); });
        (root || document).querySelectorAll('[data-ajl-ttd]').forEach(el => { el.innerHTML = AJL.ttdHTML(el.getAttribute('data-ajl-ttd')); });
        (root || document).querySelectorAll('[data-ajl="ketentuan-sph"]').forEach(el => {
            el.innerHTML = '<b>Ketentuan:</b><ol>' + COMPANY.ketentuanSPH.map(k => '<li>' + AJL.esc(k) + '</li>').join('') + '</ol>';
        });
        (root || document).querySelectorAll('[data-ajl="rekening"]').forEach(el => { el.textContent = COMPANY.rekening; });
        (root || document).querySelectorAll('[data-ajl="nama-perusahaan"]').forEach(el => { el.textContent = COMPANY.nama; });
    };

    // Cetak hanya area dokumen (#printable-area), nama file PDF mengikuti nomor dokumen
    AJL.cetak = function (namaPDF) {
        const area = document.getElementById('printable-area');
        if (!area) return window.print();
        let root = document.getElementById('ajl-print-root');
        if (root) root.remove();
        root = document.createElement('div');
        root.id = 'ajl-print-root';
        root.appendChild(area.cloneNode(true));
        document.body.appendChild(root);
        const judulAsli = document.title;
        if (namaPDF) document.title = String(namaPDF).replace(/[\\/:*?"<>|]+/g, '-');
        document.documentElement.classList.add('ajl-printing');
        const selesai = () => {
            document.documentElement.classList.remove('ajl-printing');
            document.title = judulAsli;
            root.remove();
            window.removeEventListener('afterprint', selesai);
        };
        window.addEventListener('afterprint', selesai);
        setTimeout(() => { window.print(); }, 50);
    };

    // ======================================================================
    // 4. KERANGKA APLIKASI (sidebar + topbar)
    // ======================================================================
    const NAV = [
        { grup: 'Ringkasan', items: [
            { href: 'dashboard.html', ikon: 'fa-gauge-high', label: 'Dashboard' },
            { href: 'laporan.html', ikon: 'fa-chart-pie', label: 'Laporan Keuangan' }
        ] },
        { grup: 'Penjualan', items: [
            { href: 'riwayat-sph.html', juga: ['sph.html'], ikon: 'fa-file-signature', label: 'Penawaran (SPH)' },
            { href: 'riwayat-invoice.html', juga: ['invoice.html'], ikon: 'fa-file-invoice-dollar', label: 'Invoice' },
            { href: 'riwayat-surat-jalan.html', juga: ['surat-jalan.html'], ikon: 'fa-truck-fast', label: 'Surat Jalan' }
        ] },
        { grup: 'Pembelian & Operasional', items: [
            { href: 'riwayat-po.html', juga: ['po.html'], ikon: 'fa-cart-flatbed', label: 'Purchase Order' },
            { href: 'inventory.html', ikon: 'fa-boxes-stacked', label: 'Inventory' },
            { href: 'pengeluaran.html', ikon: 'fa-wallet', label: 'Pengeluaran' },
            { href: 'jadwal.html', ikon: 'fa-calendar-days', label: 'Jadwal' }
        ] }
    ];
    const JUDUL = {
        'dashboard.html': ['Ringkasan', 'Dashboard'],
        'laporan.html': ['Ringkasan', 'Laporan Keuangan'],
        'riwayat-sph.html': ['Penjualan', 'Penawaran (SPH)'],
        'sph.html': ['Penawaran (SPH)', 'Buat SPH'],
        'riwayat-invoice.html': ['Penjualan', 'Invoice'],
        'invoice.html': ['Invoice', 'Buat Invoice'],
        'riwayat-surat-jalan.html': ['Penjualan', 'Surat Jalan'],
        'surat-jalan.html': ['Surat Jalan', 'Buat Surat Jalan'],
        'riwayat-po.html': ['Pembelian', 'Purchase Order'],
        'po.html': ['Purchase Order', 'Buat PO'],
        'inventory.html': ['Operasional', 'Inventory'],
        'pengeluaran.html': ['Operasional', 'Pengeluaran'],
        'jadwal.html': ['Operasional', 'Jadwal']
    };
    const BUAT = [
        { href: 'sph.html', ikon: 'fa-file-signature', label: 'Surat Penawaran Harga' },
        { href: 'invoice.html', ikon: 'fa-file-invoice-dollar', label: 'Invoice' },
        { href: 'surat-jalan.html', ikon: 'fa-truck-fast', label: 'Surat Jalan' },
        { href: 'po.html', ikon: 'fa-cart-flatbed', label: 'Purchase Order' }
    ];

    function inisial(nama) {
        return String(nama || 'A').split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join('');
    }

    function bangunKerangka() {
        if (HALAMAN_PUBLIK.includes(namaFile) || document.getElementById('ajlSidebar')) return;
        document.body.classList.add('ajl-app');
        // Hapus navbar lama bila masih ada
        document.querySelectorAll('body > header').forEach(h => h.remove());

        const sesi = AJL.sesi || {};
        const nav = NAV.map(g => `
            <div class="ajl-nav-group">
                <div class="ajl-nav-label">${g.grup}</div>
                ${g.items.map(it => {
                    const aktif = it.href === namaFile || (it.juga || []).includes(namaFile);
                    return `<a href="${it.href}" class="${aktif ? 'active' : ''}"><i class="fa-solid ${it.ikon}"></i><span>${it.label}</span></a>`;
                }).join('')}
            </div>`).join('');

        const aside = document.createElement('aside');
        aside.id = 'ajlSidebar';
        aside.className = 'ajl-sidebar no-print';
        aside.innerHTML = `
            <a href="dashboard.html" class="ajl-brand"><img src="assets/logo-ajl.png" alt="Agung Jaya Listrik"></a>
            <nav class="ajl-nav">${nav}</nav>
            <div class="ajl-user">
                <div class="ajl-avatar">${AJL.esc(inisial(sesi.nama))}</div>
                <div style="min-width:0"><div class="nm">${AJL.esc(sesi.nama || 'Pengguna')}</div><div class="rl">${AJL.esc(sesi.role || '')}</div></div>
                <a href="logout.html" title="Keluar"><i class="fa-solid fa-right-from-bracket"></i></a>
            </div>`;

        const back = document.createElement('div');
        back.className = 'ajl-backdrop no-print';
        back.onclick = () => document.body.classList.remove('ajl-nav-open');

        const [induk, judul] = JUDUL[namaFile] || ['', document.title.split(' - ')[0]];
        const top = document.createElement('div');
        top.className = 'ajl-topbar no-print';
        top.innerHTML = `
            <button type="button" class="ajl-burger" aria-label="Menu"><i class="fa-solid fa-bars"></i></button>
            <div class="ajl-crumb">${induk ? AJL.esc(induk) + '<span class="sep">/</span>' : ''}<b>${AJL.esc(judul)}</b></div>
            <div class="sp"></div>
            <div id="ajlSyncSlot"></div>
            <div class="ajl-menu" id="ajlMenuBuat">
                <button type="button" class="ajl-btn-new"><i class="fa-solid fa-plus"></i><span>Buat Dokumen</span></button>
                <div class="ajl-menu-pop">${BUAT.map(b => `<a href="${b.href}"><i class="fa-solid ${b.ikon}"></i>${b.label}</a>`).join('')}</div>
            </div>`;
        top.querySelector('.ajl-burger').onclick = () => document.body.classList.toggle('ajl-nav-open');
        const menu = top.querySelector('#ajlMenuBuat');
        menu.querySelector('button').onclick = e => { e.stopPropagation(); menu.classList.toggle('open'); };
        document.addEventListener('click', () => menu.classList.remove('open'));

        document.body.prepend(top);
        document.body.prepend(back);
        document.body.prepend(aside);
    }

    function mulai() {
        bangunKerangka();
        AJL.isiTemplateDokumen();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai);
    else mulai();
})();
