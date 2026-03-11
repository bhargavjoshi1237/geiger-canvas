-- ─────────────────────────────────────────────────────────────────────────────
-- Geiger Canvas — canvas_boards table
-- Run this in your Supabase SQL editor (same project as Geiger Flow)
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists canvas_boards (
  id          uuid        default gen_random_uuid() primary key,

  -- Link to the Geiger Flow project (nullable — standalone boards are allowed)
  project_id  uuid        references flow_projects(id) on delete set null,

  -- Owner
  user_id     uuid        not null references auth.users(id) on delete cascade,

  -- Metadata
  name        text        not null default 'Untitled Board',
  description text        not null default '',

  -- Excalidraw canvas state
  elements    jsonb       not null default '[]'::jsonb,   -- ExcalidrawElement[]
  app_state   jsonb       not null default '{}'::jsonb,   -- Partial<AppState>
  files       jsonb       not null default '{}'::jsonb,   -- BinaryFiles map

  -- Timestamps
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
create index if not exists canvas_boards_user_id_idx      on canvas_boards (user_id);
create index if not exists canvas_boards_project_id_idx   on canvas_boards (project_id);
create index if not exists canvas_boards_updated_at_idx   on canvas_boards (updated_at desc);

-- ── Row-Level Security ────────────────────────────────────────────────────────
alter table canvas_boards enable row level security;

-- Users can only see their own boards
create policy "Users can view own boards"
  on canvas_boards for select
  using (auth.uid() = user_id);

-- Users can create boards for themselves
create policy "Users can create own boards"
  on canvas_boards for insert
  with check (auth.uid() = user_id);

-- Users can update their own boards
create policy "Users can update own boards"
  on canvas_boards for update
  using (auth.uid() = user_id);

-- Users can delete their own boards
create policy "Users can delete own boards"
  on canvas_boards for delete
  using (auth.uid() = user_id);

-- ── auto-update updated_at on every PATCH ────────────────────────────────────
create or replace function update_canvas_boards_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists canvas_boards_updated_at on canvas_boards;
create trigger canvas_boards_updated_at
  before update on canvas_boards
  for each row execute function update_canvas_boards_updated_at();
