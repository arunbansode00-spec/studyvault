import { Link } from 'react-router-dom'
import { Download, FileText, Presentation, Calendar, ArrowUpRight } from 'lucide-react'
import { getFileType, formatBytes, formatDate } from '../../lib/folderConfig'

const TYPE_COLORS = {
  notes:      { top:'#3b82f6', bg:'rgba(59,130,246,0.06)',  border:'rgba(59,130,246,0.15)'  },
  ppt:        { top:'#f97316', bg:'rgba(249,115,22,0.06)',  border:'rgba(249,115,22,0.15)'  },
  paper:      { top:'#a855f7', bg:'rgba(168,85,247,0.06)',  border:'rgba(168,85,247,0.15)'  },
  assignment: { top:'#22c55e', bg:'rgba(34,197,94,0.06)',   border:'rgba(34,197,94,0.15)'   },
  lab:        { top:'#06b6d4', bg:'rgba(6,182,212,0.06)',   border:'rgba(6,182,212,0.15)'   },
}

export default function NoteCard({ note }) {
  const ft = getFileType(note.file_type)
  const tc = TYPE_COLORS[note.file_type] || TYPE_COLORS.notes
  const isPPT = note.file_type === 'ppt'

  return (
    <Link to={`/note/${note.id}`}
      className="group relative flex flex-col rounded-xl overflow-hidden border bg-white transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5"
      style={{ borderColor: 'rgba(226,232,240,1)' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = tc.border; e.currentTarget.style.background = tc.bg }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(226,232,240,1)'; e.currentTarget.style.background = 'white' }}>
      {/* Colour stripe */}
      <div className="h-1 flex-shrink-0" style={{ background: tc.top }} />

      <div className="p-4 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${ft.color}`}>
            {isPPT ? <Presentation className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className={`badge border text-xs ${ft.color}`}>{ft.label}</span>
            <div className="w-5 h-5 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150 -translate-x-1 group-hover:translate-x-0 bg-slate-100">
              <ArrowUpRight className="w-3 h-3 text-slate-500" />
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-sm text-slate-800 line-clamp-2 mb-1 leading-snug group-hover:text-brand-600 transition-colors">
          {note.title}
        </h3>
        {note.subject && <p className="text-xs text-slate-400 truncate mb-3">{note.subject}</p>}

        {/* Chips */}
        {note.semester && (
          <div className="mb-3">
            <span className="text-xs px-2 py-0.5 rounded-md bg-brand-50 text-brand-600 border border-brand-100 font-medium">
              Sem {note.semester}
            </span>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-50">
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Download className="w-3 h-3" /> {note.download_count || 0}
            {note.file_size && <span className="text-slate-300 ml-1">· {formatBytes(note.file_size)}</span>}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-0.5">
            <Calendar className="w-3 h-3" /> {formatDate(note.upload_date || note.created_at)}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function NoteCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-100 bg-white overflow-hidden">
      <div className="h-1 skeleton" />
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="w-9 h-9 skeleton rounded-xl" />
          <div className="w-14 h-5 skeleton rounded-full" />
        </div>
        <div className="w-3/4 h-4 skeleton" />
        <div className="w-1/2 h-3 skeleton" />
        <div className="w-16 h-5 skeleton rounded-md" />
        <div className="flex justify-between pt-2 border-t border-slate-50">
          <div className="w-14 h-3 skeleton" />
          <div className="w-20 h-3 skeleton" />
        </div>
      </div>
    </div>
  )
}
