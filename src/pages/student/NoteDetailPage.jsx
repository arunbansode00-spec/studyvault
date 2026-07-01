import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Download, Eye, FileText, Presentation, Calendar, BookOpen, Tag, Hash, ChevronRight, Share2, ExternalLink } from 'lucide-react'
import { getNote, incrementDownload } from '../../lib/folderApi'
import { getFileType, formatBytes, formatDate } from '../../lib/folderConfig'
import Footer from '../../components/shared/Footer'
import toast from 'react-hot-toast'

const TYPE_CONFIG = {
  notes:      { grad:'from-blue-500 to-indigo-600',   glow:'#3b82f6' },
  ppt:        { grad:'from-orange-400 to-red-500',     glow:'#f97316' },
  paper:      { grad:'from-purple-500 to-pink-500',    glow:'#a855f7' },
  assignment: { grad:'from-green-400 to-teal-500',     glow:'#22c55e' },
  lab:        { grad:'from-cyan-400 to-blue-500',      glow:'#06b6d4' },
}

export default function NoteDetailPage() {
  const { id } = useParams()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    getNote(id).then(setNote).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [id])

  const handleDownload = async () => {
    if (!note?.file_url) return
    setDownloading(true)
    try {
      await incrementDownload(id)
      const a = document.createElement('a')
      a.href = note.file_url; a.download = note.title; a.target = '_blank'
      document.body.appendChild(a); a.click(); document.body.removeChild(a)
      toast.success('Download started!')
    } catch { toast.error('Download failed') }
    finally { setDownloading(false) }
  }

  const handleShare = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast.success('Link copied!') }
    catch { toast.error('Could not copy link') }
  }

  if (loading) return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4 animate-pulse">
        <div className="h-5 skeleton w-32" />
        <div className="h-9 skeleton w-3/4" />
        <div className="h-4 skeleton w-1/2" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          <div className="lg:col-span-2 space-y-3">
            <div className="h-40 skeleton rounded-xl" />
            <div className="h-64 skeleton rounded-xl" />
          </div>
          <div className="h-56 skeleton rounded-xl" />
        </div>
      </div>
    </div>
  )

  if (error || !note) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center card p-10 max-w-sm mx-4">
        <BookOpen className="w-10 h-10 text-slate-200 mx-auto mb-4" />
        <h2 className="font-bold text-slate-700 mb-2">Note Not Found</h2>
        <p className="text-slate-400 text-sm mb-5">This note may have been removed or is pending approval.</p>
        <Link to="/" className="btn-primary btn-sm">Back to Home</Link>
      </div>
    </div>
  )

  const cfg = TYPE_CONFIG[note.file_type] || TYPE_CONFIG.notes
  const ft = getFileType(note.file_type)
  const isPDF = note.file_url?.toLowerCase().endsWith('.pdf')
  const isPPT = ['ppt','pptx'].some(ext => note.file_url?.toLowerCase().includes(`.${ext}`))

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Hero */}
      <div className={`bg-gradient-to-r ${cfg.grad} text-white py-10 relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10" style={{ background: `radial-gradient(ellipse at 80% 50%, white, transparent)` }} />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/browse" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white text-sm mb-5 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Browse
          </Link>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0">
              {isPPT ? <Presentation className="w-7 h-7 text-white" /> : <FileText className="w-7 h-7 text-white" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="badge bg-white/20 text-white border border-white/20">{ft.label}</span>
                {note.semester && <span className="badge bg-white/20 text-white border border-white/20">Semester {note.semester}</span>}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight mb-1">{note.title}</h1>
              {note.description && <p className="text-white/75 text-sm max-w-2xl">{note.description}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            {/* Details */}
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} className="card p-6">
              <h2 className="font-semibold text-slate-700 mb-4 text-sm">File Details</h2>
              <dl className="grid grid-cols-2 gap-4">
                {[
                  { icon:Tag,      label:'Type',    value:ft.label },
                  { icon:Hash,     label:'Semester',value:note.semester ? `Semester ${note.semester}` : null },
                  { icon:BookOpen, label:'Subject', value:note.subject },
                  { icon:Calendar, label:'Uploaded',value:formatDate(note.upload_date||note.created_at) },
                  { icon:Download, label:'Downloads',value:`${note.download_count||0} times` },
                  note.file_size && { icon:FileText, label:'File Size', value:formatBytes(note.file_size) },
                ].filter(Boolean).filter(i => i.value).map(({ icon:Icon, label, value }) => (
                  <div key={label}>
                    <dt className="flex items-center gap-1 text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                      <Icon className="w-3 h-3" /> {label}
                    </dt>
                    <dd className="text-sm text-slate-700">{value}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>

            {/* PDF Preview */}
            {isPDF && note.file_url && (
              <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }} className="card overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
                  <span className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-brand-500" /> Preview
                  </span>
                  <button onClick={() => setShowPreview(!showPreview)} className="text-sm text-brand-600 hover:text-brand-700 font-medium">
                    {showPreview ? 'Hide' : 'Show'} Preview
                  </button>
                </div>
                {showPreview
                  ? <iframe src={`${note.file_url}#toolbar=0`} className="w-full h-[600px]" title={note.title} />
                  : <div className="px-5 py-8 text-center"><p className="text-sm text-slate-400">Click "Show Preview" to view inline</p></div>
                }
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.1 }} className="space-y-4">
            <div className="card p-5 sticky top-20">
              <div className="text-center mb-5">
                <div className={`w-16 h-16 bg-gradient-to-br ${cfg.grad} rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-card`}>
                  {isPPT ? <Presentation className="w-8 h-8 text-white" /> : <FileText className="w-8 h-8 text-white" />}
                </div>
                <p className="text-xs text-slate-400">{formatBytes(note.file_size)}</p>
                <p className="text-xs text-slate-400 mt-0.5">{note.download_count||0} downloads</p>
              </div>
              <div className="space-y-2">
                <button onClick={handleDownload} disabled={downloading} className="btn-primary w-full justify-center disabled:opacity-50">
                  {downloading ? 'Downloading…' : <><Download className="w-4 h-4" /> Download</>}
                </button>
                {isPDF && note.file_url && (
                  <a href={note.file_url} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full justify-center">
                    <ExternalLink className="w-4 h-4" /> Open in Browser
                  </a>
                )}
                <button onClick={handleShare} className="btn-secondary w-full justify-center">
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
              <p className="text-xs text-center text-slate-400 mt-4">Free forever · No signup needed</p>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
