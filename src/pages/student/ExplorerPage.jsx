import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Upload, FolderPlus, Download, FileText, Presentation,
  ChevronRight, Home, MoreHorizontal, Eye, Share2, Edit2, Trash2,
  Folder, Grid, List, SlidersHorizontal, X, CheckSquare, Square,
  FolderInput, Layers, GripVertical
} from 'lucide-react'
import FolderTree from '../../components/shared/FolderTree'
import { FolderModal, DeleteModal, UploadModal, EditNoteModal, BulkUploadModal, BulkMoveModal } from '../../components/shared/Modals'
import {
  getFolders, getAllFolders, getNotes, createFolder, updateFolder,
  deleteFolder, uploadNote, uploadNoteBulk, updateNote, deleteNote, incrementDownload, getFolderPath,
  moveNote, moveNotesBulk, deleteNotesBulk
} from '../../lib/folderApi'
import { getColor, getFileType, formatBytes, formatDate } from '../../lib/folderConfig'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

// ── File card ────────────────────────────────────────────────
function FileCard({ note, viewMode, isAdmin, onEdit, onDelete, selected, onToggleSelect, selectMode }) {
  const ft = getFileType(note.file_type)
  const isPDF = note.file_url?.toLowerCase().endsWith('.pdf')

  const handleDownload = async (e) => {
    e.preventDefault(); e.stopPropagation()
    await incrementDownload(note.id)
    const a = document.createElement('a')
    a.href = note.file_url; a.download = note.title; a.target = '_blank'
    document.body.appendChild(a); a.click(); document.body.removeChild(a)
    toast.success('Download started!')
  }

  const handleDragStart = (e) => {
    if (!isAdmin) return
    e.dataTransfer.setData('text/note-id', note.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleCardClick = (e) => {
    if (selectMode) { e.preventDefault(); onToggleSelect(note.id) }
  }

  if (viewMode === 'list') {
    return (
      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
        draggable={isAdmin && !selectMode}
        onDragStart={handleDragStart}
        onClick={handleCardClick}
        className={`group flex items-center gap-3 px-4 py-3 hover:bg-surface-50 border-b border-slate-50 last:border-0 transition-colors ${selected ? 'bg-brand-50' : ''} ${isAdmin && !selectMode ? 'cursor-grab active:cursor-grabbing' : ''}`}>
        {isAdmin && (
          <button onClick={e => { e.stopPropagation(); e.preventDefault(); onToggleSelect(note.id) }} className="flex-shrink-0 text-slate-300 hover:text-brand-500">
            {selected ? <CheckSquare className="w-4 h-4 text-brand-500" /> : <Square className="w-4 h-4" />}
          </button>
        )}
        {isAdmin && !selectMode && <GripVertical className="w-3.5 h-3.5 text-slate-300 flex-shrink-0 hidden sm:block" />}
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${ft.color.replace('border-','').split(' ')[0]}`}>
          {note.file_type === 'ppt' ? <Presentation className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800 truncate">{note.title}</p>
          {note.subject && <p className="text-xs text-slate-400 truncate">{note.subject}</p>}
        </div>
        <span className={`badge border text-xs hidden sm:flex ${ft.color}`}>{ft.label}</span>
        {note.semester && <span className="text-xs text-slate-400 hidden md:block">Sem {note.semester}</span>}
        <span className="text-xs text-slate-400 hidden lg:block">{note.download_count || 0} dl</span>
        <span className="text-xs text-slate-400 hidden xl:block">{formatDate(note.created_at)}</span>
        {!selectMode && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {isPDF && <a href={note.file_url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="btn-icon btn-sm"><Eye className="w-3.5 h-3.5" /></a>}
            <button onClick={handleDownload} className="btn-icon btn-sm"><Download className="w-3.5 h-3.5" /></button>
            {isAdmin && <>
              <button onClick={e => { e.stopPropagation(); onEdit(note) }} className="btn-icon btn-sm"><Edit2 className="w-3.5 h-3.5" /></button>
              <button onClick={e => { e.stopPropagation(); onDelete(note) }} className="btn-icon btn-sm text-red-400 hover:text-red-500 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
            </>}
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
      draggable={isAdmin && !selectMode}
      onDragStart={handleDragStart}
      onClick={handleCardClick}
      className={`group card-hover relative overflow-hidden ${selected ? 'ring-2 ring-brand-400' : ''} ${isAdmin && !selectMode ? 'cursor-grab active:cursor-grabbing' : ''}`}>
      <div className="h-1" style={{ background: ft.color.includes('blue') ? '#3b82f6' : ft.color.includes('orange') ? '#f97316' : ft.color.includes('purple') ? '#a855f7' : ft.color.includes('green') ? '#22c55e' : '#06b6d4', opacity: 0.7 }} />
      {isAdmin && (
        <button onClick={e => { e.stopPropagation(); e.preventDefault(); onToggleSelect(note.id) }}
          className="absolute top-2.5 left-2.5 z-10 bg-white rounded-md shadow-panel p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ opacity: selected ? 1 : undefined }}>
          {selected ? <CheckSquare className="w-4 h-4 text-brand-500" /> : <Square className="w-4 h-4 text-slate-300" />}
        </button>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${ft.color}`}>
            {note.file_type === 'ppt' ? <Presentation className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
          </div>
          <span className={`badge border text-xs flex-shrink-0 ${ft.color}`}>{ft.label}</span>
        </div>
        <h3 className="font-medium text-sm text-slate-800 line-clamp-2 mb-1 leading-snug">{note.title}</h3>
        {note.subject && <p className="text-xs text-slate-400 truncate mb-3">{note.subject}</p>}
        <div className="flex items-center justify-between pt-3 border-t border-slate-50">
          <div className="flex items-center gap-2">
            {isPDF && (
              <a href={note.file_url} target="_blank" rel="noopener noreferrer"
                className="btn-icon btn-sm" title="Preview" onClick={e => e.stopPropagation()}>
                <Eye className="w-3.5 h-3.5" />
              </a>
            )}
            <button onClick={handleDownload} className="btn-icon btn-sm" title="Download">
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
          {isAdmin && !selectMode && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={e => { e.stopPropagation(); onEdit(note) }} className="btn-icon btn-sm"><Edit2 className="w-3.5 h-3.5" /></button>
              <button onClick={e => { e.stopPropagation(); onDelete(note) }} className="btn-icon btn-sm text-red-400 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// ── Subfolder card ───────────────────────────────────────────
function FolderCard({ folder, onClick, isAdmin, onEdit, onDelete }) {
  const col = getColor(folder.color)
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
      onClick={() => onClick(folder)}
      className="group card-hover relative p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${col.bg} border ${col.border}`}>
        <Folder className="w-5 h-5" style={{ color: col.icon }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-slate-800 truncate">{folder.name}</p>
        {folder.description && <p className="text-xs text-slate-400 truncate">{folder.description}</p>}
      </div>
      {isAdmin && (
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={e => { e.stopPropagation(); onEdit(folder) }} className="btn-icon btn-sm"><Edit2 className="w-3.5 h-3.5" /></button>
          <button onClick={e => { e.stopPropagation(); onDelete(folder) }} className="btn-icon btn-sm text-red-400 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      )}
      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
    </motion.div>
  )
}

// ── Main Explorer ─────────────────────────────────────────────
export default function ExplorerPage() {
  const { isAdmin } = useAuth()
  const [activeFolder, setActiveFolder] = useState(null)
  const [breadcrumb, setBreadcrumb] = useState([])
  const [subfolders, setSubfolders] = useState([])
  const [notes, setNotes] = useState([])
  const [allFolders, setAllFolders] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState('grid')
  const [treeKey, setTreeKey] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Modals
  const [modal, setModal] = useState(null) // { type, data }

  // Bulk selection
  const [selectMode, setSelectMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState(new Set())

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }
  const selectAll = () => setSelectedIds(new Set(notes.map(n => n.id)))
  const clearSelection = () => { setSelectedIds(new Set()); setSelectMode(false) }

  const refresh = useCallback(async () => {
    setLoading(true)
    const fid = activeFolder?.id || null
    const [kids, files, flat] = await Promise.all([
      getFolders(fid),
      getNotes(fid, search),
      getAllFolders(),
    ])
    setSubfolders(kids)
    setNotes(files)
    setAllFolders(flat)
    setLoading(false)
  }, [activeFolder, search])

  useEffect(() => { refresh() }, [refresh])

  const navigateTo = async (folder) => {
    setActiveFolder(folder)
    if (!folder) { setBreadcrumb([]); return }
    const path = await getFolderPath(folder.id)
    setBreadcrumb(path)
  }

  // ── Folder actions ──
  const handleCreateFolder = async ({ name, color, description }) => {
    const parentId = modal?.data?.id || activeFolder?.id || null
    await createFolder(name, parentId, color, description)
    toast.success('Folder created!')
    setModal(null); setTreeKey(k => k + 1); refresh()
  }

  const handleRenameFolder = async ({ name, color, description }) => {
    await updateFolder(modal.data.id, { name, color, description })
    toast.success('Folder updated!')
    setModal(null); setTreeKey(k => k + 1); refresh()
  }

  const handleDeleteFolder = async () => {
    await deleteFolder(modal.data.id)
    toast.success('Folder deleted')
    if (activeFolder?.id === modal.data.id) navigateTo(null)
    setModal(null); setTreeKey(k => k + 1); refresh()
  }

  // ── File actions ──
  const handleUpload = async (form, file) => {
    const folderId = form.folder_id || activeFolder?.id || null
    await uploadNote({ ...form, folder_id: folderId }, file)
    toast.success('File uploaded!')
    setModal(null); refresh()
  }

  const handleEditNote = async (form) => {
    await updateNote(modal.data.id, { ...form, folder_id: form.folder_id || null })
    toast.success('File updated!')
    setModal(null); refresh()
  }

  const handleDeleteNote = async () => {
    await deleteNote(modal.data.id)
    toast.success('File deleted')
    setModal(null); refresh()
  }

  // ── Drag & drop move ──
  const handleDropFile = async (noteId, targetFolderId) => {
    try {
      await moveNote(noteId, targetFolderId)
      toast.success('File moved!')
      refresh()
    } catch (err) {
      toast.error('Could not move file')
    }
  }

  // ── Bulk upload ──
  const handleBulkUpload = async (files, folderId, onProgress) => {
    const results = await uploadNoteBulk(files, folderId, onProgress)
    refresh()
    return results
  }

  // ── Bulk move/delete ──
  const handleBulkMove = async (folderId) => {
    try {
      await moveNotesBulk([...selectedIds], folderId || null)
      toast.success(`${selectedIds.size} file(s) moved!`)
      clearSelection(); setModal(null); refresh()
    } catch {
      toast.error('Move failed')
    }
  }

  const handleBulkDelete = async () => {
    try {
      await deleteNotesBulk([...selectedIds])
      toast.success(`${selectedIds.size} file(s) deleted`)
      clearSelection(); setModal(null); refresh()
    } catch {
      toast.error('Delete failed')
    }
  }

  const isEmpty = !loading && subfolders.length === 0 && notes.length === 0

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-surface-50">
      {/* ── Top bar ── */}
      <header className="h-14 bg-white border-b border-slate-100 flex items-center gap-3 px-4 flex-shrink-0 shadow-panel z-20">
        <Link to="/" className="flex items-center gap-2 mr-2">
          <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">S</span>
          </div>
          <span className="font-semibold text-slate-800 text-sm hidden sm:block">StudyVault</span>
        </Link>
        <div className="w-px h-5 bg-slate-200" />

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search files…"
            className="input pl-8 h-8 text-sm"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex-1" />

        {/* View toggle */}
        <div className="flex items-center bg-surface-100 rounded-lg p-0.5">
          <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-colors ${viewMode==='grid' ? 'bg-white shadow-panel text-slate-700' : 'text-slate-400 hover:text-slate-600'}`}>
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-colors ${viewMode==='list' ? 'bg-white shadow-panel text-slate-700' : 'text-slate-400 hover:text-slate-600'}`}>
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

        {isAdmin && (
          <>
            {selectMode ? (
              <button onClick={clearSelection} className="btn-ghost btn-sm text-slate-500">
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            ) : (
              <button onClick={() => setSelectMode(true)} className="btn-ghost btn-sm hidden sm:flex text-slate-500">
                <CheckSquare className="w-3.5 h-3.5" /> Select
              </button>
            )}
            <button onClick={() => setModal({ type: 'createFolder', data: null })} className="btn-secondary btn-sm hidden sm:flex">
              <FolderPlus className="w-3.5 h-3.5" /> New Folder
            </button>
            <button onClick={() => setModal({ type: 'bulkUpload' })} className="btn-secondary btn-sm hidden sm:flex">
              <Layers className="w-3.5 h-3.5" /> Bulk Upload
            </button>
            <button onClick={() => setModal({ type: 'upload' })} className="btn-primary btn-sm">
              <Upload className="w-3.5 h-3.5" /> Upload
            </button>
          </>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar ── */}
        <aside className={`${sidebarOpen ? 'w-56' : 'w-0'} flex-shrink-0 sidebar transition-all duration-200 overflow-hidden z-10`}>
          <div className="w-56 h-full flex flex-col">
            <div className="px-3 pt-3 pb-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-2 mb-1">Folders</p>
            </div>
            <div className="flex-1 overflow-hidden px-2 pb-2">
              <FolderTree
                activeFolderId={activeFolder?.id}
                onSelect={navigateTo}
                isAdmin={isAdmin}
                onCreateRoot={() => setModal({ type: 'createFolder', data: null })}
                onCreateChild={(f) => setModal({ type: 'createFolder', data: f })}
                onEdit={(f) => setModal({ type: 'renameFolder', data: f })}
                onDelete={(f) => setModal({ type: 'deleteFolder', data: f })}
                refreshKey={treeKey}
                onDropFile={handleDropFile}
              />
            </div>
          </div>
        </aside>

        {/* ── Main panel ── */}
        <main className="flex-1 overflow-y-auto min-w-0">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 px-5 py-3 border-b border-slate-100 bg-white sticky top-0 z-10">
            <button onClick={() => setSidebarOpen(o => !o)} className="btn-icon mr-1 hidden sm:flex">
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => navigateTo(null)} className="btn-ghost btn-sm flex items-center gap-1 text-xs">
              <Home className="w-3 h-3" /> All Files
            </button>
            {breadcrumb.map((seg, i) => (
              <span key={seg.id} className="flex items-center gap-1">
                <ChevronRight className="w-3 h-3 text-slate-300" />
                <button
                  onClick={() => navigateTo({ id: seg.id, name: seg.name })}
                  className={`btn-ghost btn-sm text-xs ${i === breadcrumb.length - 1 ? 'text-slate-800 font-medium' : 'text-slate-500'}`}
                >
                  {seg.name}
                </button>
              </span>
            ))}

            <div className="flex-1" />
            {isAdmin && activeFolder && (
              <button onClick={() => setModal({ type: 'createFolder', data: activeFolder })} className="btn-ghost btn-sm text-xs">
                <FolderPlus className="w-3 h-3" /> Subfolder
              </button>
            )}
          </div>

          <div className="p-5">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 skeleton rounded-xl" />)}
              </div>
            ) : isEmpty ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 bg-surface-100 rounded-2xl flex items-center justify-center mb-4">
                  <Folder className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="font-semibold text-slate-600 mb-1">
                  {search ? 'No results found' : 'This folder is empty'}
                </h3>
                <p className="text-sm text-slate-400 mb-5">
                  {search ? 'Try different keywords' : isAdmin ? 'Create a subfolder or upload files here.' : 'No materials here yet.'}
                </p>
                {isAdmin && !search && (
                  <div className="flex gap-2">
                    <button onClick={() => setModal({ type: 'createFolder', data: activeFolder })} className="btn-secondary btn-sm">
                      <FolderPlus className="w-3.5 h-3.5" /> New Folder
                    </button>
                    <button onClick={() => setModal({ type: 'upload' })} className="btn-primary btn-sm">
                      <Upload className="w-3.5 h-3.5" /> Upload File
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <>
                {/* Subfolders */}
                {subfolders.length > 0 && (
                  <div className="mb-6">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Folders</p>
                    <div className={viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
                      : 'card divide-y divide-slate-50'
                    }>
                      {subfolders.map(f => (
                        <FolderCard key={f.id} folder={f} onClick={navigateTo} isAdmin={isAdmin}
                          onEdit={(f) => setModal({ type: 'renameFolder', data: f })}
                          onDelete={(f) => setModal({ type: 'deleteFolder', data: f })} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Files */}
                {notes.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                        Files <span className="text-slate-300 font-normal normal-case">({notes.length})</span>
                      </p>
                      {selectMode && (
                        <button onClick={selectAll} className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                          Select all
                        </button>
                      )}
                    </div>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                        {notes.map(n => (
                          <FileCard key={n.id} note={n} viewMode="grid" isAdmin={isAdmin}
                            onEdit={n => setModal({ type: 'editNote', data: n })}
                            onDelete={n => setModal({ type: 'deleteNote', data: n })}
                            selected={selectedIds.has(n.id)} onToggleSelect={toggleSelect} selectMode={selectMode} />
                        ))}
                      </div>
                    ) : (
                      <div className="card divide-y divide-slate-50 overflow-hidden">
                        {notes.map(n => (
                          <FileCard key={n.id} note={n} viewMode="list" isAdmin={isAdmin}
                            onEdit={n => setModal({ type: 'editNote', data: n })}
                            onDelete={n => setModal({ type: 'deleteNote', data: n })}
                            selected={selectedIds.has(n.id)} onToggleSelect={toggleSelect} selectMode={selectMode} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* ── Floating bulk action bar ── */}
      <AnimatePresence>
        {selectMode && selectedIds.size > 0 && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white rounded-2xl shadow-modal px-4 py-3 flex items-center gap-3">
            <span className="text-sm font-medium">{selectedIds.size} selected</span>
            <div className="w-px h-5 bg-white/20" />
            <button onClick={() => setModal({ type: 'bulkMove' })} className="flex items-center gap-1.5 text-sm hover:text-brand-300 transition-colors px-2 py-1">
              <FolderInput className="w-3.5 h-3.5" /> Move
            </button>
            <button onClick={() => setModal({ type: 'bulkDelete' })} className="flex items-center gap-1.5 text-sm text-red-300 hover:text-red-200 transition-colors px-2 py-1">
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
            <div className="w-px h-5 bg-white/20" />
            <button onClick={clearSelection} className="text-slate-400 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Modals ── */}
      <AnimatePresence>
        {modal?.type === 'createFolder' && (
          <FolderModal mode="create" parentName={modal.data?.name} onSave={handleCreateFolder} onClose={() => setModal(null)} />
        )}
        {modal?.type === 'renameFolder' && (
          <FolderModal mode="rename" folder={modal.data} onSave={handleRenameFolder} onClose={() => setModal(null)} />
        )}
        {modal?.type === 'deleteFolder' && (
          <DeleteModal
            title="Delete Folder?"
            description={`"${modal.data?.name}" and all its contents will be permanently removed.`}
            onConfirm={handleDeleteFolder} onClose={() => setModal(null)} />
        )}
        {modal?.type === 'upload' && (
          <UploadModal folders={allFolders} defaultFolderId={activeFolder?.id} onSave={handleUpload} onClose={() => setModal(null)} />
        )}
        {modal?.type === 'bulkUpload' && (
          <BulkUploadModal folders={allFolders} defaultFolderId={activeFolder?.id} onSave={handleBulkUpload} onClose={() => setModal(null)} />
        )}
        {modal?.type === 'editNote' && (
          <EditNoteModal note={modal.data} folders={allFolders} onSave={handleEditNote} onClose={() => setModal(null)} />
        )}
        {modal?.type === 'deleteNote' && (
          <DeleteModal
            title="Delete File?"
            description={`"${modal.data?.title}" will be permanently removed.`}
            onConfirm={handleDeleteNote} onClose={() => setModal(null)} />
        )}
        {modal?.type === 'bulkMove' && (
          <BulkMoveModal
            count={selectedIds.size}
            folders={allFolders}
            onSave={async (folderId) => { await handleBulkMove(folderId) }}
            onClose={() => setModal(null)}
          />
        )}
        {modal?.type === 'bulkDelete' && (
          <DeleteModal
            title={`Delete ${selectedIds.size} files?`}
            description="These files will be permanently removed. This can't be undone."
            onConfirm={handleBulkDelete} onClose={() => setModal(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
