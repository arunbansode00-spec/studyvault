import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useNotes(filters = {}) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [total, setTotal] = useState(0)

  const fetchNotes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let query = supabase
        .from('notes')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })

      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,subject.ilike.%${filters.search}%`)
      }
      if (filters.category) query = query.eq('course', filters.category)
      if (filters.branch) query = query.eq('branch', filters.branch)
      if (filters.semester) query = query.eq('semester', filters.semester)
      if (filters.file_type) query = query.eq('file_type', filters.file_type)

      const pageSize = filters.pageSize || 12
      const page = filters.page || 1
      query = query.range((page - 1) * pageSize, page * pageSize - 1)

      const { data, error: err, count } = await query
      if (err) throw err
      setNotes(data || [])
      setTotal(count || 0)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => { fetchNotes() }, [fetchNotes])

  return { notes, loading, error, total, refetch: fetchNotes }
}

export function useNote(id) {
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) return
    const fetchNote = async () => {
      setLoading(true)
      const { data, error: err } = await supabase
        .from('notes')
        .select('*')
        .eq('id', id)
        .single()
      if (err) setError(err.message)
      else setNote(data)
      setLoading(false)
    }
    fetchNote()
  }, [id])

  return { note, loading, error }
}

export async function incrementDownload(id) {
  await supabase.rpc('increment_download', { note_id: id })
}

export async function uploadNote(noteData, file) {
  // Upload file to storage
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`
  const filePath = `notes/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('notes-files')
    .upload(filePath, file)

  if (uploadError) throw uploadError

  const { data: { publicUrl } } = supabase.storage
    .from('notes-files')
    .getPublicUrl(filePath)

  const { data, error } = await supabase.from('notes').insert([{
    ...noteData,
    file_url: publicUrl,
    file_size: file.size,
    upload_date: new Date().toISOString(),
    download_count: 0,
  }]).select().single()

  if (error) throw error
  return data
}

export async function updateNote(id, noteData) {
  const { data, error } = await supabase
    .from('notes')
    .update(noteData)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteNote(id) {
  const { error } = await supabase.from('notes').delete().eq('id', id)
  if (error) throw error
}

export async function getDashboardStats() {
  const [notesRes, downloadsRes] = await Promise.all([
    supabase.from('notes').select('id, download_count, course, file_type'),
    supabase.from('notes').select('download_count'),
  ])

  const notes = notesRes.data || []
  const totalDownloads = notes.reduce((sum, n) => sum + (n.download_count || 0), 0)
  const courses = [...new Set(notes.map(n => n.course))].length
  const fileTypes = [...new Set(notes.map(n => n.file_type))].length

  return {
    totalNotes: notes.length,
    totalDownloads,
    totalCourses: courses,
    totalFileTypes: fileTypes,
  }
}
