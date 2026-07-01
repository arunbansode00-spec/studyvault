import { supabase } from './supabase'

// ── Folders ──────────────────────────────────────────────────
export async function getFolders(parentId = null) {
  const query = supabase.from('folders').select('*').order('name')
  const { data, error } = parentId
    ? await query.eq('parent_id', parentId)
    : await query.is('parent_id', null)
  if (error) throw error
  return data || []
}

export async function getAllFolders() {
  const { data, error } = await supabase.from('folders').select('*').order('name')
  if (error) throw error
  return data || []
}

export async function createFolder(name, parentId = null, color = 'blue', description = '') {
  const { data, error } = await supabase.from('folders')
    .insert([{ name, parent_id: parentId, color, description }])
    .select().single()
  if (error) throw error
  return data
}

export async function updateFolder(id, updates) {
  const { data, error } = await supabase.from('folders')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteFolder(id) {
  const { error } = await supabase.from('folders').delete().eq('id', id)
  if (error) throw error
}

export async function getFolderPath(folderId) {
  const { data, error } = await supabase.rpc('get_folder_path', { folder_id: folderId })
  if (error) throw error
  return data || []
}

// ── Notes ─────────────────────────────────────────────────────
// `includeAll`: when true (admin context), returns notes of every status.
// Default (student/public context) returns only approved notes.
export async function getNotes(folderId = null, search = '', includeAll = false) {
  let query = supabase.from('notes').select('*').order('created_at', { ascending: false })
  if (folderId) query = query.eq('folder_id', folderId)
  if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,subject.ilike.%${search}%`)
  if (!includeAll) query = query.eq('status', 'approved')
  const { data, error } = await query
  if (error) throw error
  return data || []
}

export async function getPendingNotes() {
  const { data, error } = await supabase.from('notes').select('*').eq('status', 'pending').order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function getNote(id) {
  const { data, error } = await supabase.from('notes').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function uploadNote(noteData, file, status = 'approved') {
  const ext = file.name.split('.').pop()
  const path = `notes/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { error: upErr } = await supabase.storage.from('notes-files').upload(path, file)
  if (upErr) throw upErr
  const { data: { publicUrl } } = supabase.storage.from('notes-files').getPublicUrl(path)
  const { data, error } = await supabase.from('notes')
    .insert([{ ...noteData, file_url: publicUrl, file_size: file.size, upload_date: new Date().toISOString(), download_count: 0, status }])
    .select().single()
  if (error) throw error
  return data
}

// Student submission — always goes in as 'pending', regardless of caller input
export async function submitNoteForReview(noteData, file, uploaderName = '') {
  return uploadNote({ ...noteData, uploaded_by: uploaderName || 'Student' }, file, 'pending')
}

export async function approveNote(id) {
  const { data, error } = await supabase.from('notes').update({ status: 'approved' }).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function rejectNote(id) {
  const { data, error } = await supabase.from('notes').update({ status: 'rejected' }).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function uploadNoteBulk(files, folderId, onProgress) {
  const results = []
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const title = file.name.replace(/\.[^/.]+$/, '')
    const ext = file.name.split('.').pop().toLowerCase()
    const file_type = ['ppt','pptx'].includes(ext) ? 'ppt' : 'notes'
    try {
      const note = await uploadNote({ title, folder_id: folderId, file_type, description: '', subject: '', semester: '', course: '', branch: '' }, file)
      results.push({ file: file.name, success: true, note })
    } catch (err) {
      results.push({ file: file.name, success: false, error: err.message })
    }
    if (onProgress) onProgress(i + 1, files.length)
  }
  return results
}

export async function moveNote(id, folderId) {
  const { data, error } = await supabase.from('notes').update({ folder_id: folderId }).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function moveNotesBulk(ids, folderId) {
  const { error } = await supabase.from('notes').update({ folder_id: folderId }).in('id', ids)
  if (error) throw error
}

export async function deleteNotesBulk(ids) {
  const { error } = await supabase.from('notes').delete().in('id', ids)
  if (error) throw error
}

export async function updateNote(id, updates) {
  const { data, error } = await supabase.from('notes').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteNote(id) {
  const { error } = await supabase.from('notes').delete().eq('id', id)
  if (error) throw error
}

export async function incrementDownload(id) {
  await supabase.rpc('increment_download', { note_id: id })
}

export async function getDashboardStats() {
  const [{ data: notes }, { data: folders }] = await Promise.all([
    supabase.from('notes').select('id, download_count, file_type, status'),
    supabase.from('folders').select('id'),
  ])
  const all = notes || []
  const approved = all.filter(n => n.status === 'approved' || !n.status)
  const pending = all.filter(n => n.status === 'pending')
  const totalDownloads = approved.reduce((s, n) => s + (n.download_count || 0), 0)
  return {
    totalNotes: approved.length,
    totalDownloads,
    totalFolders: (folders||[]).length,
    pendingCount: pending.length,
  }
}
