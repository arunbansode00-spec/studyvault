import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Edit, Trash2, Download, FileText, Presentation, Plus, AlertTriangle, X, ExternalLink, Check, Clock, XCircle } from 'lucide-react'
import { getNotes, getPendingNotes, deleteNote, updateNote, approveNote, rejectNote, getAllFolders } from '../../lib/folderApi'
import { getFileType, formatDate } from '../../lib/folderConfig'
import { FILE_TYPES } from '../../lib/folderConfig'
import toast from 'react-hot-toast'

function fmt(d) { return new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) }

function DeleteModal({ note, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:'rgba(15,23,42,0.4)', backdropFilter:'blur(4px)' }}>
      <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} className="card w-full max-w-sm shadow-modal p-6 text-center">
        <div className="w-11 h-11 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
        <h2 className="font-semibold text-slate-800 mb-1">Delete Note?</h2>
        <p className="text-sm text-slate-500 mb-5">"{note?.title}" will be permanently removed.</p>
        <div className="flex gap-2.5">
          <button onClick={onCancel} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            className="btn flex-1 justify-center px-3.5 py-2 text-sm bg-red-500 hover:bg-red-600 text-white disabled:opacity-50">
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

function EditModal({ note, folders, onSave, onClose }) {
  const [form, setForm] = useState({
    title: note.title||'', description: note.description||'',
    subject: note.subject||'', semester: note.semester||'',
    file_type: note.file_type||'notes', folder_id: note.folder_id||'',
  })
  const [saving, setSaving] = useState(false)
  const setF = (k,v) => setForm(f => ({...f,[k]:v}))
  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title required'); return }
    setSaving(true)
    try { await onSave(form); toast.success('Note updated!') }
    catch(err) { toast.error(err.message||'Failed') }
    finally { setSaving(false) }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" style={{ background:'rgba(15,23,42,0.4)', backdropFilter:'blur(4px)' }}>
      <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} className="card w-full max-w-md shadow-modal my-8">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white">
          <h2 className="font-semibold text-slate-800">Edit Note</h2>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3">
          <div><label className="label">Title</label><input value={form.title} onChange={e=>setF('title',e.target.value)} className="input" /></div>
          <div><label className="label">Description</label><textarea value={form.description} onChange={e=>setF('description',e.target.value)} className="input resize-none" rows={2} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Type</label>
              <select value={form.file_type} onChange={e=>setF('file_type',e.target.value)} className="input text-sm">
                {FILE_TYPES.map(ft=><option key={ft.id} value={ft.id}>{ft.label}</option>)}
              </select>
            </div>
            <div><label className="label">Semester</label>
              <select value={form.semester} onChange={e=>setF('semester',e.target.value)} className="input text-sm">
                <option value="">None</option>
                {[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>Semester {n}</option>)}
              </select>
            </div>
          </div>
          <div><label className="label">Subject</label><input value={form.subject} onChange={e=>setF('subject',e.target.value)} className="input" /></div>
          <div><label className="label">Folder</label>
            <select value={form.folder_id} onChange={e=>setF('folder_id',e.target.value)} className="input text-sm">
              <option value="">Root (no folder)</option>
              {folders.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2.5 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center disabled:opacity-50">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

const TABS = [
  { id: 'approved', label: 'Published', icon: Check },
  { id: 'pending',  label: 'Pending Review', icon: Clock },
  { id: 'rejected', label: 'Rejected', icon: XCircle },
]

export default function ManageNotesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState(searchParams.get('tab') || 'approved')
  const [search, setSearch] = useState('')
  const [notes, setNotes] = useState([])
  const [folders, setFolders] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editTarget, setEditTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [all, fl] = await Promise.all([getNotes(null, search, true), getAllFolders()])
      setNotes(all.filter(n => (n.status || 'approved') === tab))
      setFolders(fl)
    } catch { setNotes([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [tab, search])

  const handleDelete = async () => {
    setDeleting(true)
    try { await deleteNote(deleteTarget.id); toast.success('Deleted'); setDeleteTarget(null); load() }
    catch(err) { toast.error(err.message||'Failed') }
    finally { setDeleting(false) }
  }

  const handleApprove = async (note) => {
    await approveNote(note.id)
    toast.success('Approved — now visible to students!')
    load()
  }

  const handleReject = async (note) => {
    await rejectNote(note.id)
    toast.success('Rejected')
    load()
  }

  const handleEdit = async (form) => {
    await updateNote(editTarget.id, { ...form, folder_id: form.folder_id || null })
    setEditTarget(null); load()
  }

  const STATUS_BADGE = {
    approved: 'bg-green-50 text-green-700 border-green-200',
    pending:  'bg-amber-50 text-amber-700 border-amber-200',
    rejected: 'bg-red-50 text-red-600 border-red-200',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Manage Notes</h1>
          <p className="text-slate-400 text-sm mt-0.5">{notes.length} {tab} item{notes.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/admin/upload" className="btn-primary"><Plus className="w-4 h-4" /> Add Note</Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-surface-100 p-1 rounded-xl w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => { setTab(id); setSearchParams({ tab: id }) }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
              tab === id ? 'bg-white text-slate-800 shadow-panel' : 'text-slate-500 hover:text-slate-700'
            }`}>
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        <input type="text" value={search} onChange={e => { setSearch(e.target.value) }}
          placeholder="Search by title, subject…" className="input pl-9" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-50 border-b border-slate-100">
              <tr>
                {['Title / Subject', 'Type', 'Folder', 'Uploaded by', 'Date', 'DLs', 'Actions'].map(h => (
                  <th key={h} className={`px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({length:5}).map((_,i) => (
                  <tr key={i} className="border-b border-slate-50">
                    {Array.from({length:7}).map((_,j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 skeleton rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : notes.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16">
                  <FileText className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">{search ? 'No results' : `No ${tab} notes yet`}</p>
                </td></tr>
              ) : notes.map((note, i) => {
                const ft = getFileType(note.file_type)
                const folder = folders.find(f => f.id === note.folder_id)
                return (
                  <motion.tr key={note.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: i*0.03 }}
                    className="border-b border-slate-50 hover:bg-surface-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 border ${ft.color}`}>
                          {note.file_type === 'ppt' ? <Presentation className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-700 truncate max-w-[180px] text-xs">{note.title}</p>
                          {note.subject && <p className="text-xs text-slate-400 truncate max-w-[180px]">{note.subject}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge border text-xs ${ft.color}`}>{ft.label}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 truncate max-w-[100px]">
                      {folder?.name || <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{note.uploaded_by || 'Admin'}</td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{fmt(note.created_at)}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Download className="w-3 h-3" />{note.download_count || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Approve / reject for pending */}
                        {tab === 'pending' && (
                          <>
                            <button onClick={() => handleApprove(note)}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 transition-colors">
                              <Check className="w-3 h-3" /> Approve
                            </button>
                            <button onClick={() => handleReject(note)}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-colors">
                              <XCircle className="w-3 h-3" /> Reject
                            </button>
                          </>
                        )}
                        {/* Re-approve rejected */}
                        {tab === 'rejected' && (
                          <button onClick={() => handleApprove(note)}
                            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 transition-colors">
                            <Check className="w-3 h-3" /> Approve
                          </button>
                        )}
                        <a href={`/note/${note.id}`} target="_blank" rel="noopener noreferrer"
                          className="btn-icon btn-sm"><ExternalLink className="w-3.5 h-3.5" /></a>
                        <button onClick={() => setEditTarget(note)} className="btn-icon btn-sm"><Edit className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setDeleteTarget(note)} className="btn-icon btn-sm text-red-400 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {deleteTarget && <DeleteModal note={deleteTarget} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} />}
      {editTarget && <EditModal note={editTarget} folders={folders} onSave={handleEdit} onClose={() => setEditTarget(null)} />}
    </div>
  )
}
