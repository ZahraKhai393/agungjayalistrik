/**
 * api-client.js
 * Penghubung Frontend HTML <-> Flask REST API (SQLite agungjaya.db).
 * Jika server Flask (http://127.0.0.1:5000) aktif, transaksi disimpan dan dibaca dari SQLite.
 * Jika server Flask sedang mati, sistem otomatis fallback ke localStorage agar tetap berjalan.
 */
(function (global) {
    const API_BASE = 'http://127.0.0.1:5000';
    let onlineCache = null;

    async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetch(url, { ...options, signal: controller.signal });
            return res;
        } finally {
            clearTimeout(timer);
        }
    }

    async function request(path, options = {}, timeoutMs = 4000) {
        const opts = {
            headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
            ...options
        };
        const res = await fetchWithTimeout(API_BASE + path, opts, timeoutMs);
        let data = null;
        try {
            data = await res.json();
        } catch (e) {
            data = null;
        }
        if (!res.ok) {
            const err = new Error((data && data.error) || `HTTP ${res.status}`);
            err.status = res.status;
            err.isApiError = true;
            throw err;
        }
        onlineCache = true;
        return data;
    }

    async function checkOnline(force = false) {
        if (!force && onlineCache !== null) return onlineCache;
        try {
            await request('/', { method: 'GET' }, 1800);
            onlineCache = true;
        } catch (e) {
            onlineCache = false;
        }
        return onlineCache;
    }

    function bacaLS(key) {
        try {
            const d = JSON.parse(localStorage.getItem(key));
            return Array.isArray(d) ? d : [];
        } catch (e) {
            return [];
        }
    }

    async function ensureMigrated(force = false) {
        const online = await checkOnline(force);
        if (!online) return { online: false, migrated: false };

        if (!force && localStorage.getItem('ajl_sqlite_migrated') === 'v2') {
            return { online: true, migrated: false };
        }

        const payload = {
            inventory: bacaLS('data_inventory'),
            invoice: bacaLS('data_invoice'),
            po: bacaLS('data_po'),
            surat_jalan: bacaLS('data_surat_jalan'),
            pengeluaran: bacaLS('data_pengeluaran')
        };

        const res = await request('/api/migrate-localstorage', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, 8000);

        localStorage.setItem('ajl_sqlite_migrated', 'v2');
        return { online: true, migrated: true, ringkasan: res.ringkasan };
    }

    let inventoryCache = [];

    async function isiDatalistInventory(datalistId = 'datalistInventoryBarang') {
        let items = [];
        try {
            const online = await checkOnline();
            if (online) {
                const res = await request('/api/inventory');
                items = res.items || [];
                localStorage.setItem('data_inventory', JSON.stringify(items));
            } else {
                items = bacaLS('data_inventory');
            }
        } catch (e) {
            items = bacaLS('data_inventory');
        }
        inventoryCache = items;

        let dl = document.getElementById(datalistId);
        if (!dl) {
            dl = document.createElement('datalist');
            dl.id = datalistId;
            document.body.appendChild(dl);
        }
        dl.innerHTML = items.map(it => {
            const nama = it.nama || it.nama_barang || '';
            return `<option value="${nama.replace(/"/g, '&quot;')}">${it.satuan || 'pcs'} · Stok: ${it.stok ?? 0}</option>`;
        }).join('');
        return items;
    }

    function pasangAutofillBarang(containerId = 'containerItem', hargaMode = 'jual', onUpdate = null) {
        const box = document.getElementById(containerId);
        if (!box || box.dataset.autofillAttached === '1') return;
        box.dataset.autofillAttached = '1';

        box.addEventListener('input', (e) => {
            const row = e.target.closest('.item-row');
            if (!row) return;
            if (e.target.classList.contains('item-harga')) {
                row.dataset.autoHarga = '0';
                return;
            }
            if (!e.target.classList.contains('item-nama')) return;

            const namaInput = e.target.value.trim().toLowerCase();
            if (!namaInput) return;
            const list = inventoryCache.length ? inventoryCache : bacaLS('data_inventory');
            const match = list.find(it => String(it.nama || it.nama_barang || '').trim().toLowerCase() === namaInput);
            if (!match) return;

            const satEl = row.querySelector('.item-satuan');
            if (satEl && match.satuan) {
                satEl.value = match.satuan;
            }
            const hrgEl = row.querySelector('.item-harga');
            if (hrgEl && hargaMode !== 'none') {
                const curHrg = parseFloat(hrgEl.value) || 0;
                if (curHrg === 0 || row.dataset.autoHarga === '1') {
                    const nilaiHarga = hargaMode === 'modal'
                        ? (match.harga_modal || match.harga || 0)
                        : (match.harga_jual ?? match.harga ?? 0);
                    hrgEl.value = nilaiHarga;
                    row.dataset.autoHarga = '1';
                }
            }
            if (typeof onUpdate === 'function') onUpdate();
        });
    }

    function updateStatusBadge(elementId, online) {
        const el = document.getElementById(elementId);
        if (!el) return;
        if (online) {
            el.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
            el.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>SQLite Terhubung</span>';
        } else {
            el.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200';
            el.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500"></span><span>Mode Browser (API Offline)</span>';
        }
    }

    global.AJLApi = {
        BASE_URL: API_BASE,
        request,
        checkOnline,
        ensureMigrated,
        isiDatalistInventory,
        pasangAutofillBarang,
        updateStatusBadge,

        // Inventory
        getInventory: () => request('/api/inventory'),
        createInventory: (payload) => request('/api/inventory', { method: 'POST', body: JSON.stringify(payload) }),
        updateInventory: (id, payload) => request(`/api/inventory/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
        deleteInventory: (id) => request(`/api/inventory/${id}`, { method: 'DELETE' }),

        // Invoice
        getInvoices: () => request('/api/invoice'),
        createInvoice: (payload) => request('/api/invoice', { method: 'POST', body: JSON.stringify(payload) }),
        updateInvoice: (id, payload) => request(`/api/invoice/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
        deleteInvoice: (id) => request(`/api/invoice/${id}`, { method: 'DELETE' }),

        // Purchase Order
        getPOs: () => request('/api/po'),
        createPO: (payload) => request('/api/po', { method: 'POST', body: JSON.stringify(payload) }),
        terimaPO: (id, tanggal_diterima) => request(`/api/po/${id}/terima`, { method: 'PUT', body: JSON.stringify({ tanggal_diterima }) }),
        deletePO: (id) => request(`/api/po/${id}`, { method: 'DELETE' }),

        // Surat Jalan & Stock Movements
        getSuratJalan: () => request('/api/surat-jalan'),
        createSuratJalan: (payload) => request('/api/surat-jalan', { method: 'POST', body: JSON.stringify(payload) }),
        deleteSuratJalan: (id) => request(`/api/surat-jalan/${id}`, { method: 'DELETE' }),
        getStockMovements: (params = '') => request(`/api/stock-movements${params}`),
        createStockMovement: (payload) => request('/api/stock-movements', { method: 'POST', body: JSON.stringify(payload) }),

        // EOQ, ROP, Suppliers, Costs
        getAnalisisPersediaan: (tahun = '12m', hariKerja = 365) =>
            request(`/api/analisis-persediaan?tahun=${encodeURIComponent(tahun)}&hari_kerja=${encodeURIComponent(hariKerja)}`),
        updateInventoryCosts: (inventoryId, payload) =>
            request(`/api/inventory-costs/${inventoryId}`, { method: 'PUT', body: JSON.stringify(payload) }),
        getSuppliers: () => request('/api/suppliers'),
        createSupplier: (payload) => request('/api/suppliers', { method: 'POST', body: JSON.stringify(payload) })
    };
})(window);
