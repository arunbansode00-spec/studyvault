import { Link } from 'react-router-dom'
import { BookOpen, Heart } from 'lucide-react'
export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-slate-800">StudyVault</span>
          </Link>
          <div className="flex items-center gap-5 text-sm text-slate-400">
            <Link to="/" className="hover:text-slate-600 transition-colors">Home</Link>
            <Link to="/browse" className="hover:text-slate-600 transition-colors">Browse</Link>
            <Link to="/explorer" className="hover:text-slate-600 transition-colors">Explorer</Link>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> for students
          </p>
        </div>
      </div>
    </footer>
  )
}
