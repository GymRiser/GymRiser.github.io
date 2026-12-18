-- Esquema del activador de códigos (Cloudflare D1 / SQLite).
-- Con Cloudflare:  npx wrangler d1 execute gymriser-codigos --file=schema.sql
-- El SQL equivalente para Supabase está en supabase.sql

CREATE TABLE IF NOT EXISTS codigos (
  codigo  TEXT PRIMARY KEY,
  activo  INTEGER NOT NULL DEFAULT 1,
  creado  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Una fila por código canjeado: la clave primaria es lo que garantiza
-- que cada código sirva una sola vez.
CREATE TABLE IF NOT EXISTS canjes (
  codigo  TEXT PRIMARY KEY,
  fecha   TEXT NOT NULL DEFAULT (datetime('now')),
  equipo  TEXT
);
