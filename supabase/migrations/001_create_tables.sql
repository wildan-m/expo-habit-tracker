-- Create the core tables for the habit tracking application.
-- Profiles are linked 1:1 with auth.users via a trigger (see migration 002).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  avatar_url text,
  push_token text,
  notification_hour int not null default 9,
  notification_minute int not null default 0,
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  color text not null default '#3B82F6',
  icon text not null default '🎯',
  frequency text not null default 'daily' check (frequency in ('daily', 'weekly')),
  target_days int[] not null default '{0,1,2,3,4,5,6}',
  reminder_enabled boolean not null default false,
  reminder_hour int not null default 9,
  reminder_minute int not null default 0,
  is_archived boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  completed_at timestamptz not null,
  note text,
  created_at timestamptz not null default now()
);

-- Indexes for common query patterns
create index idx_habits_user_id on public.habits(user_id);
create index idx_habits_user_active on public.habits(user_id) where is_archived = false;
create index idx_habit_logs_habit_id on public.habit_logs(habit_id);
create index idx_habit_logs_user_date on public.habit_logs(user_id, completed_at);

-- Row-level security: users can only access their own data
alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can read their own habits"
  on public.habits for select using (auth.uid() = user_id);

create policy "Users can insert their own habits"
  on public.habits for insert with check (auth.uid() = user_id);

create policy "Users can update their own habits"
  on public.habits for update using (auth.uid() = user_id);

create policy "Users can delete their own habits"
  on public.habits for delete using (auth.uid() = user_id);

create policy "Users can read their own habit logs"
  on public.habit_logs for select using (auth.uid() = user_id);

create policy "Users can insert their own habit logs"
  on public.habit_logs for insert with check (auth.uid() = user_id);

create policy "Users can delete their own habit logs"
  on public.habit_logs for delete using (auth.uid() = user_id);
