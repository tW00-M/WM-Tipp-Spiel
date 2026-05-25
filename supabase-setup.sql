-- ============================================================
-- OMV HÖDN — WM Tipp-Runde 2026
-- Datenbank-Setup für Supabase
-- ============================================================
-- Diesen Code im Supabase SQL-Editor einfügen und auf "Run" klicken.
-- (Dashboard → SQL Editor → New query → diesen Code einfügen → Run)
-- ============================================================

-- Tabelle für Key-Value-Speicher
-- Alle App-Daten (Spieler, Tipps, Ergebnisse) werden als JSON hier abgelegt
create table if not exists public.kv (
  key   text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- Row Level Security aktivieren
alter table public.kv enable row level security;

-- Policy: Jeder darf lesen und schreiben (Auth läuft über App-PIN, nicht über DB)
-- WICHTIG: Das ist OK für eine private Tipprunde unter Freunden.
-- Wenn Du Sorgen hast, dass Fremde den anon-Key bekommen und Daten manipulieren,
-- benenne die Tabelle in einen schwer zu erratenden Namen um.

drop policy if exists "Public read kv" on public.kv;
drop policy if exists "Public write kv" on public.kv;
drop policy if exists "Public update kv" on public.kv;

create policy "Public read kv"   on public.kv for select using (true);
create policy "Public write kv"  on public.kv for insert with check (true);
create policy "Public update kv" on public.kv for update using (true) with check (true);

-- Trigger: updated_at automatisch setzen
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists kv_updated_at on public.kv;
create trigger kv_updated_at
  before update on public.kv
  for each row execute function public.set_updated_at();

-- Fertig! Du solltest in der Tabelle "kv" ein paar Spalten sehen.
-- Test: Folgender Query sollte funktionieren:
-- select * from kv;
