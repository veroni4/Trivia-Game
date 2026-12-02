-- Profiles: one row per user, holds the public username.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 20),
  created_at timestamptz not null default now()
);

-- Scores: one row per completed game by a logged-in user.
create table public.scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('history','geography','science','music','general','art')),
  score int not null check (score between 0 and 10),
  total int not null default 10 check (total = 10),
  played_at timestamptz not null default now()
);

create index scores_leaderboard_idx on public.scores (category, score desc, played_at asc);
create index scores_all_categories_idx on public.scores (score desc, played_at asc);

-- Create a profile automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, new.raw_user_meta_data ->> 'username');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.scores enable row level security;

create policy "profiles are public" on public.profiles
  for select using (true);

create policy "scores are public" on public.scores
  for select using (true);

create policy "users insert own scores" on public.scores
  for insert with check (auth.uid() = user_id);
