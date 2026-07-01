import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, ArrowRight, BookOpen, Download, Zap, FolderOpen, FileText, ChevronRight, Star } from 'lucide-react'
import Footer from '../../components/shared/Footer'

const QUICK_CATS = [
  { icon:'🏫', label:'School',        to:'/explorer', color:'bg-amber-50 border-amber-100 text-amber-700' },
  { icon:'⚙️', label:'Engineering',   to:'/explorer', color:'bg-blue-50 border-blue-100 text-blue-700' },
  { icon:'💻', label:'BCA',           to:'/explorer', color:'bg-purple-50 border-purple-100 text-purple-700' },
  { icon:'📊', label:'B.Com',         to:'/explorer', color:'bg-green-50 border-green-100 text-green-700' },
  { icon:'📈', label:'BBA',           to:'/explorer', color:'bg-orange-50 border-orange-100 text-orange-700' },
  { icon:'🏥', label:'Nursing',       to:'/explorer', color:'bg-red-50 border-red-100 text-red-700' },
  { icon:'💊', label:'B.Pharm',       to:'/explorer', color:'bg-cyan-50 border-cyan-100 text-cyan-700' },
  { icon:'🦷', label:'BDS',           to:'/explorer', color:'bg-teal-50 border-teal-100 text-teal-700' },
]

const FEATURES = [
  { icon: FolderOpen, title: 'Organised folders',    desc: 'Materials neatly organised in nested folders — just like a real file explorer.' },
  { icon: FileText,   title: 'PDF & PPT support',    desc: 'View PDFs directly in the browser and download any file instantly.' },
  { icon: Download,   title: 'One-click download',   desc: 'No account needed. Find what you need and download in seconds.' },
]

export default function HomePage() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/search?q=${encodeURIComponent(search.trim())}`)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-surface-50 to-white border-b border-slate-100">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-100/40 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}>
            <span className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-600 border border-brand-100 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
              <Star className="w-3 h-3" /> Free study materials for every student
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight tracking-tight mb-5">
              Your notes.<br />
              <span className="text-brand-600">Organised.</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-xl mx-auto mb-10 leading-relaxed">
              Browse curated study materials in a clean folder explorer. Notes, slides, past papers — for school and college students, free forever.
            </p>

            <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search notes, subjects, courses…"
                  className="input pl-10 h-12 text-base shadow-card" />
              </div>
              <button type="submit" className="btn-primary h-12 px-6 text-base shadow-card">Search</button>
            </form>

            <div className="flex flex-wrap justify-center gap-2">
              {['DBMS Notes','Class 10','BCA Sem 3','Data Structures','Nursing'].map(t => (
                <button key={t} onClick={() => navigate(`/search?q=${encodeURIComponent(t)}`)}
                  className="text-xs px-3 py-1.5 rounded-full border border-slate-200 text-slate-500 hover:border-brand-300 hover:text-brand-600 transition-colors bg-white">
                  {t}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Browse by course</h2>
            <p className="text-slate-500 text-sm mt-1">Pick your stream to explore materials</p>
          </div>
          <Link to="/explorer" className="btn-secondary btn-sm hidden sm:flex">
            Open Explorer <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {QUICK_CATS.map((c, i) => (
            <motion.div key={c.label} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.04 }}>
              <Link to={c.to}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border text-center hover:shadow-card transition-all duration-200 hover:-translate-y-0.5 ${c.color} bg-opacity-50`}>
                <span className="text-2xl">{c.icon}</span>
                <span className="text-xs font-semibold leading-tight">{c.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Explorer CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
          className="relative bg-gradient-to-r from-brand-600 to-indigo-700 rounded-2xl p-8 sm:p-12 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-white rounded-full blur-3xl" />
          </div>
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="flex-1">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                <FolderOpen className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Try the File Explorer</h2>
              <p className="text-blue-100 max-w-md">Navigate through subjects and topics in a Google Drive-style explorer with unlimited folder nesting.</p>
            </div>
            <Link to="/explorer" className="btn flex-shrink-0 px-6 py-3 text-base bg-white text-brand-700 hover:bg-blue-50 font-semibold rounded-xl shadow-lg">
              Open Explorer <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-100 bg-surface-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {FEATURES.map(({ icon:Icon, title, desc }, i) => (
              <motion.div key={title} initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }}
                className="flex gap-4">
                <div className="w-10 h-10 bg-brand-50 border border-brand-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
