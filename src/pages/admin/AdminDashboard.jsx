import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Download, Layers, FileText, Upload, ArrowRight, TrendingUp, Sparkles, Clock } from 'lucide-react'
import { getDashboardStats, getNotes } from '../../lib/folderApi'
import { getFileType, formatDate } from '../../lib/folderConfig'

function StatCard({ icon: Icon, label, value, glow, loading, delay, highlight }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className={`card p-5 relative overflow-hidden ${highlight ? 'ring-1 ring-amber-200' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: glow + '15' }}>
          <Icon className="w-4 h-4" style={{ color: glow }} />
        </div>
        <TrendingUp className="w-3.5 h-3.5 text-green-400" />
      </div>
      {loading ? (
        <div className="space-y-2"><div className="h-7 skeleton w-14" /><div className="h-3 skeleton w-20" /></div>
      ) : (
        <>
          <div className="text-2xl font-bold text-slate-800">{value}</div>
          <div className="text-xs text-slate-400 mt-0.5">{label}</div>
        </>
      )}
    </motion.div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [recentNotes, setRecentNotes] = useState([])
  const [notesLoading, setNotesLoading] = useState(true)

  useEffect(() => {
    getDashboardStats().then(setStats).catch(() => setStats({ totalNotes:0, totalDownloads:0, totalFolders:0, pendingCount:0 })).finally(() => setStatsLoading(false))
    getNotes(null, '', true).then(notes => setRecentNotes(notes.slice(0, 5))).catch(() => setRecentNotes([])).finally(() => setNotesLoading(false))
  }, [])

  const statCards = [
    { icon: FileText, label: 'Total Notes', value: stats?.totalNotes ?? 0, glow: '#6366f1' },
    { icon: Download, label: 'Total Downloads', value: stats?.totalDownloads ?? 0, glow: '#10b981' },
    { icon: Layers, label: 'Folders', value: stats?.totalFolders ?? 0, glow: '#f59e0b' },
    { icon: Clock, label: 'Pending Review', value: stats?.pendingCount ?? 0, glow: '#ef4444', highlight: (stats?.pendingCount ?? 0) > 0 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-500" /> Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">Welcome back! Here's your overview.</p>
        </div>
        <Link to="/admin/upload" className="btn-primary"><Upload className="w-4 h-4" /> Upload Note</Link>
      </div>

      {stats?.pendingCount > 0 && (
        <Link to="/admin/notes?tab=pending" className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors">
          <Clock className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800 flex-1">
            <span className="font-semibold">{stats.pendingCount}</span> student submission{stats.pendingCount !== 1 ? 's' : ''} waiting for review
          </p>
          <ArrowRight className="w-4 h-4 text-amber-500" />
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map(c => <StatCard key={c.label} {...c} loading={statsLoading} />)}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { to:'/admin/upload', icon:Upload, label:'Upload New Note', desc:'Add PDFs, PPTs or other materials', glow:'#6366f1' },
          { to:'/admin/notes', icon:Layers, label:'Manage Notes', desc:'Edit, approve, delete content', glow:'#10b981' },
        ].map(({ to, icon:Icon, label, desc, glow }) => (
          <Link key={to} to={to} className="card-hover flex items-center gap-4 p-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: glow+'15' }}>
              <Icon className="w-5 h-5" style={{ color: glow }} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-700 text-sm">{label}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300" />
          </Link>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-700 text-sm">Recently Uploaded</h2>
          <Link to="/admin/notes" className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {notesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[1,2,3].map(i => <div key={i} className="h-24 skeleton rounded-xl" />)}
          </div>
        ) : recentNotes.length === 0 ? (
          <div className="card p-8 text-center">
            <FileText className="w-8 h-8 text-slate-200 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No notes yet. <Link to="/admin/upload" className="text-brand-600 hover:underline">Upload the first one</Link></p>
          </div>
        ) : (
          <div className="card divide-y divide-slate-50">
            {recentNotes.map(n => {
              const ft = getFileType(n.file_type)
              return (
                <div key={n.id} className="flex items-center gap-3 px-4 py-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${ft.color}`}>
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{n.title}</p>
                    <p className="text-xs text-slate-400">{formatDate(n.created_at)}</p>
                  </div>
                  {n.status === 'pending' && <span className="badge bg-amber-50 text-amber-600 border border-amber-200 text-xs">Pending</span>}
                  <span className="text-xs text-slate-400">{n.download_count || 0} dl</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
