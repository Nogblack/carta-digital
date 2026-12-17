-- =============================================================================
-- Carta Digital — Supabase Schema (MVP Phase 1)
-- =============================================================================

-- Enable required extensions
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Table: public.letters
-- -----------------------------------------------------------------------------
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  recipient text not null check (char_length(trim(recipient)) between 1 and 120),
  content jsonb not null,
  theme text not null default 'classic' check (theme in ('classic', 'bloom', 'midnight', 'romantic')),
  password text,
  created_at timestamptz not null default now()
);

-- Index for fast public lookup by slug
create index if not exists idx_letters_slug on public.letters (slug);
create index if not exists idx_letters_created_at on public.letters (created_at desc);

-- -----------------------------------------------------------------------------
-- 2. Password Hashing Trigger (Zero-Trust: never store plaintext passwords)
-- -----------------------------------------------------------------------------
create or replace function public.hash_letter_password()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.password is not null and char_length(trim(new.password)) > 0 then
    -- Only hash if it is not already a bcrypt hash
    if left(new.password, 4) <> '$2a$' and left(new.password, 4) <> '$2b$' then
      new.password := crypt(new.password, gen_salt('bf'));
    end if;
  else
    new.password := null;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_hash_letter_password on public.letters;
create trigger trg_hash_letter_password
before insert or update of password on public.letters
for each row
execute function public.hash_letter_password();

-- -----------------------------------------------------------------------------
-- 3. Row Level Security (RLS) & Table Privileges
-- -----------------------------------------------------------------------------
alter table public.letters enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on table public.letters to anon, authenticated;

-- Anyone can create a letter (no auth required for MVP)
create policy "Allow public insert on letters"
  on public.letters
  for insert
  to anon, authenticated
  with check (true);

-- Direct SELECT is restricted so password hashes and protected content
-- are never leaked; use the RPC functions below to read letters safely.
create policy "Deny direct select on letters"
  on public.letters
  for select
  to anon, authenticated
  using (false);

-- -----------------------------------------------------------------------------
-- 4. Safe Public RPCs for Reading & Verifying Letters
-- -----------------------------------------------------------------------------

-- Returns letter metadata (without content if password-protected)
create or replace function public.get_letter_meta(p_slug text)
returns table (
  id uuid,
  slug text,
  recipient text,
  theme text,
  is_protected boolean,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    l.id,
    l.slug,
    l.recipient,
    l.theme,
    (l.password is not null) as is_protected,
    l.created_at
  from public.letters l
  where l.slug = p_slug
  limit 1;
$$;

-- Returns full letter if unprotected OR if the provided password matches
create or replace function public.get_letter_content(
  p_slug text,
  p_password text default null
)
returns table (
  id uuid,
  slug text,
  recipient text,
  content jsonb,
  theme text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_letter public.letters%rowtype;
begin
  select * into v_letter
  from public.letters l
  where l.slug = p_slug
  limit 1;

  if not found then
    return;
  end if;

  if v_letter.password is not null then
    if p_password is null or v_letter.password <> crypt(p_password, v_letter.password) then
      raise exception 'INVALID_PASSWORD' using errcode = 'P0001';
    end if;
  end if;

  return query
  select
    v_letter.id,
    v_letter.slug,
    v_letter.recipient,
    v_letter.content,
    v_letter.theme,
    v_letter.created_at;
end;
$$;

grant execute on function public.get_letter_meta(text) to anon, authenticated;
grant execute on function public.get_letter_content(text, text) to anon, authenticated;

-- Safely updates an existing letter (verifies current password if protected)
create or replace function public.update_letter(
  p_slug text,
  p_current_password text default null,
  p_recipient text default null,
  p_content jsonb default null,
  p_theme text default null,
  p_new_password text default null,
  p_clear_password boolean default false
)
returns table (
  id uuid,
  slug text,
  recipient text,
  content jsonb,
  theme text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_letter public.letters%rowtype;
  v_next_password text;
begin
  select * into v_letter
  from public.letters l
  where l.slug = p_slug
  limit 1;

  if not found then
    raise exception 'LETTER_NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_letter.password is not null then
    if p_current_password is null or v_letter.password <> crypt(p_current_password, v_letter.password) then
      raise exception 'INVALID_PASSWORD' using errcode = 'P0001';
    end if;
  end if;

  if p_clear_password then
    v_next_password := null;
  elsif p_new_password is not null and char_length(trim(p_new_password)) > 0 then
    v_next_password := trim(p_new_password);
  else
    v_next_password := v_letter.password;
  end if;

  update public.letters l
  set
    recipient = coalesce(nullif(trim(p_recipient), ''), v_letter.recipient),
    content = coalesce(p_content, v_letter.content),
    theme = coalesce(p_theme, v_letter.theme),
    password = v_next_password
  where l.id = v_letter.id
  returning * into v_letter;

  return query
  select
    v_letter.id,
    v_letter.slug,
    v_letter.recipient,
    v_letter.content,
    v_letter.theme,
    v_letter.created_at;
end;
$$;

grant execute on function public.update_letter(text, text, text, jsonb, text, text, boolean) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 5. Storage Bucket for Letter Photos (max 10 photos per letter enforced in UI)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'letter-photos',
  'letter-photos',
  true,
  5242880, -- 5 MB per photo
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

create policy "Public read access for letter photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'letter-photos');

create policy "Public upload access for letter photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'letter-photos');

-- -----------------------------------------------------------------------------
-- 6. Storage Bucket for Letter Audio (optional MP3/WAV/OGG/M4A)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'letter-audio',
  'letter-audio',
  true,
  10485760, -- 10 MB per audio file
  array['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/x-m4a']
)
on conflict (id) do nothing;

create policy "Public read access for letter audio"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'letter-audio');

create policy "Public upload access for letter audio"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'letter-audio');
