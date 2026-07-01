import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, File, X, CloudUpload, CheckCircle, ArrowLeft, Info } from 'lucide-react'
import { getAllFolders, submitNoteForReview } from '../../lib/folderApi'
import { FILE_TYPES } from '../../lib/folderConfig'
import toast from 'react-hot-toast'

function formatBytes(b) {
  if (!b) return ''
  if (b < 1024*1024) return (b/1024).toFixed(1)+' KB'
  return (b/(1024*1024)).toFixed(1)+' MB'
}

export default function SubmitNotePage() {
  const [form, setForm] = useState({ title:'', description:'', folder_id:'', file_type:'notes', subject:'', semester:'', uploader_name:'' })
  const [file, setFile] = useState(null)
  const [folders, setFolders] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [drag, setDrag] = useState(false)
  const fileRef = useRef()

  useEffect(() => { getAllFolders().then(setFolders).catch(() => {}) }, [])

  const setF = (k,v) => setForm(f => ({...f,[k]:v}))

  const handleFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['pdf','ppt','pptx'].includes(ext)) { toast.error('Only PDF, PPT, PPTX supported'); return }
    if (f.size > 50*1024*1024) { toast.error('Max 50 MB'); return }
    setFile(f)
    if (!form.title) setF('title', f.name.replace(/\.[^/.]+$/, ''))
    setF('file_type', ['ppt','pptx'].includes(ext) ? 'ppt' : 'notes')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) { toast.error('Please select a file'); return }
    if (!form.title.trim()) { toast.error('Title is required'); return }
    setSubmitting(true)
    try {
      await submitNoteForReview(
        { ...form, folder_id: form.folder_id || null },
        file,
        form.uploader_name || 'Anonymous Student'
      )
      setDone(true)
    } catch (err) {
      toast.error(err.message || 'Submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
        className="card max-w-md w-full p-10 text-center">
        <div className="w-16 h-16 bg-green-50 border border-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-8 h-8 text-green-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Submitted!</h2>
        <p className="text-slate-500 text-sm mb-2">Your note has been sent for admin review.</p>
        <p className="text-slate-400 text-xs mb-7">It will appear on the platform once approved, usually within 24 hours.</p>
        <div className="flex gap-3">
          <Link to="/" className="btn-secondary flex-1 justify-center">Back Home</Link>
          <button onClick={() => { setDone(false); setFile(null); setForm({ title:'',description:'',folder_id:'',file_type:'notes',subject:'',semester:'',uploader_name:'' }) }}
            className="btn-primary flex-1 justify-center">Submit Another</button>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="bg-gradient-to-r from-brand-700 to-indigo-800 text-white py-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white text-sm mb-5 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-2xl font-bold mb-1">Submit a Note</h1>
          <p className="text-blue-200 text-sm">Share your study materials with other students</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Info banner */}
        <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl mb-6 text-sm text-blue-700">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>Your submission will be reviewed by an admin before it becomes publicly visible. No account is required.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="card p-6">
            <h2 className="font-semibold text-slate-700 text-sm mb-4">Your File</h2>
            {!file ? (
              <div
                onDragEnter={() => setDrag(true)} onDragLeave={() => setDrag(false)}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
                onClick={() => fileRef.current?.click()}
                className={`rounded-xl p-10 text-center cursor-pointer border-2 border-dashed transition-colors ${drag ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-surface-50'}`}>
                <CloudUpload className="w-9 h-9 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-600">Drop file or <span className="text-brand-600">browse</span></p>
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
                {!submitting && <button type="button" onClick={() => setFile(null)} className="text-slate-400 hover:text-red-500"><X className="w-4 h-4" /></button>}
              </div>
            )}
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-slate-700 text-sm">About This Note</h2>
            <div>
              <label className="label">Title *</label>
              <input type="text" required value={form.title} onChange={e => setF('title', e.target.value)} className="input" placeholder="e.g., DBMS Unit 2 — ER Diagrams" />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea value={form.description} onChange={e => setF('description', e.target.value)} className="input resize-none" rows={2} placeholder="Brief description of what's covered" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Type</label>
                <select value={form.file_type} onChange={e => setF('file_type', e.target.value)} className="input">
                  {FILE_TYPES.map(ft => <option key={ft.id} value={ft.id}>{ft.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Semester</label>
                <select value={form.semester} onChange={e => setF('semester', e.target.value)} className="input">
                  <option value="">None / N/A</option>
                  {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Semester {n}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Subject</label>
              <input type="text" value={form.subject} onChange={e => setF('subject', e.target.value)} className="input" placeholder="e.g., Database Management Systems" />
            </div>
            <div>
              <label className="label">Category / Folder</label>
              <select value={form.folder_id} onChange={e => setF('folder_id', e.target.value)} className="input">
                <option value="">Not sure / General</option>
                {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Your Name <span className="text-slate-400 normal-case font-normal">(optional)</span></label>
              <input type="text" value={form.uploader_name} onChange={e => setF('uploader_name', e.target.value)} className="input" placeholder="e.g., Arun (stays private, for admin only)" />
            </div>
          </div>

          <button type="submit" disabled={submitting || !file} className="btn-primary w-full justify-center py-3 disabled:opacity-50">
            {submitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Submitting…
              </span>
            ) : <><Upload className="w-4 h-4" /> Submit for Review</>}
          </button>
        </form>
      </div>
    </div>
  )
}
