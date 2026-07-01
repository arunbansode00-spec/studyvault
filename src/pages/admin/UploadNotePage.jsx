import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, File, X, CloudUpload, Sparkles } from 'lucide-react'
import { getAllFolders, uploadNote } from '../../lib/folderApi'
import { FILE_TYPES } from '../../lib/folderConfig'
import toast from 'react-hot-toast'

const INITIAL = { title:'', description:'', folder_id:'', file_type:'notes', subject:'', semester:'' }

function formatBytes(b) {
  if (!b) return ''
  if (b < 1024*1024) return (b/1024).toFixed(1)+' KB'
  return (b/(1024*1024)).toFixed(1)+' MB'
}

export default function UploadNotePage() {
  const [form, setForm] = useState(INITIAL)
  const [file, setFile] = useState(null)
  const [folders, setFolders] = useState([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const fileRef = useRef()
  const navigate = useNavigate()

  useEffect(() => { getAllFolders().then(setFolders).catch(() => setFolders([])) }, [])

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['pdf','ppt','pptx'].includes(ext)) { toast.error('Only PDF, PPT, PPTX supported'); return }
    if (f.size > 50*1024*1024) { toast.error('Max file size is 50 MB'); return }
    setFile(f)
    if (!form.title) setField('title', f.name.replace(/\.[^/.]+$/, ''))
    setField('file_type', ['ppt','pptx'].includes(ext) ? 'ppt' : 'notes')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) { toast.error('Please select a file'); return }
    if (!form.title.trim()) { toast.error('Title is required'); return }
    setUploading(true); setProgress(10)
    try {
      const iv = setInterval(() => setProgress(p => Math.min(p+8, 88)), 350)
      await uploadNote({ ...form, folder_id: form.folder_id || null }, file, 'approved')
      clearInterval(iv); setProgress(100)
      toast.success('Note uploaded successfully!')
      setTimeout(() => navigate('/admin/notes'), 800)
    } catch (err) {
      toast.error(err.message || 'Upload failed — check Supabase config')
      setUploading(false); setProgress(0)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-brand-500" /> Upload Note
      </h1>
      <p className="text-slate-400 text-sm mb-6">Add study materials for students to browse and download</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card p-6">
          <h2 className="font-semibold text-slate-700 text-sm mb-4">File Upload</h2>
          {!file ? (
            <div
              onDragEnter={() => setDragActive(true)} onDragLeave={() => setDragActive(false)}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files[0]) }}
              onClick={() => fileRef.current?.click()}
              className={`rounded-xl p-10 text-center cursor-pointer transition-colors border-2 border-dashed ${dragActive ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-surface-50'}`}>
              <CloudUpload className="w-9 h-9 mx-auto mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">Drop file here or <span className="text-brand-600">browse</span></p>
              <p className="text-xs text-slate-400 mt-1">PDF, PPT, PPTX — max 50 MB</p>
              <input ref={fileRef} type="file" accept=".pdf,.ppt,.pptx" className="hidden" onChange={e => handleFile(e.target.files[0])} />
            </div>
          ) : (
            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
              <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <File className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{file.name}</p>
                <p className="text-xs text-slate-400">{formatBytes(file.size)}</p>
              </div>
              {!uploading && <button type="button" onClick={() => setFile(null)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>}
            </div>
          )}
          {uploading && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-400 mb-1"><span>Uploading…</span><span>{progress}%</span></div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-slate-700 text-sm">Note Details</h2>
          <div>
            <label className="label">Title *</label>
            <input type="text" required value={form.title} onChange={e => setField('title', e.target.value)} className="input" placeholder="e.g., DBMS Unit 2 Notes" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => setField('description', e.target.value)} className="input resize-none" rows={3} placeholder="Brief description" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select value={form.file_type} onChange={e => setField('file_type', e.target.value)} className="input">
                {FILE_TYPES.map(ft => <option key={ft.id} value={ft.id}>{ft.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Semester</label>
              <select value={form.semester} onChange={e => setField('semester', e.target.value)} className="input">
                <option value="">None</option>
                {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Semester {n}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Subject</label>
            <input type="text" value={form.subject} onChange={e => setField('subject', e.target.value)} className="input" placeholder="e.g., Database Management Systems" />
          </div>
          <div>
            <label className="label">Folder</label>
            <select value={form.folder_id} onChange={e => setField('folder_id', e.target.value)} className="input">
              <option value="">Root (no folder)</option>
              {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={uploading} className="btn-primary flex-1 justify-center py-3 disabled:opacity-50">
            {uploading ? 'Uploading…' : <><Upload className="w-4 h-4" /> Upload Note</>}
          </button>
          <button type="button" onClick={() => { setForm(INITIAL); setFile(null) }} className="btn-secondary px-6">Reset</button>
        </div>
      </form>
    </div>
  )
}
