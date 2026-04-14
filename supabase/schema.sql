-- Tempo Database Schema
-- Run this in your Supabase SQL Editor to set up the database

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Sessions table
create table if not exists sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  type text not null check (type in ('deep-work', 'creative', 'admin', 'meetings', 'learning')),
  planned_duration_min integer,
  actual_duration_sec integer default 0,
  started_at timestamp with time zone default now() not null,
  ended_at timestamp with time zone,
  quality_score integer check (quality_score >= 0 and quality_score <= 100),
  notes text,
  status text not null default 'active' check (status in ('active', 'paused', 'completed', 'cancelled')),
  created_at timestamp with time zone default now() not null
);

-- Distractions table
create table if not exists distractions (
  id uuid default uuid_generate_v4() primary key,
  session_id uuid references sessions(id) on delete cascade not null,
  logged_at timestamp with time zone default now() not null,
  type text not null check (type in ('internal', 'external')),
  category text not null check (category in ('communication', 'software', 'phone', 'person', 'thought', 'other')),
  description text
);

-- Task presets table (for quick task selection)
create table if not exists task_presets (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  use_count integer default 0,
  created_at timestamp with time zone default now() not null
);

-- Row Level Security Policies

-- Sessions: users can only see/modify their own sessions
alter table sessions enable row level security;

create policy "Users can view own sessions"
  on sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert own sessions"
  on sessions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own sessions"
  on sessions for update
  using (auth.uid() = user_id);

create policy "Users can delete own sessions"
  on sessions for delete
  using (auth.uid() = user_id);

-- Distractions: users can only see/modify distractions from their sessions
alter table distractions enable row level security;

create policy "Users can view own distractions"
  on distractions for select
  using (
    exists (
      select 1 from sessions
      where sessions.id = distractions.session_id
      and sessions.user_id = auth.uid()
    )
  );

create policy "Users can insert own distractions"
  on distractions for insert
  with check (
    exists (
      select 1 from sessions
      where sessions.id = distractions.session_id
      and sessions.user_id = auth.uid()
    )
  );

create policy "Users can update own distractions"
  on distractions for update
  using (
    exists (
      select 1 from sessions
      where sessions.id = distractions.session_id
      and sessions.user_id = auth.uid()
    )
  );

create policy "Users can delete own distractions"
  on distractions for delete
  using (
    exists (
      select 1 from sessions
      where sessions.id = distractions.session_id
      and sessions.user_id = auth.uid()
    )
  );

-- Task presets: users can only see/modify their own presets
alter table task_presets enable row level security;

create policy "Users can view own task presets"
  on task_presets for select
  using (auth.uid() = user_id);

create policy "Users can insert own task presets"
  on task_presets for insert
  with check (auth.uid() = user_id);

create policy "Users can update own task presets"
  on task_presets for update
  using (auth.uid() = user_id);

create policy "Users can delete own task presets"
  on task_presets for delete
  using (auth.uid() = user_id);

-- Indexes for performance
create index if not exists sessions_user_id_idx on sessions(user_id);
create index if not exists sessions_started_at_idx on sessions(started_at);
create index if not exists sessions_status_idx on sessions(status);
create index if not exists distractions_session_id_idx on distractions(session_id);
create index if not exists task_presets_user_id_idx on task_presets(user_id);

-- Function to increment task preset usage
create or replace function increment_task_preset_usage(preset_name text, uid uuid)
returns void as $$
begin
  insert into task_presets (user_id, name, use_count)
  values (uid, preset_name, 1)
  on conflict (user_id, name) 
  do update set use_count = task_presets.use_count + 1;
end;
$$ language plpgsql security definer;

-- Add unique constraint for task presets
alter table task_presets add constraint task_presets_user_name_unique unique (user_id, name);
