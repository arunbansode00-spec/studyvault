import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/shared/Navbar'
import HomePage from './pages/student/HomePage'
import BrowsePage from './pages/student/BrowsePage'
import SearchPage from './pages/student/SearchPage'
import NoteDetailPage from './pages/student/NoteDetailPage'
import ExplorerPage from './pages/student/ExplorerPage'
import SubmitNotePage from './pages/student/SubmitNotePage'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import UploadNotePage from './pages/admin/UploadNotePage'
import ManageNotesPage from './pages/admin/ManageNotesPage'

function Layout({ children }) {
  return <><Navbar />{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
          duration: 3000,
          style: { background:'#fff', color:'#1e293b', borderRadius:'10px', boxShadow:'0 4px 20px rgba(0,0,0,0.08)', border:'1px solid #f1f5f9', fontSize:'14px', fontWeight:500 },
          success: { iconTheme:{ primary:'#10b981', secondary:'#fff' } },
          error:   { iconTheme:{ primary:'#ef4444', secondary:'#fff' } },
        }} />
        <Routes>
          <Route path="/"         element={<Layout><HomePage /></Layout>} />
          <Route path="/browse"   element={<Layout><BrowsePage /></Layout>} />
          <Route path="/search"   element={<Layout><SearchPage /></Layout>} />
          <Route path="/note/:id" element={<Layout><NoteDetailPage /></Layout>} />
          <Route path="/submit"   element={<Layout><SubmitNotePage /></Layout>} />
          <Route path="/explorer" element={<ExplorerPage />} />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="upload" element={<UploadNotePage />} />
            <Route path="notes"  element={<ManageNotesPage />} />
          </Route>

          <Route path="*" element={<Layout>
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl font-black text-slate-100 mb-4">404</div>
                <h2 className="text-xl font-bold text-slate-700 mb-2">Page not found</h2>
                <a href="/" className="btn-primary inline-flex mt-4">Go home</a>
              </div>
            </div>
          </Layout>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
