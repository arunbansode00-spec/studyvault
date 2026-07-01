import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, Folder, FolderOpen, Plus, MoreHorizontal, Edit2, Trash2, FolderPlus } from 'lucide-react'
import { getFolders } from '../../lib/folderApi'
import { getColor } from '../../lib/folderConfig'

function FolderNode({ folder, depth = 0, activeFolderId, onSelect, isAdmin, onCreateChild, onEdit, onDelete, onDropFile, draggedNoteId }) {
  const [open, setOpen] = useState(false)
  const [children, setChildren] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const isActive = activeFolderId === folder.id
  const col = getColor(folder.color)

  const load = async () => {
    if (loaded) return
    const kids = await getFolders(folder.id)
    setChildren(kids)
    setLoaded(true)
  }

  const toggle = async (e) => {
    e.stopPropagation()
    if (!open) await load()
    setOpen(o => !o)
  }

  const handleSelect = () => {
    onSelect(folder)
    if (!open) { load(); setOpen(true) }
  }

  const handleDragOver = (e) => {
    if (!isAdmin) return
    e.preventDefault()
    setDragOver(true)
  }
  const handleDragLeave = () => setDragOver(false)
  const handleDrop = (e) => {
    if (!isAdmin) return
    e.preventDefault()
    setDragOver(false)
    const noteId = e.dataTransfer.getData('text/note-id')
    if (noteId && onDropFile) onDropFile(noteId, folder.id)
  }

  return (
    <div>
      <div
        className={`tree-item group ${isActive ? 'active' : ''} ${dragOver ? 'ring-2 ring-brand-400 bg-brand-50' : ''}`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={handleSelect}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Expand arrow */}
        <button
          onClick={toggle}
          className="w-4 h-4 flex items-center justify-center flex-shrink-0 text-slate-400 hover:text-slate-600 rounded"
        >
          <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.15 }}>
            <ChevronRight className="w-3 h-3" />
          </motion.div>
        </button>

        {/* Folder icon */}
        <span className="flex-shrink-0">
          {open
            ? <FolderOpen className="w-4 h-4" style={{ color: col.icon }} />
            : <Folder className="w-4 h-4" style={{ color: col.icon }} />}
        </span>

        {/* Name */}
        <span className="flex-1 truncate text-sm">{folder.name}</span>

        {/* Admin menu */}
        {isAdmin && (
          <div className="relative opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <button
              onClick={e => { e.stopPropagation(); setShowMenu(m => !m) }}
              className="p-0.5 rounded hover:bg-slate-200 text-slate-400"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
            {showMenu && (
              <div
                className="absolute right-0 top-6 z-50 bg-white border border-slate-200 rounded-lg shadow-dropdown py-1 w-40"
                onClick={e => e.stopPropagation()}
              >
                <button
                  onClick={() => { setShowMenu(false); onCreateChild(folder) }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 hover:bg-surface-50"
                >
                  <FolderPlus className="w-3.5 h-3.5" /> New subfolder
                </button>
                <button
                  onClick={() => { setShowMenu(false); onEdit(folder) }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 hover:bg-surface-50"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Rename
                </button>
                <div className="divider" />
                <button
                  onClick={() => { setShowMenu(false); onDelete(folder) }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Children */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: 'hidden' }}
          >
            {children.length === 0 && loaded && (
              <div className="text-xs text-slate-400 py-1" style={{ paddingLeft: `${(depth + 1) * 16 + 8}px` }}>
                Empty folder
              </div>
            )}
            {children.map(child => (
              <FolderNode
                key={child.id}
                folder={child}
                depth={depth + 1}
                activeFolderId={activeFolderId}
                onSelect={onSelect}
                isAdmin={isAdmin}
                onCreateChild={onCreateChild}
                onEdit={onEdit}
                onDelete={onDelete}
                onDropFile={onDropFile}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FolderTree({ activeFolderId, onSelect, isAdmin, onCreateRoot, onCreateChild, onEdit, onDelete, refreshKey, onDropFile }) {
  const [roots, setRoots] = useState([])
  const [loading, setLoading] = useState(true)
  const [rootDragOver, setRootDragOver] = useState(false)

  useEffect(() => {
    getFolders(null).then(setRoots).finally(() => setLoading(false))
  }, [refreshKey])

  if (loading) return (
    <div className="p-3 space-y-2">
      {[1,2,3,4].map(i => <div key={i} className="h-7 skeleton" />)}
    </div>
  )

  const handleRootDrop = (e) => {
    if (!isAdmin) return
    e.preventDefault()
    setRootDragOver(false)
    const noteId = e.dataTransfer.getData('text/note-id')
    if (noteId && onDropFile) onDropFile(noteId, null)
  }

  return (
    <div className="flex flex-col h-full">
      {/* All Files shortcut */}
      <div
        className={`tree-item ${!activeFolderId ? 'active' : ''} ${rootDragOver ? 'ring-2 ring-brand-400 bg-brand-50' : ''}`}
        style={{ paddingLeft: '8px' }}
        onClick={() => onSelect(null)}
        onDragOver={e => { if (isAdmin) { e.preventDefault(); setRootDragOver(true) } }}
        onDragLeave={() => setRootDragOver(false)}
        onDrop={handleRootDrop}
      >
        <span className="w-4" />
        <FolderOpen className="w-4 h-4 text-slate-400" />
        <span className="text-sm">All Files</span>
      </div>

      <div className="divider mx-2" />

      {/* Root folders */}
      <div className="flex-1 overflow-y-auto">
        {roots.length === 0 ? (
          <p className="text-xs text-slate-400 px-3 py-2">No folders yet.</p>
        ) : (
          roots.map(f => (
            <FolderNode
              key={f.id}
              folder={f}
              depth={0}
              activeFolderId={activeFolderId}
              onSelect={onSelect}
              isAdmin={isAdmin}
              onCreateChild={onCreateChild}
              onEdit={onEdit}
              onDelete={onDelete}
              onDropFile={onDropFile}
            />
          ))
        )}
      </div>

      {/* Admin: create root folder */}
      {isAdmin && (
        <div className="p-2 border-t border-slate-100">
          <button onClick={onCreateRoot} className="btn-ghost w-full justify-start text-xs text-slate-500 gap-1.5">
            <Plus className="w-3.5 h-3.5" /> New folder
          </button>
        </div>
      )}
    </div>
  )
}
