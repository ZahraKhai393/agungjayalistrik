-- ============================================================
-- SUPABASE DATABASE SCHEMA - PT AGUNG JAYA LISTRIK
-- Jalankan script ini di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- 1. Tabel Penyimpanan Bersama (Shared Cloud Store)
-- Menyimpan seluruh data aplikasi (SPH, Invoice, Inventory, PO,
-- Surat Jalan, Pengeluaran, Jadwal, dan Log CRM Reward) dalam format JSONB.
CREATE TABLE IF NOT EXISTS public.app_store (
    key TEXT PRIMARY KEY,
    data JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Trigger otomatis untuk memperbarui timestamp updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_app_store_updated_at ON public.app_store;
CREATE TRIGGER trg_app_store_updated_at
    BEFORE UPDATE ON public.app_store
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 3. Berikan hak akses tabel kepada role anon & authenticated, serta aktifkan RLS
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.app_store TO anon, authenticated;

ALTER TABLE public.app_store ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read app_store" ON public.app_store;
CREATE POLICY "Allow public read app_store"
    ON public.app_store FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Allow public insert app_store" ON public.app_store;
CREATE POLICY "Allow public insert app_store"
    ON public.app_store FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update app_store" ON public.app_store;
CREATE POLICY "Allow public update app_store"
    ON public.app_store FOR UPDATE
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public delete app_store" ON public.app_store;
CREATE POLICY "Allow public delete app_store"
    ON public.app_store FOR DELETE
    USING (true);
