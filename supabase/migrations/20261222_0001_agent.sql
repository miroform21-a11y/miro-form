-- MIROFORM AI-assistant platform: clients (sites with a subscription), conversations, messages, payments.
--
-- Access model is the same as the CMS: RLS on, no policies, nothing granted to anon / authenticated.
-- Only the Next.js server (service_role, secret key) reads and writes, and it checks the admin session or the
-- client-cabinet session itself before any read of private data. The public chat API only calls the two turn
-- functions below for the client it has resolved from the widget's site id and origin.

create extension if not exists pgcrypto;

create table public.agent_clients (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  name text not null check (length(name) between 1 and 120),
  -- exact origins the widget may call from, e.g. {https://client.com,https://www.client.com}
  origins text[] not null default '{}',
  plan text not null default 'start' check (plan in ('start', 'business', 'pro')),
  status text not null default 'trial' check (status in ('trial', 'active', 'blocked')),
  trial_until date,
  paid_until date,
  -- null = the plan price; otherwise a custom monthly price in UAH
  price_uah integer check (price_uah >= 0),
  -- MIROFORM's own site: works always, never counted as income
  internal boolean not null default false,
  owner jsonb not null default '{}'::jsonb,
  notes text not null default '' check (length(notes) <= 4000),
  config jsonb not null default '{}'::jsonb,
  tg_chat_id text check (tg_chat_id ~ '^-?[0-9]{3,20}$'),
  -- sha256 of the client's cabinet key (the key itself is shown once and never stored)
  cabinet_key_hash text unique check (cabinet_key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.agent_conversations (
  id uuid primary key,
  client_id uuid not null references public.agent_clients (id) on delete cascade,
  started_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  locale text not null default 'uk' check (locale in ('uk', 'en')),
  page text not null default '' check (length(page) <= 500),
  visitor text not null default '' check (length(visitor) <= 64),
  messages integer not null default 0,
  lead boolean not null default false,
  lead_data jsonb,
  model text not null default '',
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0,
  cache_read_tokens bigint not null default 0,
  cache_write_tokens bigint not null default 0,
  cost_usd numeric(12, 6) not null default 0
);
create index agent_conversations_client_recent on public.agent_conversations (client_id, started_at desc);
create index agent_conversations_recent on public.agent_conversations (started_at desc);

create table public.agent_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.agent_conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (length(content) <= 8000),
  created_at timestamptz not null default now()
);
create index agent_messages_conversation on public.agent_messages (conversation_id, id);

create table public.agent_payments (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.agent_clients (id) on delete cascade,
  amount_uah integer not null check (amount_uah >= 0),
  months integer not null default 1 check (months between 0 and 36),
  paid_at date not null default current_date,
  note text not null default '' check (length(note) <= 300),
  created_at timestamptz not null default now()
);
create index agent_payments_recent on public.agent_payments (paid_at desc);

alter table public.agent_clients enable row level security;
alter table public.agent_conversations enable row level security;
alter table public.agent_messages enable row level security;
alter table public.agent_payments enable row level security;
revoke all on public.agent_clients, public.agent_conversations, public.agent_messages, public.agent_payments from public, anon, authenticated;
grant select, insert, update, delete on public.agent_clients, public.agent_conversations, public.agent_messages, public.agent_payments to service_role;
revoke all on sequence public.agent_messages_id_seq, public.agent_payments_id_seq from public, anon, authenticated;
grant usage, select on sequence public.agent_messages_id_seq, public.agent_payments_id_seq to service_role;

/* ---------------- functions ---------------- */

-- Start of the current month in Kyiv time: the chat limits are per calendar month.
create or replace function public.agent_month_start()
returns timestamptz
language sql
stable
as $$
  select (date_trunc('month', now() at time zone 'Europe/Kyiv')) at time zone 'Europe/Kyiv';
$$;

-- Before a visitor message is answered. A new conversation counts as one chat of the month:
-- returns 'ok', 'limit' (monthly chats used up) or 'foreign' (the id belongs to another client).
create or replace function public.agent_begin_turn(p_client uuid, p_conversation uuid, p_limit integer, p_locale text, p_page text, p_visitor text)
returns text
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  owner_id uuid;
  used integer;
begin
  select client_id into owner_id from agent_conversations where id = p_conversation;
  if found then
    return case when owner_id = p_client then 'ok' else 'foreign' end;
  end if;
  -- one new conversation at a time per client, so parallel first messages cannot exceed the limit
  perform pg_advisory_xact_lock(hashtext('agent:' || p_client::text));
  select count(*) into used from agent_conversations where client_id = p_client and started_at >= agent_month_start();
  if p_limit >= 0 and used >= p_limit then
    return 'limit';
  end if;
  insert into agent_conversations (id, client_id, locale, page, visitor)
  values (p_conversation, p_client, coalesce(p_locale, 'uk'), left(coalesce(p_page, ''), 500), left(coalesce(p_visitor, ''), 64))
  on conflict (id) do nothing;
  return 'ok';
end;
$$;

-- After the answer: both messages, the token usage and (when the assistant sent one) the lead.
create or replace function public.agent_end_turn(
  p_conversation uuid, p_user text, p_assistant text, p_model text,
  p_input bigint, p_output bigint, p_cache_read bigint, p_cache_write bigint, p_cost numeric, p_lead jsonb
)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  insert into agent_messages (conversation_id, role, content) values (p_conversation, 'user', left(p_user, 8000));
  if coalesce(p_assistant, '') <> '' then
    insert into agent_messages (conversation_id, role, content) values (p_conversation, 'assistant', left(p_assistant, 8000));
  end if;
  update agent_conversations set
    last_at = now(),
    messages = messages + case when coalesce(p_assistant, '') <> '' then 2 else 1 end,
    model = coalesce(nullif(p_model, ''), model),
    input_tokens = input_tokens + coalesce(p_input, 0),
    output_tokens = output_tokens + coalesce(p_output, 0),
    cache_read_tokens = cache_read_tokens + coalesce(p_cache_read, 0),
    cache_write_tokens = cache_write_tokens + coalesce(p_cache_write, 0),
    cost_usd = cost_usd + coalesce(p_cost, 0),
    lead = lead or p_lead is not null,
    lead_data = coalesce(p_lead, lead_data)
  where id = p_conversation;
end;
$$;

revoke all on function public.agent_month_start(), public.agent_begin_turn(uuid, uuid, integer, text, text, text),
  public.agent_end_turn(uuid, text, text, text, bigint, bigint, bigint, bigint, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.agent_month_start(), public.agent_begin_turn(uuid, uuid, integer, text, text, text),
  public.agent_end_turn(uuid, text, text, text, bigint, bigint, bigint, bigint, numeric, jsonb) to service_role;

-- MIROFORM's own site is a client too, so its chats are logged and its AI cost is counted.
insert into public.agent_clients (slug, name, origins, plan, status, internal, config)
values ('miroform', 'MIROFORM', '{https://www.miro-form.com,https://miro-form.com}', 'pro', 'active', true, '{}'::jsonb)
on conflict (slug) do nothing;
