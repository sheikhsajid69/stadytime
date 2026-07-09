# Study Notes Hub — Task Checklist

## 1. Project Initialization
- [x] Scaffold Next.js project (create-next-app)
- [x] Initialize shadcn/ui
- [x] Add getdesign framer DESIGN.md
- [x] Install all dependencies (framer-motion, supabase, bcryptjs, jose, react-pdf, etc.)

## 2. Core Library Layer
- [x] `types/index.ts` — TypeScript interfaces
- [x] `lib/supabase/server.ts` — Supabase server client
- [x] `lib/supabase/client.ts` — Supabase browser client
- [x] `lib/auth.ts` — bcrypt verify + JWT session cookies
- [x] `lib/storage.ts` — upload/download helpers
- [x] `middleware.ts` — route protection

## 3. Authentication
- [x] `app/(auth)/login/page.tsx` — login form
- [x] `app/api/auth/login/route.ts` — login API
- [x] `app/api/auth/logout/route.ts` — logout API

## 4. Admin Dashboard
- [x] `app/admin/layout.tsx` — admin shell with sidebar
- [x] `app/admin/page.tsx` — dashboard overview
- [x] `app/admin/subjects/page.tsx` — CRUD subjects
- [x] `app/admin/uploads/page.tsx` — file upload manager
- [x] `app/admin/newsletter/page.tsx` — compose/edit posts
- [x] `app/admin/references/page.tsx` — add embeds + links

## 5. API Routes
- [x] `app/api/subjects/route.ts` — list/create subjects
- [x] `app/api/subjects/[id]/route.ts` — update/delete subject
- [x] `app/api/upload/route.ts` — file upload endpoint
- [x] `app/api/notes/[id]/route.ts` — serve/delete file
- [x] `app/api/newsletter/route.ts` — list/create posts
- [x] `app/api/newsletter/[id]/route.ts` — update/delete post
- [x] `app/api/references/route.ts` — list/create references
- [x] `app/api/references/[id]/route.ts` — update/delete reference

## 6. Public Pages
- [x] `app/(public)/page.tsx` — landing/dashboard
- [x] `app/(public)/subjects/[slug]/page.tsx` — subject notes list
- [x] `app/(public)/notes/[id]/page.tsx` — note viewer
- [x] `app/(public)/newsletter/page.tsx` — newsletter feed
- [x] `app/(public)/references/page.tsx` — references page

## 7. Shared Components
- [x] `components/FileViewer.tsx` — multi-format file viewer
- [x] `components/Navbar.tsx` — public nav bar
- [x] `components/SearchBar.tsx` — animated search
- [x] `components/SubjectCard.tsx` — subject grid card
- [x] `components/AdminGuard.tsx` — auth wrapper

## 8. Config & Scripts
- [x] `.env.local.example` — env template
- [x] `scripts/hash-password.ts` — bcrypt hash generator
- [x] `supabase/schema.sql` — database schema

## 9. Verification
- [x] `npm run build` — zero type errors
- [x] Manual test: login, CRUD, file uploads, public pages
