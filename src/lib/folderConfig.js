export const FOLDER_COLORS = [
  { id:'blue',   bg:'bg-blue-50',   text:'text-blue-600',   border:'border-blue-200',   icon:'#2563eb', light:'#eff6ff' },
  { id:'purple', bg:'bg-purple-50', text:'text-purple-600', border:'border-purple-200', icon:'#9333ea', light:'#faf5ff' },
  { id:'green',  bg:'bg-green-50',  text:'text-green-600',  border:'border-green-200',  icon:'#16a34a', light:'#f0fdf4' },
  { id:'amber',  bg:'bg-amber-50',  text:'text-amber-600',  border:'border-amber-200',  icon:'#d97706', light:'#fffbeb' },
  { id:'red',    bg:'bg-red-50',    text:'text-red-600',    border:'border-red-200',    icon:'#dc2626', light:'#fef2f2' },
  { id:'cyan',   bg:'bg-cyan-50',   text:'text-cyan-600',   border:'border-cyan-200',   icon:'#0891b2', light:'#ecfeff' },
  { id:'pink',   bg:'bg-pink-50',   text:'text-pink-600',   border:'border-pink-200',   icon:'#db2777', light:'#fdf2f8' },
  { id:'slate',  bg:'bg-slate-50',  text:'text-slate-600',  border:'border-slate-200',  icon:'#475569', light:'#f8fafc' },
]

export const FILE_TYPES = [
  { id:'notes',      label:'Notes',              color:'bg-blue-100 text-blue-700 border-blue-200' },
  { id:'ppt',        label:'Presentation',       color:'bg-orange-100 text-orange-700 border-orange-200' },
  { id:'paper',      label:'Previous Year Paper',color:'bg-purple-100 text-purple-700 border-purple-200' },
  { id:'assignment', label:'Assignment',         color:'bg-green-100 text-green-700 border-green-200' },
  { id:'lab',        label:'Lab Manual',         color:'bg-cyan-100 text-cyan-700 border-cyan-200' },
]

export function getColor(id) {
  return FOLDER_COLORS.find(c => c.id === id) || FOLDER_COLORS[0]
}
export function getFileType(id) {
  return FILE_TYPES.find(f => f.id === id) || { label: id, color: 'bg-slate-100 text-slate-600 border-slate-200' }
}
export function formatBytes(bytes) {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}
export function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
}
