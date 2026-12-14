/**
 * supabase-sync.js
 * Lapisan sinkronisasi otomatis antara localStorage & Supabase (PostgreSQL).
 * - Membaca data terbaru dari Supabase agar semua pengguna melihat data yang sama.
 * - Jika Supabase masih kosong pada koneksi pertama, otomatis mengunggah data lokal yang sudah ada.
 * - Setiap perubahan (tambah/edit/hapus) otomatis terkirim ke Supabase tanpa menghilangkan data lokal.
 */
(function () {
    const SHARED_KEYS = [
        'data_sph',
        'data_invoice',
        'data_inventory',
        'data_pengeluaran',
        'data_jadwal',
        'data_po',
        'data_surat_jalan',
        'data_crm_rewards'
    ];

    const cfg = window.SUPABASE_CONFIG || {};
    const SUPABASE_URL = String(cfg.url || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1\/?$/, '');
    const SUPABASE_KEY = String(cfg.anonKey || '').trim();
    const isConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

    const rawSetItem = Storage.prototype.setItem;
    const rawRemoveItem = Storage.prototype.removeItem;
    let isApplyingCloud = false;
    let initialSyncDone = false;

    function headers(extra) {
        const base = {
            'apikey': SUPABASE_KEY,
            'Content-Type': 'application/json'
        };
        // Hanya kirim Bearer Authorization jika memakai legacy JWT anon key (3 segmen bertitik).
        // Untuk key baru sb_publishable_..., Supabase mewajibkan hanya header apikey saja.
        if (SUPABASE_KEY.split('.').length === 3) {
            base['Authorization'] = 'Bearer ' + SUPABASE_KEY;
        }
        return Object.assign(base, extra || {});
    }

    function setStatusUI(state, text) {
        const dot = document.getElementById('ajlSyncDot');
        const label = document.getElementById('ajlSyncLabel');
        if (!dot || !label) return;
        const colors = {
            ok: 'bg-emerald-500',
            syncing: 'bg-amber-500 animate-pulse',
            offline: 'bg-slate-400',
            error: 'bg-red-500'
        };
        dot.className = 'w-2 h-2 rounded-full ' + (colors[state] || colors.offline);
        label.innerText = text;
    }

    async function pushKeyToCloud(key, parsedValue) {
        if (!isConfigured) return false;
        setStatusUI('syncing', 'Menyimpan...');
        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/app_store?on_conflict=key`, {
                method: 'POST',
                keepalive: true,
                headers: headers({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
                body: JSON.stringify([{ key: key, data: parsedValue }])
            });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            setStatusUI('ok', 'Tersinkron');
            return true;
        } catch (err) {
            console.warn('[Supabase Sync] Gagal menyimpan key', key, err);
            setStatusUI('error', 'Gagal Sinkron Cloud');
            return false;
        }
    }

    // Intercept localStorage.setItem agar setiap simpan data langsung naik ke Supabase
    Storage.prototype.setItem = function (key, value) {
        rawSetItem.call(this, key, value);
        if (this === window.localStorage && initialSyncDone && !isApplyingCloud && isConfigured && SHARED_KEYS.includes(key)) {
            try {
                const parsed = JSON.parse(value);
                pushKeyToCloud(key, parsed);
            } catch (e) {}
        }
    };

    Storage.prototype.removeItem = function (key) {
        rawRemoveItem.call(this, key);
        if (this === window.localStorage && initialSyncDone && !isApplyingCloud && isConfigured && SHARED_KEYS.includes(key)) {
            pushKeyToCloud(key, []);
        }
    };

    async function fetchCloudRows() {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/app_store?select=key,data`, {
            method: 'GET',
            cache: 'no-store',
            headers: headers()
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return await res.json();
    }

    async function migrateLocalToCloud() {
        const batch = [];
        SHARED_KEYS.forEach(k => {
            try {
                const raw = localStorage.getItem(k);
                if (raw !== null) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        batch.push({ key: k, data: parsed });
                    }
                }
            } catch (e) {}
        });
        if (!batch.length) return;
        setStatusUI('syncing', 'Mengunggah data awal ke Supabase...');
        await fetch(`${SUPABASE_URL}/rest/v1/app_store?on_conflict=key`, {
            method: 'POST',
            headers: headers({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
            body: JSON.stringify(batch)
        });
    }

    async function syncFromCloud() {
        if (!isConfigured) {
            initialSyncDone = true;
            setStatusUI('offline', 'Mode Lokal (Supabase Belum Diisi)');
            return;
        }
        setStatusUI('syncing', 'Menyinkronkan...');
        try {
            const rows = await fetchCloudRows();
            if (!Array.isArray(rows) || rows.length === 0) {
                // Pertama kali connect Supabase: upload seluruh data lokal agar tidak hilang
                await migrateLocalToCloud();
                initialSyncDone = true;
                setStatusUI('ok', 'Tersinkron');
                return;
            }

            // Supabase sudah berisi data: cek apakah ada key lokal yang belum ada di cloud
            const cloudMap = {};
            rows.forEach(r => { if (r && r.key) cloudMap[r.key] = r.data; });

            const missingUpload = [];
            SHARED_KEYS.forEach(k => {
                if (!(k in cloudMap)) {
                    try {
                        const raw = localStorage.getItem(k);
                        if (raw) {
                            const parsed = JSON.parse(raw);
                            if (Array.isArray(parsed) && parsed.length > 0) {
                                missingUpload.push({ key: k, data: parsed });
                            }
                        }
                    } catch (e) {}
                }
            });
            if (missingUpload.length > 0) {
                await fetch(`${SUPABASE_URL}/rest/v1/app_store?on_conflict=key`, {
                    method: 'POST',
                    headers: headers({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
                    body: JSON.stringify(missingUpload)
                });
            }

            // Perbarui localStorage dari data cloud
            let changed = false;
            isApplyingCloud = true;
            try {
                rows.forEach(r => {
                    if (!SHARED_KEYS.includes(r.key)) return;
                    const cloudStr = JSON.stringify(r.data);
                    const localStr = localStorage.getItem(r.key);
                    if (localStr !== cloudStr) {
                        rawSetItem.call(localStorage, r.key, cloudStr);
                        changed = true;
                    }
                });
            } finally {
                isApplyingCloud = false;
            }

            initialSyncDone = true;
            setStatusUI('ok', 'Tersinkron');

            // Rapikan data dari cloud (total = jumlah item, nomor rujukan SPH, dll.).
            // Perubahan otomatis ikut tersimpan kembali ke Supabase.
            try { if (window.ajlRepairData && window.ajlRepairData()) changed = true; } catch (e) { console.warn('[AJL] Perbaikan data gagal:', e); }

            if (changed) {
                const lastReload = Number(sessionStorage.getItem('ajl_last_sync_reload') || 0);
                if (Date.now() - lastReload > 4000) {
                    sessionStorage.setItem('ajl_last_sync_reload', String(Date.now()));
                    window.location.reload();
                }
            }
        } catch (err) {
            initialSyncDone = true;
            console.warn('[Supabase Sync] Error koneksi:', err);
            setStatusUI('error', 'Koneksi Supabase Gagal');
        }
    }

    // Gabungkan data browser ini ke Supabase (tanpa menghapus data cloud maupun data lokal)
    window.ajlMergeLocalToCloud = async function () {
        if (!isConfigured) return alert('Harap isi URL dan Anon Key Supabase terlebih dahulu di file supabase-config.js');
        setStatusUI('syncing', 'Menggabungkan data...');
        try {
            const rows = await fetchCloudRows();
            const cloudMap = {};
            rows.forEach(r => { if (r && r.key) cloudMap[r.key] = Array.isArray(r.data) ? r.data : []; });

            const batch = [];
            SHARED_KEYS.forEach(k => {
                let localArr = [];
                try { localArr = JSON.parse(localStorage.getItem(k)) || []; } catch (e) {}
                const cloudArr = cloudMap[k] || [];

                // Gabungkan unik berdasarkan id atau no
                const seen = new Set();
                const merged = [];
                [...localArr, ...cloudArr].forEach(item => {
                    if (!item || typeof item !== 'object') return;
                    const uid = item.id !== undefined ? 'id:' + item.id : (item.no ? 'no:' + item.no : JSON.stringify(item));
                    if (!seen.has(uid)) {
                        seen.add(uid);
                        merged.push(item);
                    }
                });

                if (merged.length > 0) {
                    isApplyingCloud = true;
                    rawSetItem.call(localStorage, k, JSON.stringify(merged));
                    isApplyingCloud = false;
                    batch.push({ key: k, data: merged });
                }
            });

            if (batch.length > 0) {
                await fetch(`${SUPABASE_URL}/rest/v1/app_store?on_conflict=key`, {
                    method: 'POST',
                    headers: headers({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
                    body: JSON.stringify(batch)
                });
            }
            setStatusUI('ok', 'Data Berhasil Digabung ke Cloud');
            window.location.reload();
        } catch (err) {
            setStatusUI('error', 'Gagal Menggabungkan');
            alert('Gagal menyinkronkan ke Supabase: ' + err.message);
        }
    };

    window.ajlSyncNow = syncFromCloud;

    function injectFloatingWidget() {
        if (document.getElementById('ajlSyncWidget')) return;
        const wrap = document.createElement('div');
        wrap.id = 'ajlSyncWidget';
        wrap.className = 'fixed bottom-3 right-3 z-40 print:hidden';
        wrap.innerHTML = `
            <div class="relative">
                <div id="ajlSyncMenu" class="hidden absolute bottom-10 right-0 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-xs space-y-2">
                    <div class="font-bold text-slate-800 border-b border-slate-100 pb-1.5">Sinkronisasi Cloud Supabase</div>
                    <p class="text-[11px] text-slate-500 leading-snug">${isConfigured ? 'Terhubung ke database bersama Supabase. Semua perubahan tersinkron otomatis.' : 'Belum dikonfigurasi. Isi url & anonKey di <code>supabase-config.js</code>.'}</p>
                    <button type="button" onclick="window.ajlSyncNow()" class="w-full py-1.5 px-2.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-left">
                        <i class="fa-solid fa-rotate mr-1.5"></i>Ambil Data Terbaru dari Cloud
                    </button>
                    <button type="button" onclick="window.ajlMergeLocalToCloud()" class="w-full py-1.5 px-2.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-left">
                        <i class="fa-solid fa-cloud-arrow-up mr-1.5"></i>Gabung &amp; Upload Data Browser Ini
                    </button>
                </div>
                <button type="button" onclick="document.getElementById('ajlSyncMenu').classList.toggle('hidden')" class="flex items-center space-x-2 bg-white/95 backdrop-blur border border-slate-200 shadow-sm hover:shadow px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-700">
                    <span id="ajlSyncDot" class="w-2 h-2 rounded-full bg-slate-400"></span>
                    <span id="ajlSyncLabel">${isConfigured ? 'Menghubungkan...' : 'Mode Lokal'}</span>
                </button>
            </div>
        `;
        const slot = document.getElementById('ajlSyncSlot');
        if (slot) {
            wrap.className = 'in-topbar print:hidden no-print';
            slot.appendChild(wrap);
        } else {
            document.body.appendChild(wrap);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            // ditunda sebentar agar topbar (assets/ajl-core.js) sudah terpasang
            setTimeout(() => { injectFloatingWidget(); syncFromCloud(); }, 0);
        });
    } else {
        injectFloatingWidget();
        syncFromCloud();
    }
})();
