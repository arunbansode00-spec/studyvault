import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Search, Shield, Menu, X, LogOut, Upload } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { isAdmin, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) { navigate(`/search?q=${encodeURIComponent(search.trim())}`); setMenuOpen(false) }
  }
  const handleSignOut = async () => { await signOut(); toast.success('Signed out'); navigate('/') }

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-14 gap-4">
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-slate-800">StudyVault</span>
          </Link>
          <div className="w-px h-5 bg-slate-200 hidden sm:block" />
          <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-xs">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search files…" className="input pl-8 h-8 text-sm" />
            </div>
          </form>
          <div className="flex-1" />
          <div className="hidden sm:flex items-center gap-2">
            <Link to="/browse" className="btn-ghost text-sm">Browse</Link>
            <Link to="/explorer" className="btn-ghost text-sm">Explorer</Link>
            <Link to="/submit" className="btn-secondary btn-sm">
              <Upload className="w-3.5 h-3.5" /> Submit a Note
            </Link>
            {isAdmin ? (
              <>
                <Link to="/admin" className="btn-primary btn-sm"><Shield className="w-3.5 h-3.5" /> Admin</Link>
                <button onClick={handleSignOut} className="btn-secondary btn-sm"><LogOut className="w-3.5 h-3.5" /></button>
              </>
            ) : (
              <Link to="/admin/login" className="btn-ghost text-sm text-slate-400"><Shield className="w-3.5 h-3.5" /></Link>
            )}
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="sm:hidden btn-icon">
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {menuOpen && (
          <div className="sm:hidden pb-3 space-y-1 animate-slide-up">
            <form onSubmit={handleSearch} className="mb-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search files…" className="input pl-8 text-sm" />
              </div>
            </form>
            <Link to="/browse" onClick={() => setMenuOpen(false)} className="block btn-ghost text-sm">Browse</Link>
            <Link to="/explorer" onClick={() => setMenuOpen(false)} className="block btn-ghost text-sm">Explorer</Link>
            <Link to="/submit" onClick={() => setMenuOpen(false)} className="block btn-ghost text-sm text-brand-600 font-medium">Submit a Note</Link>
            {isAdmin
              ? <><Link to="/admin" onClick={() => setMenuOpen(false)} className="block btn-ghost text-sm text-brand-600">Admin</Link>
                  <button onClick={handleSignOut} className="block btn-ghost text-sm text-red-500">Sign out</button></>
              : <Link to="/admin/login" onClick={() => setMenuOpen(false)} className="block btn-ghost text-sm text-slate-400">Admin</Link>}
          </div>
        )}
      </div>
    </nav>
  )
}
