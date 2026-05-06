-- ============================================================================
-- ImmoCRM — Schema Supabase (idempotente, ri-eseguibile)
-- Eseguire dal SQL Editor di Supabase. Sicuro da rieseguire più volte.
-- Ordine: 1) helpers, 2) enum, 3) tabelle (rispettando FK), 4) indici,
--         5) trigger, 6) RLS policies, 7) storage bucket (opzionale).
-- ============================================================================

-- 1) HELPER FUNCTIONS ---------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create or replace function public.set_owner_and_agent()
returns trigger language plpgsql security definer as $$
begin
  if new.owner_id is null then new.owner_id = auth.uid(); end if;
  if (new.agente_assegnato is null or new.agente_assegnato = '') and tg_op = 'INSERT' then
    new.agente_assegnato = (auth.jwt() ->> 'email');
  end if;
  return new;
end; $$;

create or replace function public.set_owner_only()
returns trigger language plpgsql security definer as $$
begin
  if new.owner_id is null then new.owner_id = auth.uid(); end if;
  return new;
end; $$;

-- 2) ENUM TYPES ---------------------------------------------------------------

do $$ begin create type cliente_tipo as enum ('acquirente','venditore','affittuario','proprietario','investitore'); exception when duplicate_object then null; end $$;
do $$ begin create type cliente_stato as enum ('attivo','in_trattativa','chiuso','archiviato','inattivo'); exception when duplicate_object then null; end $$;
do $$ begin create type cliente_fonte as enum ('passaparola','portale_web','social','agenzia','telefono','altro'); exception when duplicate_object then null; end $$;
do $$ begin create type priorita as enum ('alta','media','bassa'); exception when duplicate_object then null; end $$;

do $$ begin create type immobile_tipo as enum ('appartamento','villa','ufficio','negozio','garage','terreno','magazzino','rustico','altro'); exception when duplicate_object then null; end $$;
do $$ begin create type immobile_categoria as enum ('vendita','affitto','nuova_costruzione'); exception when duplicate_object then null; end $$;
do $$ begin create type immobile_stato as enum ('disponibile','in_trattativa','venduto','affittato','ritirato','archiviato'); exception when duplicate_object then null; end $$;
do $$ begin create type classe_energetica as enum ('A4','A3','A2','A1','B','C','D','E','F','G'); exception when duplicate_object then null; end $$;

do $$ begin create type contratto_tipo as enum ('proposta_acquisto','compromesso','rogito','contratto_affitto','mandato_vendita','mandato_affitto'); exception when duplicate_object then null; end $$;
do $$ begin create type contratto_stato as enum ('bozza','inviato','firmato','scaduto','annullato'); exception when duplicate_object then null; end $$;

do $$ begin create type visita_stato as enum ('programmata','completata','annullata','rinviata'); exception when duplicate_object then null; end $$;
do $$ begin create type visita_esito as enum ('molto_interessato','interessato','non_interessato','in_valutazione','offerta_presentata'); exception when duplicate_object then null; end $$;

do $$ begin create type attivita_tipo as enum ('chiamata','email','whatsapp','riunione','visita','follow_up','scadenza','altro'); exception when duplicate_object then null; end $$;
do $$ begin create type attivita_stato as enum ('da_fare','in_corso','completata','annullata'); exception when duplicate_object then null; end $$;

do $$ begin create type comunicazione_canale as enum ('email','whatsapp','sms','telefono','altro'); exception when duplicate_object then null; end $$;
do $$ begin create type comunicazione_direzione as enum ('inviato','ricevuto'); exception when duplicate_object then null; end $$;
do $$ begin create type comunicazione_stato as enum ('inviato','consegnato','letto','fallito'); exception when duplicate_object then null; end $$;

do $$ begin create type template_canale as enum ('email','whatsapp','sms'); exception when duplicate_object then null; end $$;
do $$ begin create type template_categoria as enum ('primo_contatto','follow_up','conferma_visita','promemoria_visita','proposta','ringraziamento','scadenza_contratto','auguri','altro'); exception when duplicate_object then null; end $$;

do $$ begin create type cartella_tipo as enum ('sistema','personalizzata'); exception when duplicate_object then null; end $$;
do $$ begin create type cartella_categoria as enum ('clienti','immobili','contratti','progetti','generale'); exception when duplicate_object then null; end $$;

do $$ begin create type progetto_tipo as enum ('nuova_costruzione','ristrutturazione','lottizzazione','complesso_residenziale','commerciale'); exception when duplicate_object then null; end $$;
do $$ begin create type progetto_stato as enum ('pianificazione','in_costruzione','completato','venduto','archiviato'); exception when duplicate_object then null; end $$;

-- 3) TABELLE -----------------------------------------------------------------

create table if not exists public.cartelle (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo cartella_tipo not null default 'personalizzata',
  categoria cartella_categoria not null,
  colore text,
  icona text,
  descrizione text,
  parent_id uuid references public.cartelle(id) on delete set null,
  ordine numeric default 0,
  owner_id uuid not null references auth.users(id) on delete cascade,
  agente_assegnato text,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.progetti (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo progetto_tipo not null,
  stato progetto_stato default 'pianificazione',
  indirizzo text,
  citta text,
  provincia text,
  costruttore text,
  data_inizio date,
  data_fine_prevista date,
  unita_totali numeric,
  unita_disponibili numeric,
  prezzo_min numeric,
  prezzo_max numeric,
  descrizione text,
  note text,
  foto_urls text[],
  cartella_id uuid references public.cartelle(id) on delete set null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  agente_assegnato text,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clienti (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cognome text not null,
  email text,
  telefono text,
  whatsapp text,
  tipo cliente_tipo,
  stato cliente_stato default 'attivo',
  budget_min numeric,
  budget_max numeric,
  zone_interesse text,
  note text,
  cartella_id uuid references public.cartelle(id) on delete set null,
  fonte cliente_fonte,
  priorita priorita default 'media',
  data_primo_contatto date,
  tags text[],
  owner_id uuid not null references auth.users(id) on delete cascade,
  agente_assegnato text,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.immobili (
  id uuid primary key default gen_random_uuid(),
  titolo text not null,
  tipo immobile_tipo not null,
  categoria immobile_categoria not null,
  stato immobile_stato default 'disponibile',
  indirizzo text,
  citta text,
  provincia text,
  cap text,
  prezzo numeric,
  superficie_mq numeric,
  locali numeric,
  bagni numeric,
  piano text,
  anno_costruzione integer,
  classe_energetica classe_energetica,
  caratteristiche text[],
  descrizione text,
  note_interne text,
  foto_urls text[],
  proprietario_id uuid references public.clienti(id) on delete set null,
  cartella_id uuid references public.cartelle(id) on delete set null,
  progetto_id uuid references public.progetti(id) on delete set null,
  commissione_perc numeric,
  spese_condominiali numeric,
  owner_id uuid not null references auth.users(id) on delete cascade,
  agente_assegnato text,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contratti (
  id uuid primary key default gen_random_uuid(),
  numero text,
  tipo contratto_tipo not null,
  stato contratto_stato default 'bozza',
  cliente_id uuid references public.clienti(id) on delete set null,
  immobile_id uuid references public.immobili(id) on delete set null,
  data_stipula date,
  data_scadenza date,
  valore numeric,
  commissione numeric,
  note text,
  allegati_urls text[],
  cartella_id uuid references public.cartelle(id) on delete set null,
  notaio text,
  condizioni text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  agente_assegnato text,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.visite (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.clienti(id) on delete set null,
  immobile_id uuid references public.immobili(id) on delete set null,
  data date not null,
  ora text,
  durata_minuti numeric default 60,
  stato visita_stato default 'programmata',
  esito visita_esito,
  note text,
  promemoria_inviato boolean default false,
  owner_id uuid not null references auth.users(id) on delete cascade,
  agente_assegnato text,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attivita (
  id uuid primary key default gen_random_uuid(),
  titolo text not null,
  tipo attivita_tipo not null,
  stato attivita_stato default 'da_fare',
  priorita priorita default 'media',
  cliente_id uuid references public.clienti(id) on delete set null,
  immobile_id uuid references public.immobili(id) on delete set null,
  contratto_id uuid references public.contratti(id) on delete set null,
  data_scadenza date,
  ora text,
  note text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  agente_assegnato text,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.templat_messaggi (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  canale template_canale not null,
  categoria template_categoria,
  oggetto text,
  corpo text not null,
  attivo boolean default true,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.templat_messaggi
  add column if not exists destinatario text
    check (destinatario in ('acquirente','venditore_proprietario','affittuario_inquilino','investitore')),
  add column if not exists tono text
    check (tono in ('formale','cordiale','diretto','urgente'));

create table if not exists public.comunicazioni (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.clienti(id) on delete set null,
  canale comunicazione_canale not null,
  direzione comunicazione_direzione default 'inviato',
  oggetto text,
  testo text,
  data_invio timestamptz,
  stato comunicazione_stato default 'inviato',
  template_id uuid references public.templat_messaggi(id) on delete set null,
  agente text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4) INDICI -------------------------------------------------------------------

create index if not exists idx_cartelle_owner    on public.cartelle(owner_id);
create index if not exists idx_cartelle_categoria on public.cartelle(owner_id, categoria);
create index if not exists idx_cartelle_parent   on public.cartelle(parent_id);

create index if not exists idx_progetti_owner    on public.progetti(owner_id);
create index if not exists idx_progetti_cartella on public.progetti(cartella_id);
create index if not exists idx_progetti_created  on public.progetti(owner_id, created_date desc);

create index if not exists idx_clienti_owner     on public.clienti(owner_id);
create index if not exists idx_clienti_cartella  on public.clienti(cartella_id);
create index if not exists idx_clienti_stato     on public.clienti(owner_id, stato);
create index if not exists idx_clienti_created   on public.clienti(owner_id, created_date desc);

create index if not exists idx_immobili_owner    on public.immobili(owner_id);
create index if not exists idx_immobili_stato    on public.immobili(owner_id, stato);
create index if not exists idx_immobili_categoria on public.immobili(owner_id, categoria);
create index if not exists idx_immobili_cartella on public.immobili(cartella_id);
create index if not exists idx_immobili_progetto on public.immobili(progetto_id);
create index if not exists idx_immobili_proprietario on public.immobili(proprietario_id);
create index if not exists idx_immobili_created  on public.immobili(owner_id, created_date desc);

create index if not exists idx_contratti_owner   on public.contratti(owner_id);
create index if not exists idx_contratti_cliente on public.contratti(cliente_id);
create index if not exists idx_contratti_immobile on public.contratti(immobile_id);
create index if not exists idx_contratti_created on public.contratti(owner_id, created_date desc);

create index if not exists idx_visite_owner      on public.visite(owner_id);
create index if not exists idx_visite_data       on public.visite(owner_id, data desc);
create index if not exists idx_visite_cliente    on public.visite(cliente_id);
create index if not exists idx_visite_immobile   on public.visite(immobile_id);

create index if not exists idx_attivita_owner    on public.attivita(owner_id);
create index if not exists idx_attivita_stato    on public.attivita(owner_id, stato);
create index if not exists idx_attivita_scadenza on public.attivita(owner_id, data_scadenza);

create index if not exists idx_template_owner    on public.templat_messaggi(owner_id);
create index if not exists idx_template_destinatario on public.templat_messaggi(owner_id, destinatario);
create index if not exists idx_template_tono     on public.templat_messaggi(owner_id, tono);

create index if not exists idx_comunicazioni_owner   on public.comunicazioni(owner_id);
create index if not exists idx_comunicazioni_cliente on public.comunicazioni(cliente_id);

-- 5) TRIGGERS -----------------------------------------------------------------

do $$
declare t text;
begin
  for t in select unnest(array['cartelle','progetti','clienti','immobili','contratti','visite','attivita']) loop
    execute format('drop trigger if exists trg_%I_set_owner on public.%I', t, t);
    execute format('create trigger trg_%I_set_owner before insert on public.%I
      for each row execute function public.set_owner_and_agent()', t, t);
    execute format('drop trigger if exists trg_%I_updated on public.%I', t, t);
    execute format('create trigger trg_%I_updated before update on public.%I
      for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

do $$
declare t text;
begin
  for t in select unnest(array['templat_messaggi','comunicazioni']) loop
    execute format('drop trigger if exists trg_%I_set_owner on public.%I', t, t);
    execute format('create trigger trg_%I_set_owner before insert on public.%I
      for each row execute function public.set_owner_only()', t, t);
    execute format('drop trigger if exists trg_%I_updated on public.%I', t, t);
    execute format('create trigger trg_%I_updated before update on public.%I
      for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- 6) RLS POLICIES -------------------------------------------------------------

do $$
declare t text;
begin
  for t in select unnest(array[
    'cartelle','progetti','clienti','immobili','contratti',
    'visite','attivita','templat_messaggi','comunicazioni'
  ]) loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%I_all_own" on public.%I', t, t);
    execute format('create policy "%I_all_own" on public.%I for all
      using (owner_id = auth.uid()) with check (owner_id = auth.uid())', t, t);
  end loop;
end $$;

-- 7) STORAGE BUCKET (skip se schema storage non esiste) -----------------------

do $$
begin
  if not exists (
    select 1 from information_schema.tables
    where table_schema = 'storage' and table_name = 'buckets'
  ) then
    raise notice 'storage.buckets mancante: salto setup bucket immobili-foto. Abilita Storage dal dashboard Supabase, poi rilancia.';
    return;
  end if;

  insert into storage.buckets (id, name, public)
    values ('immobili-foto', 'immobili-foto', true)
    on conflict (id) do nothing;

  -- bucket discovery: lascia che il client veda i bucket pubblici
  execute 'drop policy if exists "read public buckets" on storage.buckets';
  execute 'create policy "read public buckets" on storage.buckets for select
           using (public = true)';

  execute 'drop policy if exists "public read immobili-foto" on storage.objects';
  execute 'create policy "public read immobili-foto" on storage.objects for select
           using (bucket_id = ''immobili-foto'')';

  execute 'drop policy if exists "auth insert immobili-foto" on storage.objects';
  execute 'create policy "auth insert immobili-foto" on storage.objects for insert
           with check (bucket_id = ''immobili-foto'' and auth.role() = ''authenticated'')';

  execute 'drop policy if exists "auth update own immobili-foto" on storage.objects';
  execute 'create policy "auth update own immobili-foto" on storage.objects for update
           using (bucket_id = ''immobili-foto'' and owner = auth.uid())';

  execute 'drop policy if exists "auth delete own immobili-foto" on storage.objects';
  execute 'create policy "auth delete own immobili-foto" on storage.objects for delete
           using (bucket_id = ''immobili-foto'' and owner = auth.uid())';
end $$;
