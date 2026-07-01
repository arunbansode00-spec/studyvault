-- ============================================================
-- StudyVault — Migration: Student Uploads + Admin Approval
-- Run this AFTER supabase_schema.sql, in SQL Editor
-- Safe to re-run (uses IF NOT EXISTS / OR REPLACE everywhere)
-- ============================================================

-- 1. Add status + uploader tracking to notes
alter table public.notes add column if not exists status text not null default 'approved';
alter table public.notes add column if not exists uploaded_by text default 'admin';
-- status: 'pending' (awaiting review), 'approved' (visible to everyone), 'rejected'

create index if not exists notes_status_idx on public.notes(status);

-- 2. Update existing rows: anything already in the table counts as approved
update public.notes set status = 'approved' where status is null;

-- 3. RLS: replace public read policy so only approved notes are publicly visible
drop policy if exists "Public read notes" on public.notes;
create policy "Public read approved notes"
  on public.notes for select
  using (status = 'approved' or auth.role() = 'authenticated');
-- Admins (authenticated) can see pending/rejected too; everyone else only sees approved

-- 4. RLS: allow ANYONE (not just authenticated) to insert a note,
--    but it will default to status='pending' from the app layer
drop policy if exists "Auth insert notes" on public.notes;
create policy "Anyone can submit notes"
  on public.notes for insert
  with check (true);
-- Note: the app always sets status='pending' for non-admin submissions;
-- admins can also insert directly with status='approved'

-- 5. Only admins can update/delete (approve, reject, edit, remove)
drop policy if exists "Auth update notes" on public.notes;
create policy "Auth update notes"
  on public.notes for update
  using (auth.role() = 'authenticated');

drop policy if exists "Auth delete notes" on public.notes;
create policy "Auth delete notes"
  on public.notes for delete
  using (auth.role() = 'authenticated');

-- 6. Storage: allow anyone to upload a file (needed for student submissions)
drop policy if exists "Auth upload files" on storage.objects;
create policy "Anyone can upload files"
  on storage.objects for insert
  with check (bucket_id = 'notes-files');

-- File deletion stays admin-only
drop policy if exists "Auth delete files" on storage.objects;
create policy "Auth delete files"
  on storage.objects for delete
  using (bucket_id = 'notes-files' and auth.role() = 'authenticated');

-- ============================================================
-- DONE. Notes uploaded by students will have status='pending'
-- and only appear publicly once an admin approves them from
-- the Admin → Manage Notes → Pending Review tab.
-- ============================================================
