-- ============================================================
-- StudyVault v2 — Folder System Schema
-- Run in: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. FOLDERS TABLE (recursive, unlimited nesting)
create table if not exists public.folders (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  parent_id   uuid references public.folders(id) on delete cascade,
  color       text default 'blue',
  icon        text default 'folder',
  description text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create index if not exists folders_parent_idx on public.folders(parent_id);
create index if not exists folders_created_idx on public.folders(created_at);

-- 2. NOTES TABLE (files, linked to a folder)
create table if not exists public.notes (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  description    text,
  folder_id      uuid references public.folders(id) on delete set null,
  course         text,
  branch         text,
  semester       text,
  subject        text,
  file_type      text default 'notes',
  file_url       text,
  file_size      bigint,
  upload_date    timestamptz default now(),
  download_count integer default 0,
  created_at     timestamptz default now()
);

create index if not exists notes_folder_idx   on public.notes(folder_id);
create index if not exists notes_course_idx   on public.notes(course);
create index if not exists notes_created_idx  on public.notes(created_at desc);
create index if not exists notes_search_idx   on public.notes using gin(
  to_tsvector('english',
    coalesce(title,'') || ' ' ||
    coalesce(description,'') || ' ' ||
    coalesce(subject,'') || ' ' ||
    coalesce(course,'')
  )
);

-- 3. INCREMENT DOWNLOAD RPC
create or replace function public.increment_download(note_id uuid)
returns void language sql security definer as $$
  update public.notes set download_count = download_count + 1 where id = note_id;
$$;

-- 4. GET FOLDER PATH (breadcrumb) RPC
create or replace function public.get_folder_path(folder_id uuid)
returns table(id uuid, name text, depth int) language sql security definer as $$
  with recursive path as (
    select id, name, parent_id, 0 as depth from public.folders where id = folder_id
    union all
    select f.id, f.name, f.parent_id, p.depth + 1
    from public.folders f join path p on f.id = p.parent_id
  )
  select id, name, depth from path order by depth desc;
$$;

-- 5. ROW LEVEL SECURITY
alter table public.folders enable row level security;
alter table public.notes enable row level security;

-- Public read
create policy "Public read folders" on public.folders for select using (true);
create policy "Public read notes"   on public.notes   for select using (true);

-- Auth write (admin only)
create policy "Auth insert folders" on public.folders for insert with check (auth.role()='authenticated');
create policy "Auth update folders" on public.folders for update using (auth.role()='authenticated');
create policy "Auth delete folders" on public.folders for delete using (auth.role()='authenticated');

create policy "Auth insert notes" on public.notes for insert with check (auth.role()='authenticated');
create policy "Auth update notes" on public.notes for update using (auth.role()='authenticated');
create policy "Auth delete notes" on public.notes for delete using (auth.role()='authenticated');

-- 6. STORAGE BUCKET
insert into storage.buckets (id, name, public) values ('notes-files','notes-files',true) on conflict (id) do nothing;

create policy "Public view files"  on storage.objects for select using (bucket_id='notes-files');
create policy "Auth upload files"  on storage.objects for insert with check (bucket_id='notes-files' and auth.role()='authenticated');
create policy "Auth delete files"  on storage.objects for delete using (bucket_id='notes-files' and auth.role()='authenticated');

-- 7. SEED: Default top-level folders
insert into public.folders (name, color, icon, description) values
  ('School', 'amber',  'folder', 'Class 6 to Class 12 study materials'),
  ('Engineering & Technology', 'blue',   'folder', 'B.Tech / B.E. all branches'),
  ('Computer Applications', 'purple', 'folder', 'BCA and related courses'),
  ('Commerce & Management', 'green',  'folder', 'B.Com, BBA and management courses'),
  ('Health Sciences', 'red',    'folder', 'Nursing, Pharmacy, BDS, BPT')
on conflict do nothing;
-- ============================================================
