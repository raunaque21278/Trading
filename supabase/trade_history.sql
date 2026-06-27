-- Optional: run in Supabase SQL editor to enable trade history logging
create table if not exists trade_history (
  id bigint generated always as identity primary key,
  wallet_address text not null,
  token_mint text not null,
  token_symbol text not null,
  side text not null check (side in ('buy', 'sell')),
  input_amount numeric not null,
  output_amount numeric not null,
  route_labels text[] default '{}',
  tx_signature text,
  created_at timestamptz default now()
);

alter table trade_history enable row level security;

create policy "Allow anonymous inserts"
  on trade_history for insert
  with check (true);

create policy "Allow public read"
  on trade_history for select
  using (true);
