create type partner_role as enum ('partner_a', 'partner_b');
create type split_scheme as enum ('equal_50_50', 'custom_ratio', 'full_payer', 'talangan');
create type expense_source as enum ('manual', 'macrodroid_notif', 'email_webhook');
create type webhook_status as enum ('accepted', 'duplicate_ignored', 'filtered_privacy', 'parse_failed');

create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table couples (
  id uuid primary key default gen_random_uuid(),
  workspace_name text not null default 'Ruang Dana Kita',
  invite_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  created_at timestamptz not null default now()
);

create table couple_members (
  couple_id uuid not null references couples(id) on delete cascade,
  user_id uuid not null unique references users(id) on delete cascade,
  role partner_role not null,
  joined_at timestamptz not null default now(),
  primary key (couple_id, user_id),
  unique (couple_id, role)
);

create table ingest_keys (
  user_id uuid primary key references users(id) on delete cascade,
  key_hash text not null unique
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid references couples(id) on delete cascade,
  name text not null,
  slug text not null,
  monthly_budget_idr bigint check (monthly_budget_idr >= 0),
  keywords text[] not null default '{}',
  sort_order smallint not null default 0,
  unique nulls not distinct (couple_id, slug)
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  paid_by_user_id uuid not null,
  title text not null,
  merchant text not null,
  amount_idr bigint not null check (amount_idr > 0),
  split_scheme split_scheme not null default 'equal_50_50',
  ratio_partner_a smallint not null default 50 check (ratio_partner_a between 0 and 100),
  source expense_source not null default 'manual',
  source_app_or_sender text,
  dedupe_hash text,
  matched_source expense_source,
  is_verified boolean not null default false,
  raw_payload_preview text,
  notes text,
  occurred_at timestamptz not null default now(),
  unique (couple_id, dedupe_hash),
  foreign key (couple_id, paid_by_user_id) references couple_members(couple_id, user_id)
);
create index on transactions (couple_id, occurred_at desc);

create table settlements (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples(id) on delete cascade,
  from_user_id uuid not null,
  to_user_id uuid not null,
  amount_idr bigint not null check (amount_idr > 0),
  note text,
  settled_at timestamptz not null default now(),
  check (from_user_id <> to_user_id),
  foreign key (couple_id, from_user_id) references couple_members(couple_id, user_id),
  foreign key (couple_id, to_user_id) references couple_members(couple_id, user_id)
);

create table webhook_logs (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references couples(id) on delete cascade,
  triggered_by_user_id uuid references users(id) on delete set null,
  source expense_source not null check (source <> 'manual'),
  app_or_sender text not null,
  raw_payload jsonb not null default '{}',
  status webhook_status not null,
  dedupe_hash text,
  parsed_amount_idr bigint,
  parsed_merchant text,
  linked_transaction_id uuid references transactions(id) on delete set null,
  reason text not null,
  received_at timestamptz not null default now(),
  check (status <> 'filtered_privacy' or raw_payload = '{}'::jsonb)
);
create index on webhook_logs (couple_id, received_at desc);

create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into users (id, email, display_name, avatar_url)
  values (new.id, new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create function is_couple_member(target uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from couple_members where couple_id = target and user_id = auth.uid());
$$;

create function create_couple(p_name text) returns couples
language plpgsql security definer set search_path = public as $$
declare c couples;
begin
  insert into couples (workspace_name) values (p_name) returning * into c;
  insert into couple_members (couple_id, user_id, role) values (c.id, auth.uid(), 'partner_a');
  return c;
end $$;

create function join_couple(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  select id into v_id from couples where invite_code = upper(trim(p_code));
  if v_id is null then raise exception 'Kode undangan tidak ditemukan'; end if;
  insert into couple_members (couple_id, user_id, role) values (v_id, auth.uid(), 'partner_b');
  return v_id;
end $$;

create function create_ingest_key() returns text
language plpgsql security definer set search_path = public as $$
declare v_key text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  insert into ingest_keys (user_id, key_hash)
  values (auth.uid(), encode(sha256(v_key::bytea), 'hex'))
  on conflict (user_id) do update set key_hash = excluded.key_hash;
  return v_key;
end $$;

-- Satu pembayaran bisa masuk lewat notifikasi dan email dengan nama merchant berbeda,
-- jadi pasangan lintas kanal dicocokkan dari pembayar + nominal + selisih 10 menit.
create function ingest_transaction(
  p_user uuid, p_source expense_source, p_app text, p_amount bigint, p_merchant text,
  p_category_slug text, p_hash text, p_preview text, p_occurred timestamptz
) returns table (status webhook_status, transaction_id uuid)
language plpgsql security definer set search_path = public as $$
declare v_couple uuid; v_id uuid;
begin
  select couple_id into v_couple from couple_members where user_id = p_user;
  if v_couple is null then raise exception 'User belum punya ruang'; end if;
  perform pg_advisory_xact_lock(hashtext(v_couple::text));

  select t.id into v_id from transactions t
    where t.couple_id = v_couple and t.dedupe_hash = p_hash;
  if v_id is not null then return query select 'duplicate_ignored'::webhook_status, v_id; return; end if;

  select t.id into v_id from transactions t
    where t.couple_id = v_couple and t.paid_by_user_id = p_user and t.amount_idr = p_amount
      and t.source <> 'manual' and t.source <> p_source and t.matched_source is null
      and t.occurred_at between p_occurred - interval '10 minutes' and p_occurred + interval '10 minutes'
    order by abs(extract(epoch from t.occurred_at - p_occurred)) limit 1;
  if v_id is not null then
    update transactions set matched_source = p_source where id = v_id;
    return query select 'duplicate_ignored'::webhook_status, v_id; return;
  end if;

  insert into transactions (couple_id, category_id, paid_by_user_id, title, merchant, amount_idr,
    source, source_app_or_sender, dedupe_hash, raw_payload_preview, occurred_at)
  values (v_couple,
    (select c.id from categories c where c.slug = p_category_slug
       and (c.couple_id = v_couple or c.couple_id is null) order by c.couple_id nulls last limit 1),
    p_user, p_merchant, p_merchant, p_amount, p_source, p_app, p_hash, p_preview, p_occurred)
  returning id into v_id;
  return query select 'accepted'::webhook_status, v_id;
end $$;

revoke execute on function ingest_transaction from public, anon, authenticated;
grant execute on function ingest_transaction to service_role;
revoke execute on function create_couple, join_couple, create_ingest_key from public, anon;
grant execute on function create_couple, join_couple, create_ingest_key to authenticated;

alter table users enable row level security;
alter table couples enable row level security;
alter table couple_members enable row level security;
alter table ingest_keys enable row level security;
alter table categories enable row level security;
alter table transactions enable row level security;
alter table settlements enable row level security;
alter table webhook_logs enable row level security;

create policy users_read on users for select using (
  id = auth.uid() or exists (select 1 from couple_members m where m.user_id = users.id and is_couple_member(m.couple_id)));
create policy users_update on users for update using (id = auth.uid()) with check (id = auth.uid());
create policy couples_read on couples for select using (is_couple_member(id));
create policy couples_update on couples for update using (is_couple_member(id)) with check (is_couple_member(id));
create policy members_read on couple_members for select using (is_couple_member(couple_id));
create policy categories_read on categories for select using (couple_id is null or is_couple_member(couple_id));
create policy categories_write on categories for all
  using (is_couple_member(couple_id)) with check (is_couple_member(couple_id));
create policy transactions_all on transactions for all
  using (is_couple_member(couple_id))
  with check (is_couple_member(couple_id) and (category_id is null or exists (
    select 1 from categories c where c.id = category_id and (c.couple_id is null or c.couple_id = transactions.couple_id))));
create policy settlements_all on settlements for all
  using (is_couple_member(couple_id)) with check (is_couple_member(couple_id));
create policy logs_read on webhook_logs for select using (is_couple_member(couple_id));

insert into categories (name, slug, sort_order) values
  ('Makan & Minum', 'makan', 1), ('Belanja Bulanan', 'belanja', 2), ('Transportasi', 'transport', 3),
  ('Hiburan & Kencan', 'hiburan', 4), ('Tagihan & Utilitas', 'tagihan', 5), ('Lainnya', 'lainnya', 6);

alter publication supabase_realtime add table transactions, settlements, webhook_logs;
