import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, BookOpen, ArrowLeft, Sparkles } from 'lucide-react'
import { getNotes } from '../../lib/folderApi'
import NoteCard, { NoteCardSkeleton } from '../../components/student/NoteCard'
import Footer from '../../components/shared/Footer'

const POPULAR = ['DBMS', 'Data Structures', 'Class 10 Maths', 'BCA Sem 3', 'Organic Chemistry', 'Digital Electronics']

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [inputValue, setInputValue] = useState(searchParams.get('q') || '')
  const query = searchParams.get('q') || ''
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setInputValue(query)
    if (!query) { setNotes([]); return }
    setLoading(true)
    getNotes(null, query).then(setNotes).catch(() => setNotes([])).finally(() => setLoading(false))
  }, [query])

  const handleSearch = (e) => {
    e.preventDefault()
    if (inputValue.trim()) setSearchParams({ q: inputValue.trim() })
  }

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-brand-700 to-indigo-800 text-white py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-blue-200 hover:text-white text-sm mb-5 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-2xl font-bold mb-5">
            {query ? <>Results for "<span className="text-blue-200">{query}</span>"</> : 'Search Materials'}
          </h1>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" value={inputValue} onChange={e => setInputValue(e.target.value)}
                placeholder="Search by subject, course, topic…"
                className="input pl-9 h-11" autoFocus />
            </div>
            <button type="submit" className="btn-primary h-11 px-5">Search</button>
          </form>
          {!query && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-xs text-blue-200/60 flex items-center gap-1 mr-1"><Sparkles className="w-3 h-3" /> Popular:</span>
              {POPULAR.map(tag => (
                <button key={tag} onClick={() => setSearchParams({ q: tag })}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors">
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {query && !loading && (
          <p className="text-slate-500 mb-6 text-sm">
            Found <span className="font-semibold text-slate-700">{notes.length}</span> result{notes.length !== 1 ? 's' : ''} for "{query}"
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({length:6}).map((_,i) => <NoteCardSkeleton key={i} />)}
          </div>
        ) : !query ? (
          <div className="text-center py-20">
            <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-600 mb-1">Start your search</h3>
            <p className="text-slate-400 text-sm">Enter a subject, course, or topic above</p>
          </div>
        ) : notes.length === 0 ? (
          <div className="text-center py-20 card max-w-sm mx-auto">
            <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-600 mb-1">No results found</h3>
            <p className="text-slate-400 text-sm mb-5">Try different keywords</p>
            <Link to="/browse" className="btn-primary btn-sm">Browse All</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note, i) => (
              <motion.div key={note.id} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.05 }}>
                <NoteCard note={note} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
