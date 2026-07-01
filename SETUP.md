# StudyVault — Complete Setup Guide

## 🗂 Project Structure

```
studyvault/
├── src/
│   ├── components/
│   │   ├── shared/
│   │   │   ├── Navbar.jsx          # Top navigation bar
│   │   │   └── Footer.jsx          # Site footer
│   │   ├── student/
│   │   │   └── NoteCard.jsx        # Note card + skeleton
│   │   └── admin/
│   ├── context/
│   │   └── AuthContext.jsx         # Auth state + hooks
│   ├── hooks/
│   │   └── useNotes.js             # Data fetching + CRUD
│   ├── lib/
│   │   ├── supabase.js             # Supabase client
│   │   └── categories.js           # Categories data
│   ├── pages/
│   │   ├── student/
│   │   │   ├── HomePage.jsx        # Landing page
│   │   │   ├── BrowsePage.jsx      # Browse + filter
│   │   │   ├── SearchPage.jsx      # Search results
│   │   │   └── NoteDetailPage.jsx  # Note viewer + download
│   │   └── admin/
│   │       ├── AdminLoginPage.jsx  # Admin sign-in
│   │       ├── AdminLayout.jsx     # Sidebar layout
│   │       ├── AdminDashboard.jsx  # Stats overview
│   │       ├── UploadNotePage.jsx  # Upload form
│   │       └── ManageNotesPage.jsx # Edit/delete table
│   ├── App.jsx                     # Routes
│   └── main.jsx
├── supabase_schema.sql             # Run in Supabase SQL Editor
├── vercel.json                     # Vercel SPA config
├── .env.example                    # Rename to .env.local
└── SETUP.md                        # This file
```

---

## ⚡ Step 1 — Create Supabase Project

1. Go to **https://app.supabase.com** and sign up / log in
2. Click **"New Project"**
3. Fill in:
   - **Project name**: `studyvault`
   - **Database password**: (save this!)
   - **Region**: Choose nearest to your users
4. Click **Create project** — wait ~2 minutes

---

## 🗄 Step 2 — Set Up the Database

1. In your Supabase project, go to **SQL Editor** (left sidebar)
2. Click **"New query"**
3. Open the file `supabase_schema.sql` from this project
4. Paste the entire contents and click **Run**
5. You should see: *"Success. No rows returned"*

This creates:
- ✅ `notes` table with all required columns
- ✅ Search indexes for fast queries
- ✅ `increment_download` RPC function
- ✅ Row Level Security policies
- ✅ `notes-files` storage bucket with public access

---

## 👤 Step 3 — Create Admin Account

1. In Supabase, go to **Authentication → Users**
2. Click **"Add user"** → **"Create new user"**
3. Enter:
   - **Email**: `admin@studyvault.com` (or your preferred email)
   - **Password**: Choose a strong password
4. Click **Create user**

> ⚠️ The email you use here **must match** `VITE_ADMIN_EMAIL` in your `.env.local`

---

## 🔑 Step 4 — Get API Keys

1. In Supabase, go to **Settings → API**
2. Copy:
   - **Project URL** (looks like `https://abcxyz.supabase.co`)
   - **anon / public** key (long string starting with `eyJ...`)

---

## ⚙️ Step 5 — Configure Environment

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env .env.local
   ```

2. Edit `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGc...your-key...
   VITE_ADMIN_EMAIL=admin@studyvault.com
   ```

---

## 🚀 Step 6 — Run Locally

```bash
npm install
npm run dev
```

Open **http://localhost:5173**

- Student site: `http://localhost:5173`
- Admin login: `http://localhost:5173/admin/login`

---

## 🌐 Step 7 — Deploy to Vercel

### Option A: Vercel CLI
```bash
npm install -g vercel
vercel --prod
```

### Option B: Vercel Dashboard
1. Push this project to GitHub
2. Go to **https://vercel.com** → New Project → Import from GitHub
3. Vercel auto-detects Vite
4. Add these **Environment Variables** in Vercel:
   | Name | Value |
   |------|-------|
   | `VITE_SUPABASE_URL` | `https://...supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | `eyJ...` |
   | `VITE_ADMIN_EMAIL` | `admin@studyvault.com` |
5. Click **Deploy**

### After deploying:
Update Supabase Auth settings:
- Go to **Authentication → URL Configuration**
- Add your Vercel URL to **Site URL**: `https://your-app.vercel.app`
- Add to **Redirect URLs**: `https://your-app.vercel.app/**`

---

## 🔒 Security Notes

- The admin check uses `VITE_ADMIN_EMAIL` — only that email can access `/admin`
- All file uploads are protected by Supabase RLS (authenticated users only)
- Students can browse and download without any account
- The `increment_download` function uses `security definer` so it runs safely

---

## 📁 Supported File Types

| Format | Extension | Type Tag |
|--------|-----------|----------|
| PDF Notes | `.pdf` | `notes` |
| PowerPoint | `.ppt`, `.pptx` | `ppt` |
| Previous Year Papers | `.pdf` | `paper` |
| Assignments | `.pdf` | `assignment` |
| Lab Manuals | `.pdf` | `lab` |

Max file size: **50 MB**

---

## 🛠 Troubleshooting

**"relation notes does not exist"**
→ Run `supabase_schema.sql` in SQL Editor

**"Invalid login credentials"**
→ Check email/password match what you created in Authentication → Users

**Files not uploading**
→ Make sure the storage bucket `notes-files` was created (check Storage in Supabase)

**Admin redirected to login**
→ Confirm `VITE_ADMIN_EMAIL` in `.env.local` matches your Supabase auth user email exactly

**Vercel 404 on page refresh**
→ The `vercel.json` rewrites handle this — make sure it's in the project root
