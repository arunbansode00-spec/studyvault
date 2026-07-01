import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Folder, AlertTriangle, FileText } from 'lucide-react'
import { FOLDER_COLORS, FILE_TYPES } from '../../lib/folderConfig'

// ── Overlay backdrop ─────────────────────────────────────────
function Overlay({ children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(4px)' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </div>
  )
}

// ── Folder modal (create / rename) ───────────────────────────
export function FolderModal({ mode = 'create', folder, parentName, onSave, onClose }) {
  const [name, setName] = useState(folder?.name || '')
  const [color, setColor] = useState(folder?.color || 'blue')
  const [description, setDescription] = useState(folder?.description || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    try { await onSave({ name: name.trim(), color, description }) }
    finally { setSaving(false) }
  }

  return (
    <Overlay>
      <div className="card w-full max-w-md shadow-modal">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">
            {mode === 'create' ? 'New Folder' : 'Rename Folder'}
          </h2>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4">
          {parentName && (
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5" /> Inside: <span className="font-medium text-slate-700">{parentName}</span>
            </p>
          )}
          <div>
            <label className="label">Folder Name</label>
            <input autoFocus value={name} onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              className="input" placeholder="e.g. Computer Science Engineering" />
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex flex-wrap gap-2">
              {FOLDER_COLORS.map(c => (
                <button key={c.id} onClick={() => setColor(c.id)}
                  className={`w-7 h-7 rounded-lg border-2 transition-all ${color === c.id ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                  style={{ background: c.light }}>
                  <div className="w-full h-full rounded-md flex items-center justify-center">
                    <div className="w-3 h-3 rounded-sm" style={{ background: c.icon }} />
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Description <span className="text-slate-400 normal-case font-normal">(optional)</span></label>
            <input value={description} onChange={e => setDescription(e.target.value)}
              className="input" placeholder="Brief description..." />
          </div>
        </div>
        <div className="flex gap-2.5 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={!name.trim() || saving} className="btn-primary flex-1 justify-center disabled:opacity-50">
            {saving ? 'Saving…' : mode === 'create' ? 'Create Folder' : 'Save'}
          </button>
        </div>
      </div>
    </Overlay>
  )
}

// ── Delete confirm modal ──────────────────────────────────────
export function DeleteModal({ title, description, onConfirm, onClose, loading }) {
  return (
    <Overlay>
      <div className="card w-full max-w-sm shadow-modal">
        <div className="p-6 text-center">
          <div className="w-11 h-11 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <h2 className="font-semibold text-slate-800 mb-1">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
        <div className="flex gap-2.5 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            className="btn flex-1 justify-center px-3.5 py-2 text-sm bg-red-500 hover:bg-red-600 text-white disabled:opacity-50">
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </Overlay>
  )
}

// ── Upload file modal ─────────────────────────────────────────
export function UploadModal({ folders = [], defaultFolderId, onSave, onClose }) {
  const [file, setFile] = useState(null)
  const [form, setForm] = useState({
    title: '', description: '', folder_id: defaultFolderId || '',
    file_type: 'notes', subject: '', semester: '',
  })
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [drag, setDrag] = useState(false)

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['pdf','ppt','pptx'].includes(ext)) { alert('Only PDF, PPT, PPTX'); return }
    if (f.size > 50*1024*1024) { alert('Max 50 MB'); return }
    setFile(f)
    if (!form.title) setF('title', f.name.replace(/\.[^/.]+$/, ''))
    if (['ppt','pptx'].includes(ext)) setF('file_type','ppt')
  }

  const handleSubmit = async () => {
    if (!file || !form.title.trim()) return
    setUploading(true); setProgress(15)
    const iv = setInterval(() => setProgress(p => Math.min(p + 7, 88)), 300)
    try {
      await onSave(form, file)
      clearInterval(iv); setProgress(100)
    } finally {
      setUploading(false)
    }
  }

  return (
    <Overlay>
      <div className="card w-full max-w-lg shadow-modal" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="font-semibold text-slate-800">Upload File</h2>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4">
          {/* Drop zone */}
          {!file ? (
            <div
              onDragEnter={() => setDrag(true)} onDragLeave={() => setDrag(false)}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
              onClick={() => document.getElementById('file-input').click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${drag ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-surface-50'}`}
            >
              <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-600">Drop file here or <span className="text-brand-600">browse</span></p>
              <p className="text-xs text-slate-400 mt-1">PDF, PPT, PPTX — max 50 MB</p>
              <input id="file-input" type="file" accept=".pdf,.ppt,.pptx" className="hidden" onChange={e => handleFile(e.target.files[0])} />
            </div>
          ) : (
            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
              <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size/1024/1024).toFixed(1)} MB</p>
              </div>
              {!uploading && <button onClick={() => setFile(null)} className="text-slate-400 hover:text-red-400"><X className="w-4 h-4" /></button>}
            </div>
          )}

          {/* Progress */}
          {uploading && (
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Uploading…</span><span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {/* Fields */}
          <div>
            <label className="label">Title *</label>
            <input value={form.title} onChange={e => setF('title', e.target.value)} className="input" placeholder="File title" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => setF('description', e.target.value)} className="input resize-none" rows={2} placeholder="Optional description" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Type</label>
              <select value={form.file_type} onChange={e => setF('file_type', e.target.value)} className="input">
                {FILE_TYPES.map(ft => <option key={ft.id} value={ft.id}>{ft.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Semester</label>
              <select value={form.semester} onChange={e => setF('semester', e.target.value)} className="input">
                <option value="">None</option>
                {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Semester {n}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Subject</label>
            <input value={form.subject} onChange={e => setF('subject', e.target.value)} className="input" placeholder="e.g. Database Management Systems" />
          </div>
          <div>
            <label className="label">Folder</label>
            <select value={form.folder_id} onChange={e => setF('folder_id', e.target.value)} className="input">
              <option value="">Root (no folder)</option>
              {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2.5 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSubmit} disabled={!file || !form.title.trim() || uploading}
            className="btn-primary flex-1 justify-center disabled:opacity-50">
            {uploading ? 'Uploading…' : 'Upload File'}
          </button>
        </div>
      </div>
    </Overlay>
  )
}

// ── Bulk upload modal ──────────────────────────────────────────
export function BulkUploadModal({ folders = [], defaultFolderId, onSave, onClose }) {
  const [files, setFiles] = useState([])
  const [folderId, setFolderId] = useState(defaultFolderId || '')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [results, setResults] = useState(null)
  const [drag, setDrag] = useState(false)

  const addFiles = (fileList) => {
    const valid = Array.from(fileList).filter(f => {
      const ext = f.name.split('.').pop().toLowerCase()
      if (!['pdf','ppt','pptx'].includes(ext)) return false
      if (f.size > 50*1024*1024) return false
      return true
    })
    setFiles(prev => [...prev, ...valid])
  }

  const removeFile = (idx) => setFiles(files.filter((_, i) => i !== idx))

  const handleSubmit = async () => {
    if (files.length === 0) return
    setUploading(true)
    setProgress({ done: 0, total: files.length })
    try {
      const res = await onSave(files, folderId || null, (done, total) => setProgress({ done, total }))
      setResults(res)
    } finally {
      setUploading(false)
    }
  }

  const successCount = results?.filter(r => r.success).length || 0
  const failCount = results?.filter(r => !r.success).length || 0

  return (
    <Overlay>
      <div className="card w-full max-w-lg shadow-modal" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="font-semibold text-slate-800">Bulk Upload Files</h2>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4">
          {results ? (
            // ── Results summary ──
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-green-50 border border-green-200">
                <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm text-green-700"><span className="font-semibold">{successCount}</span> file{successCount !== 1 ? 's' : ''} uploaded successfully</p>
              </div>
              {failCount > 0 && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-red-50 border border-red-200">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <p className="text-sm text-red-700"><span className="font-semibold">{failCount}</span> file{failCount !== 1 ? 's' : ''} failed</p>
                </div>
              )}
              <div className="max-h-48 overflow-y-auto space-y-1.5 pt-1">
                {results.map((r, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-surface-50">
                    <span className={r.success ? 'text-green-500' : 'text-red-500'}>{r.success ? '✓' : '✗'}</span>
                    <span className="text-slate-600 truncate flex-1">{r.file}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Drop zone */}
              <div
                onDragEnter={() => setDrag(true)} onDragLeave={() => setDrag(false)}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files) }}
                onClick={() => document.getElementById('bulk-file-input').click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${drag ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-surface-50'}`}
              >
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <svg className="w-5 h-5 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-slate-600">Drop multiple files here or <span className="text-brand-600">browse</span></p>
                <p className="text-xs text-slate-400 mt-1">PDF, PPT, PPTX — max 50 MB each</p>
                <input id="bulk-file-input" type="file" accept=".pdf,.ppt,.pptx" multiple className="hidden" onChange={e => addFiles(e.target.files)} />
              </div>

              {/* File list */}
              {files.length > 0 && (
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  <p className="text-xs text-slate-500 font-medium">{files.length} file{files.length !== 1 ? 's' : ''} selected</p>
                  {files.map((f, i) => (
                    <div key={i} className="flex items-center gap-2.5 px-3 py-2 bg-surface-50 rounded-lg">
                      <FileText className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="text-xs text-slate-600 truncate flex-1">{f.name}</span>
                      <span className="text-xs text-slate-400 flex-shrink-0">{(f.size/1024/1024).toFixed(1)} MB</span>
                      {!uploading && (
                        <button onClick={() => removeFile(i)} className="text-slate-300 hover:text-red-400 flex-shrink-0">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Progress */}
              {uploading && (
                <div>
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Uploading {progress.done} of {progress.total}…</span>
                    <span>{Math.round((progress.done/progress.total)*100)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${(progress.done/progress.total)*100}%` }} />
                  </div>
                </div>
              )}

              {/* Folder select */}
              <div>
                <label className="label">Upload to Folder</label>
                <select value={folderId} onChange={e => setFolderId(e.target.value)} className="input" disabled={uploading}>
                  <option value="">Root (no folder)</option>
                  {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <p className="text-xs text-slate-400">Titles, type, and other details are auto-filled from filenames — you can edit each file afterward.</p>
            </>
          )}
        </div>

        <div className="flex gap-2.5 px-5 pb-5">
          {results ? (
            <button onClick={onClose} className="btn-primary flex-1 justify-center">Done</button>
          ) : (
            <>
              <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleSubmit} disabled={files.length === 0 || uploading}
                className="btn-primary flex-1 justify-center disabled:opacity-50">
                {uploading ? `Uploading…` : `Upload ${files.length || ''} File${files.length !== 1 ? 's' : ''}`}
              </button>
            </>
          )}
        </div>
      </div>
    </Overlay>
  )
}
// ── Bulk move modal ─────────────────────────────────────────────
export function BulkMoveModal({ count, folders = [], onSave, onClose }) {
  const [folderId, setFolderId] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try { await onSave(folderId || null) } finally { setSaving(false) }
  }

  return (
    <Overlay>
      <div className="card w-full max-w-sm shadow-modal">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Move {count} File{count !== 1 ? 's' : ''}</h2>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5">
          <label className="label">Destination Folder</label>
          <select value={folderId} onChange={e => setFolderId(e.target.value)} className="input">
            <option value="">Root (no folder)</option>
            {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        <div className="flex gap-2.5 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center disabled:opacity-50">
            {saving ? 'Moving…' : 'Move Files'}
          </button>
        </div>
      </div>
    </Overlay>
  )
}

export function EditNoteModal({ note, folders = [], onSave, onClose }) {
  const [form, setForm] = useState({
    title: note.title || '', description: note.description || '',
    subject: note.subject || '', semester: note.semester || '',
    file_type: note.file_type || 'notes', folder_id: note.folder_id || '',
  })
  const [saving, setSaving] = useState(false)
  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    try { await onSave(form) } finally { setSaving(false) }
  }

  return (
    <Overlay>
      <div className="card w-full max-w-md shadow-modal" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white">
          <h2 className="font-semibold text-slate-800">Edit File</h2>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="label">Title</label>
            <input value={form.title} onChange={e => setF('title', e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => setF('description', e.target.value)} className="input resize-none" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Type</label>
              <select value={form.file_type} onChange={e => setF('file_type', e.target.value)} className="input text-sm">
                {FILE_TYPES.map(ft => <option key={ft.id} value={ft.id}>{ft.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Semester</label>
              <select value={form.semester} onChange={e => setF('semester', e.target.value)} className="input text-sm">
                <option value="">None</option>
                {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Semester {n}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Subject</label>
            <input value={form.subject} onChange={e => setF('subject', e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Move to Folder</label>
            <select value={form.folder_id} onChange={e => setF('folder_id', e.target.value)} className="input text-sm">
              <option value="">Root (no folder)</option>
              {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2.5 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.title.trim()} className="btn-primary flex-1 justify-center disabled:opacity-50">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </Overlay>
  )
}
