-- Skema Neon untuk Modul Ajar (idempoten). Dibuat otomatis oleh fungsi akun-admin saat pertama dipakai;
-- berkas ini hanya untuk dijalankan manual di SQL Editor Neon bila diperlukan. Sumber: functions/akun-admin/src/modul-ajar.js
CREATE TABLE IF NOT EXISTS modul_ajar (
  id text PRIMARY KEY, owner text NOT NULL, kode text NOT NULL, nama text, sekolah text,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());

CREATE INDEX IF NOT EXISTS idx_modul_ajar_owner ON modul_ajar (owner);
