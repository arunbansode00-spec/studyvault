import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, BookOpen, X, SlidersHorizontal } from 'lucide-react'
import { getNotes, getAllFolders } from '../../lib/folderApi'
import { getFileType, FILE_TYPES, formatDate, formatBytes } from '../../lib/folderConfig'
import NoteCard, { NoteCardSkeleton } from '../../components/student/NoteCard'
import Footer from '../../components/shared/Footer'

export default function BrowsePage() {
  const [searchParams] = useSearchParams()
  const [notes, setNotes] = useState([])
  const [folders, setFolders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [fileType, setFileType] = useState('')
  const [folderId, setFolderId] = useState(searchParams.get('folder') || '')

  useEffect(() => {
    setLoading(true)
    Promise.all([getNotes(folderId || null, search), getAllFolders()])
      .then(([n, f]) => {
        setNotes(fileType ? n.filter(note => note.file_type === fileType) : n)
        setFolders(f)
      })
      .catch(() => { setNotes([]); setFolders([]) })
      .finally(() => setLoading(false))
  }, [search, folderId, fileType])

  const activeCount = [folderId, fileType].filter(Boolean).length
  const clearFilters = () => { setFolderId(''); setFileType('') }

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-brand-700 to-indigo-800 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold mb-1">Browse Materials</h1>
          <p className="text-blue-200 text-sm">{notes.length} materials available</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-56 flex-shrink-0 space-y-4">
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Folder</h3>
              <div className="space-y-1">
                <button onClick={() => setFolderId('')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!folderId ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-600 hover:bg-surface-50'}`}>
                  All Folders
                </button>
                {folders.map(f => (
                  <button key={f.id} onClick={() => setFolderId(f.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors truncate ${folderId === f.id ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-600 hover:bg-surface-50'}`}>
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="card p-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Type</h3>
              <div className="space-y-1">
                <button onClick={() => setFileType('')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!fileType ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-600 hover:bg-surface-50'}`}>
                  All Types
                </button>
                {FILE_TYPES.map(ft => (
                  <button key={ft.id} onClick={() => setFileType(ft.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${fileType === ft.id ? 'bg-brand-50 text-brand-700 font-medium' : 'text-slate-600 hover:bg-surface-50'}`}>
                    {ft.label}
                  </button>
                ))}
              </div>
            </div>

            {activeCount > 0 && (
              <button onClick={clearFilters} className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 font-medium px-1">
                <X className="w-3.5 h-3.5" /> Clear filters
              </button>
            )}
          </aside>

          {/* Main */}
          <main className="flex-1 min-w-0">
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by title, subject…" className="input pl-9" />
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({length:6}).map((_,i) => <NoteCardSkeleton key={i} />)}
              </div>
            ) : notes.length === 0 ? (
              <div className="text-center py-20 card">
                <BookOpen className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <h3 className="font-semibold text-slate-600 mb-1">No materials found</h3>
                <p className="text-slate-400 text-sm mb-4">Try adjusting your filters</p>
                <button onClick={clearFilters} className="btn-primary btn-sm">Clear Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {notes.map((note, i) => (
                  <motion.div key={note.id} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.04 }}>
                    <NoteCard note={note} />
                  </motion.div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
      <Footer />
    </div>
  )
}
