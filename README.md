# Study Notes Hub (StadyTime)

Study Notes Hub is a clean, modern, single-admin study portal designed to centralize subject notes, daily newsletter announcements, and curated reference links.

Live Demo: [study.sheikhsajid69.qzz.io](https://study.sheikhsajid69.qzz.io)

## Tech Stack
- **Framework**: Next.js 15 (App Router, Turbopack)
- **Styling**: Tailwind CSS v4, Glassmorphism design tokens
- **Animations**: Framer Motion
- **UI Components**: Shadcn UI (Base Nova preset)
- **Database & Auth**: Supabase (Postgres + Auth + Storage)
- **Session Auth**: Custom bcrypt + JWT Signed session cookies (edge-compatible)
- **File Previews**:
  - `PDF`: Inline native iframe stream.
  - `Markdown`: Format-rendered with GitHub Flavored Markdown styling.
  - `Excel`: parsed and displayed client-side as read-only spreadsheet tables.
  - `Word`: converted client-side into clean, inline HTML.
  - `PowerPoint`: displayed using client-side slide viewers.

---

## Getting Started

### 1. Database Setup
Create a new project in Supabase. Paste and execute the SQL script in [supabase/schema.sql](supabase/schema.sql) using the Supabase SQL Editor. This sets up the Postgres schema, indices, triggers, and Row Level Security policies.

Create a public Storage bucket named `notes` inside Supabase Storage.

### 2. Environment Setup
Create a `.env.local` file from the example template:
```bash
cp .env.local.example .env.local
```
Fill in the credentials:
- `ADMIN_EMAIL`: The single administrator email.
- `ADMIN_PASSWORD_HASH`: Generate the password hash using the CLI script.
- `SESSION_SECRET`: A secure 32-character string for signing JWT cookies.
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous public key.
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (used for server-side operations).

### 3. Generate Password Hash
Generate the bcrypt hash for your admin password:
```bash
npx tsx scripts/hash-password.ts <your-secure-password>
```
Copy the generated hash into your `.env.local` as `ADMIN_PASSWORD_HASH`.

### 4. Run Development Server
```bash
npm install
npm run dev
```

---

## Sponsoring
If this project helped you, please consider buying me a chai!

☕ **[Sponsor on BuyMeAChai](https://buymeachai.in/sheikhsajid69)**

---

## License
Licensed under the [GNU General Public License v3.0](LICENSE).
