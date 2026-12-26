#!/usr/bin/env bash
# Applies the inquiry migration to a throwaway local Postgres and checks who can do what.
# Needs PostgreSQL binaries and a "postgres" OS user. Never point this at a real database.
set -euo pipefail
BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1)
DIR=$(mktemp -d /tmp/bd-pg.XXXXXX); chown postgres "$DIR"
SQL=$(mktemp /tmp/bd-sql.XXXXXX); MIGRATIONS=$(cd "$(dirname "$0")/../supabase/migrations" && pwd); chmod 644 "$SQL"
PORT=54329
as() { runuser -u postgres -- "$@"; }
cleanup() { as "$BIN/pg_ctl" -D "$DIR/d" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$DIR" "$SQL"; }
trap cleanup EXIT
as "$BIN/initdb" -D "$DIR/d" -A trust >/dev/null
as "$BIN/pg_ctl" -D "$DIR/d" -o "-p $PORT -c listen_addresses='' -k $DIR" -w start >/dev/null
q() { as psql -h "$DIR" -p $PORT -d postgres -v ON_ERROR_STOP=1 -qAt "$@"; }
q -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;"
run() { cat "$1" > "$SQL"; q -f "$SQL"; }  # The postgres user may not be able to read the checkout.
NEW="$MIGRATIONS/20261226000000_inquiry_services.sql"
for m in "$MIGRATIONS/"*.sql; do [ "$m" = "$NEW" ] || run "$m"; done
# Somebody wrote before the jobs were asked for. Their inquiry has to come through the change untouched.
q -c "insert into public.inquiries (attempt,fingerprint,name,company,email,sells,volume,system) values ('22222222-2222-4222-8222-222222222222',repeat('c',64),'Old','Old Co','old@example.com','Boxes','15 to 39','Other')"
run "$NEW"; run "$NEW"  # The second time has to change nothing.
fail=0
deny() { if q -c "set role $1; $2" >/dev/null 2>&1; then echo "FAIL: $1 was allowed: $2"; fail=1; else echo "ok   denied  $1: $2"; fi; }
same() { local got; got=$(q -c "set role service_role; $2"); if [ "$got" = "$3" ]; then echo "ok   $1"; else echo "FAIL: $1 (got: $got)"; fail=1; fi; }
SAVE="select public.inquiry_save('11111111-1111-4111-8111-111111111111', repeat('a',64), 'T','C','t@example.com','','S','15 to 39','Other','', array['orders'])"
same "an older inquiry is kept as it was" "select name || '|' || volume || '|' || services::text from public.inquiries" "Old|15 to 39|{}"
q -c "delete from public.inquiries"
for r in anon authenticated; do
  deny $r "select * from public.inquiries"
  deny $r "insert into public.inquiries (attempt,fingerprint,name,company,email,sells,volume,system) values (gen_random_uuid(),repeat('a',64),'x','x','x@x.xx','x','under 10','Other')"
  deny $r "update public.inquiries set name='x'"
  deny $r "delete from public.inquiries"
  deny $r "select * from public.inquiry_rate"
  deny $r "$SAVE"
  deny $r "select public.inquiry_rate_hit('x', 5, 600)"
  deny $r "select public.inquiry_mark_notified('11111111-1111-4111-8111-111111111111')"
done
same "first save is saved"            "$SAVE->>'status'" "saved"
same "same key, same answers exists"  "$SAVE->>'status'" "exists"
same "not yet notified"               "$SAVE->>'notified'" "false"
same "same key, new answers conflict" "select public.inquiry_save('11111111-1111-4111-8111-111111111111', repeat('b',64), 'T','C','t@example.com','','S','15 to 39','Other','', array['orders'])->>'status'" "conflict"
q -c "set role service_role; select public.inquiry_mark_notified('11111111-1111-4111-8111-111111111111')" >/dev/null
same "notified after mark"            "$SAVE->>'notified'" "true"
same "one row only"                   "select count(*) from public.inquiries" "1"
same "bad enum is refused"            "do \$\$ begin perform public.inquiry_save(gen_random_uuid(), repeat('a',64),'T','C','t@example.com','','S','lots','Other','', array['orders']); raise exception 'accepted'; exception when check_violation then null; end \$\$; select 'refused'" "refused"
refuse() { same "$1 is refused" "do \$\$ begin perform public.inquiry_save(gen_random_uuid(), repeat('a',64),'T','C','t@example.com','','S',$2,'Other','', $3); raise exception 'accepted'; exception when check_violation then null; end \$\$; select 'refused'" "refused"; }
refuse "orders without a count"       "''" "array['orders','bills']"
refuse "a job we do not have"         "''" "array['payroll']"
same "bills need no order count"      "select public.inquiry_save('22222222-2222-4222-8222-222222222222', repeat('c',64), 'T','C','t@example.com','','S','','Other','', array['bills'])->>'status'" "saved"
same "the job is kept, no count is"   "select array_to_string(services, ',') || '|' || coalesce(volume, 'none') from public.inquiries where attempt = '22222222-2222-4222-8222-222222222222'" "bills|none"
same "the older website still saves" "select public.inquiry_save('33333333-3333-4333-8333-333333333333', repeat('d',64), 'T','C','t@example.com','','S','15 to 39','Other','')->>'status'" "saved"
same "and says no job"                "select cardinality(services) from public.inquiries where attempt = '33333333-3333-4333-8333-333333333333'" "0"
same "the old way in is gone"         "select count(*) from pg_proc where proname = 'inquiry_save'" "1"
same "rate: hits 1-3 allowed"         "select bool_and(public.inquiry_rate_hit('k', 3, 600)) from generate_series(1,3)" "t"
same "rate: hit 4 refused"            "select public.inquiry_rate_hit('k', 3, 600)" "f"
same "rate: other bucket allowed"     "select public.inquiry_rate_hit('other', 3, 600)" "t"
q -c "update public.inquiry_rate set window_start = now() - interval '11 minutes' where bucket='k'"
same "rate: allowed after the window" "select public.inquiry_rate_hit('k', 3, 600)" "t"
same "row security is on"             "select bool_and(relrowsecurity) from pg_class where relname in ('inquiries','inquiry_rate')" "t"
[ $fail = 0 ] && echo "DB CHECKS PASSED" || { echo "DB CHECKS FAILED"; exit 1; }
