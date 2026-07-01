export const CATEGORIES = [
  {
    id: 'school',
    name: 'School',
    icon: '🏫',
    color: 'from-orange-400 to-pink-400',
    subcategories: [
      { id: 'class-6', name: 'Class 6' },
      { id: 'class-7', name: 'Class 7' },
      { id: 'class-8', name: 'Class 8' },
      { id: 'class-9', name: 'Class 9' },
      { id: 'class-10', name: 'Class 10' },
      { id: 'class-11', name: 'Class 11' },
      { id: 'class-12', name: 'Class 12' },
    ]
  },
  {
    id: 'engineering',
    name: 'Engineering & Technology',
    icon: '⚙️',
    color: 'from-blue-500 to-brand-500',
    subcategories: [
      { id: 'cse', name: 'Computer Science Engineering (CSE)' },
      { id: 'it', name: 'Information Technology (IT)' },
      { id: 'aiml', name: 'AI & Machine Learning (AI/ML)' },
      { id: 'ds', name: 'Data Science' },
      { id: 'ece', name: 'Electronics & Communication (ECE)' },
      { id: 'eee', name: 'Electrical & Electronics (EEE)' },
      { id: 'mech', name: 'Mechanical Engineering' },
      { id: 'civil', name: 'Civil Engineering' },
      { id: 'chemical', name: 'Chemical Engineering' },
      { id: 'biotech', name: 'Biotechnology Engineering' },
      { id: 'other-eng', name: 'Other Engineering Branches' },
    ]
  },
  {
    id: 'bca',
    name: 'BCA',
    icon: '💻',
    color: 'from-violet-500 to-purple-500',
    subcategories: [
      { id: 'bca-sem1', name: 'Semester 1' },
      { id: 'bca-sem2', name: 'Semester 2' },
      { id: 'bca-sem3', name: 'Semester 3' },
      { id: 'bca-sem4', name: 'Semester 4' },
      { id: 'bca-sem5', name: 'Semester 5' },
      { id: 'bca-sem6', name: 'Semester 6' },
    ]
  },
  {
    id: 'bcom',
    name: 'B.Com',
    icon: '📊',
    color: 'from-green-400 to-teal-500',
    subcategories: [
      { id: 'bcom-sem1', name: 'Semester 1' },
      { id: 'bcom-sem2', name: 'Semester 2' },
      { id: 'bcom-sem3', name: 'Semester 3' },
      { id: 'bcom-sem4', name: 'Semester 4' },
      { id: 'bcom-sem5', name: 'Semester 5' },
      { id: 'bcom-sem6', name: 'Semester 6' },
    ]
  },
  {
    id: 'bba',
    name: 'BBA',
    icon: '📈',
    color: 'from-yellow-400 to-orange-400',
    subcategories: [
      { id: 'bba-sem1', name: 'Semester 1' },
      { id: 'bba-sem2', name: 'Semester 2' },
      { id: 'bba-sem3', name: 'Semester 3' },
      { id: 'bba-sem4', name: 'Semester 4' },
      { id: 'bba-sem5', name: 'Semester 5' },
      { id: 'bba-sem6', name: 'Semester 6' },
    ]
  },
  {
    id: 'nursing',
    name: 'B.Sc Nursing',
    icon: '🏥',
    color: 'from-red-400 to-pink-500',
    subcategories: [
      { id: 'nursing-y1', name: 'Year 1' },
      { id: 'nursing-y2', name: 'Year 2' },
      { id: 'nursing-y3', name: 'Year 3' },
      { id: 'nursing-y4', name: 'Year 4' },
    ]
  },
  {
    id: 'bpharm',
    name: 'B.Pharm',
    icon: '💊',
    color: 'from-cyan-400 to-blue-400',
    subcategories: [
      { id: 'bpharm-sem1', name: 'Semester 1' },
      { id: 'bpharm-sem2', name: 'Semester 2' },
      { id: 'bpharm-sem3', name: 'Semester 3' },
      { id: 'bpharm-sem4', name: 'Semester 4' },
      { id: 'bpharm-sem5', name: 'Semester 5' },
      { id: 'bpharm-sem6', name: 'Semester 6' },
      { id: 'bpharm-sem7', name: 'Semester 7' },
      { id: 'bpharm-sem8', name: 'Semester 8' },
    ]
  },
  {
    id: 'dpharm',
    name: 'D.Pharm',
    icon: '🧪',
    color: 'from-indigo-400 to-blue-500',
    subcategories: [
      { id: 'dpharm-y1', name: 'Year 1' },
      { id: 'dpharm-y2', name: 'Year 2' },
    ]
  },
  {
    id: 'bds',
    name: 'BDS',
    icon: '🦷',
    color: 'from-teal-400 to-green-500',
    subcategories: [
      { id: 'bds-y1', name: 'Year 1' },
      { id: 'bds-y2', name: 'Year 2' },
      { id: 'bds-y3', name: 'Year 3' },
      { id: 'bds-y4', name: 'Year 4' },
    ]
  },
  {
    id: 'bpt',
    name: 'BPT',
    icon: '🦺',
    color: 'from-rose-400 to-red-500',
    subcategories: [
      { id: 'bpt-y1', name: 'Year 1' },
      { id: 'bpt-y2', name: 'Year 2' },
      { id: 'bpt-y3', name: 'Year 3' },
      { id: 'bpt-y4', name: 'Year 4' },
    ]
  },
]

export const FILE_TYPES = [
  { id: 'notes', label: 'Notes', color: 'bg-blue-100 text-blue-700' },
  { id: 'ppt', label: 'PPT', color: 'bg-orange-100 text-orange-700' },
  { id: 'paper', label: 'Previous Year Paper', color: 'bg-purple-100 text-purple-700' },
  { id: 'assignment', label: 'Assignment', color: 'bg-green-100 text-green-700' },
  { id: 'lab', label: 'Lab Manual', color: 'bg-pink-100 text-pink-700' },
]

export const SEMESTERS = Array.from({ length: 8 }, (_, i) => ({ id: `sem-${i + 1}`, label: `Semester ${i + 1}` }))

export function getCategoryById(id) {
  return CATEGORIES.find(c => c.id === id)
}

export function getBranchById(catId, branchId) {
  const cat = getCategoryById(catId)
  return cat?.subcategories?.find(s => s.id === branchId)
}

export function getFileTypeInfo(type) {
  return FILE_TYPES.find(f => f.id === type) || { label: type, color: 'bg-slate-100 text-slate-700' }
}
