-- BetterDesk website inquiries. Review before applying. Nothing here is reachable from a browser:
-- row-level security is on with no policies, and only the server's service role may call the functions.

create table if not exists public.inquiries (
  id            bigint generated always as identity primary key,
  attempt       uuid        not null unique,
  fingerprint   text        not null check (char_length(fingerprint) = 64),
  name          text        not null check (char_length(name)    between 1 and 100),
  company       text        not null check (char_length(company) between 1 and 120),
  email         text        not null check (char_length(email)   between 3 and 254),
  phone         text        not null default '' check (char_length(phone) <= 40),
  sells         text        not null check (char_length(sells)   between 1 and 200),
  volume        text        not null check (volume in ('under 10', '10 to 14', '15 to 39', '40 or more')),
  system        text        not null check (system in ('QuickBooks Online', 'QuickBooks Desktop', 'NetSuite', 'Spreadsheet', 'Other', 'Not sure')),
  notes         text        not null default '' check (char_length(notes) <= 2000),
  notified_at   timestamptz,
  created_at    timestamptz not null default now()
);

create table if not exists public.inquiry_rate (
  bucket        text        primary key check (char_length(bucket) <= 80),
  window_start  timestamptz not null,
  hits          integer     not null
);

alter table public.inquiries    enable row level security;
alter table public.inquiry_rate enable row level security;
revoke all on public.inquiries, public.inquiry_rate from public, anon, authenticated;

create or replace function public.inquiry_rate_hit(p_bucket text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare v_hits integer;
begin
  delete from public.inquiry_rate where window_start < now() - interval '1 day';
  insert into public.inquiry_rate as r (bucket, window_start, hits) values (p_bucket, now(), 1)
  on conflict (bucket) do update set
    hits         = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning r.hits into v_hits;
  return v_hits <= p_max;
end $$;

create or replace function public.inquiry_save(
  p_attempt uuid, p_fingerprint text, p_name text, p_company text, p_email text, p_phone text,
  p_sells text, p_volume text, p_system text, p_notes text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare v_row public.inquiries%rowtype;
begin
  insert into public.inquiries (attempt, fingerprint, name, company, email, phone, sells, volume, system, notes)
  values (p_attempt, p_fingerprint, p_name, p_company, p_email, p_phone, p_sells, p_volume, p_system, p_notes)
  on conflict (attempt) do nothing;
  if found then return jsonb_build_object('status', 'saved', 'notified', false); end if;
  select * into v_row from public.inquiries where attempt = p_attempt;
  if v_row.fingerprint <> p_fingerprint then return jsonb_build_object('status', 'conflict'); end if;
  return jsonb_build_object('status', 'exists', 'notified', v_row.notified_at is not null);
end $$;

create or replace function public.inquiry_mark_notified(p_attempt uuid)
returns void language sql security invoker set search_path = '' as $$
  update public.inquiries set notified_at = coalesce(notified_at, now()) where attempt = p_attempt;
$$;

revoke all on function public.inquiry_rate_hit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.inquiry_save(uuid, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.inquiry_mark_notified(uuid) from public, anon, authenticated;
grant execute on function public.inquiry_rate_hit(text, integer, integer) to service_role;
grant execute on function public.inquiry_save(uuid, text, text, text, text, text, text, text, text, text) to service_role;
grant execute on function public.inquiry_mark_notified(uuid) to service_role;
grant select, insert, update, delete on public.inquiries, public.inquiry_rate to service_role;
