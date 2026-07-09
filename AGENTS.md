# AI Coding Agent Instructions

This repository contains **Study Notes Hub (StadyTime)**, a Next.js App Router application integrated with Supabase. 

## Architectural Constraints

1. **Routing Strategy**: Uses Next.js App Router.
   - Public pages are grouped under `app/(public)/*`.
   - Admin authentication pages are grouped under `app/(auth)/*`.
   - Protected admin controls are grouped under `app/admin/*`.
   - API endpoints are in `app/api/*`.
2. **Security**:
   - Authentication is strictly single-admin using environment variables: `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` (bcrypt).
   - Cookies are managed using edge-compatible JWT signed sessions via the `jose` library in `lib/auth.ts`.
   - Middleware is located at the root `middleware.ts` to block mutations on API routes and redirect non-admin access.
3. **Database & Storage**:
   - Relies on Supabase (Postgres + Storage).
   - Public select operations are allowed (RLS enabled), while mutations require admin authentication checked at the API layer.
4. **File Viewing**:
   - Files are stored in the Supabase Storage `notes` bucket.
   - The file viewer switches dynamically by extension (`.pdf`, `.md`, `.xlsx`, `.docx`, `.pptx`) in `components/FileViewer.tsx`.
   - Supported extensions must not exceed 25MB and are verified server-side.
