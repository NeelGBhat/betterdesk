-- Which of the four jobs an inquiry is about. Additive: every row that exists stays as it is.
-- Review before applying. Apply it first and put the new website up after it: the older website keeps working in between,
-- because it can leave out p_services. The new website can't save an inquiry without it. Running it twice changes nothing.

alter table public.inquiries add column if not exists services text[] not null default '{}'
  constraint inquiries_services_known check (services <@ array['quotes', 'orders', 'bills', 'collections']::text[] and cardinality(services) <= 4);

-- How many orders arrive in a day matters to Orders alone. Somebody who asks about bills must not have to make a number up.
alter table public.inquiries alter column volume drop not null;
alter table public.inquiries drop constraint if exists inquiries_volume_for_orders;
alter table public.inquiries add constraint inquiries_volume_for_orders check (volume is not null or not ('orders' = any (services)));

drop function if exists public.inquiry_save(uuid, text, text, text, text, text, text, text, text, text);
create or replace function public.inquiry_save(
  p_attempt uuid, p_fingerprint text, p_name text, p_company text, p_email text, p_phone text,
  p_sells text, p_volume text, p_system text, p_notes text, p_services text[] default '{}')
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare v_row public.inquiries%rowtype;
begin
  insert into public.inquiries (attempt, fingerprint, name, company, email, phone, sells, volume, system, notes, services)
  values (p_attempt, p_fingerprint, p_name, p_company, p_email, p_phone, p_sells, nullif(p_volume, ''), p_system, p_notes, p_services)
  on conflict (attempt) do nothing;
  if found then return jsonb_build_object('status', 'saved', 'notified', false); end if;
  select * into v_row from public.inquiries where attempt = p_attempt;
  if v_row.fingerprint <> p_fingerprint then return jsonb_build_object('status', 'conflict'); end if;
  return jsonb_build_object('status', 'exists', 'notified', v_row.notified_at is not null);
end $$;

revoke all on function public.inquiry_save(uuid, text, text, text, text, text, text, text, text, text, text[]) from public, anon, authenticated;
grant execute on function public.inquiry_save(uuid, text, text, text, text, text, text, text, text, text, text[]) to service_role;
