# ManageMe — Career, Resume & Zero-Knowledge Project OS

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_RLS-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge)](./LICENSE)

**ManageMe** is an open-source workspace for developers and job seekers. Track job applications, link tailored PDF/LaTeX resumes to each role, organize side projects, and store test credentials in a client-side zero-knowledge vault.

---

## Features

- **Projects & Zero-Knowledge Vault (`/app/projects`):** Track project status (`Live`, `In Development`, `Maintenance`, `On Hold`), connected services, and test credentials encrypted client-side with **Argon2id + AES-256-GCM** and a 12-word **BIP-39** recovery phrase.
- **Job Application Tracker (`/app/jobs`):** Multi-stage pipeline (`Saved` -> `Applied` -> `Interviewing` -> `Offered` / `Rejected`), priority corner ribbons, On-Campus / Off-Campus tagging, and Grid / 2-Column / 1-Column views.
- **Resume Manager (`/app/resumes`):** Store compiled PDFs and `.tex` / `.docx` source files, link the exact resume version to each job application, and track usage counts.
- **Task & Goal Tracker (`/app/tasks`):** Daily planner linked to jobs and projects.
- **Link Manager (`/app/links`) & QuickDrop (`/app/transfer`):** Quick-copy portfolio bookmarks and 4-digit PIN cross-device transfers.
- **Light & Dark Themes:** 10 built-in themes including Midnight Slate, Obsidian Carbon, Deep Forest, and Espresso Noir.

---

## Self-Hosting Quick Start

### 1. Prerequisites
- **Node.js** 20+
- A **Supabase** project (Auth + Postgres)
- A **Cloudinary** account (for Resume PDF/source uploads)

### 2. Clone & Install
```bash
git clone https://github.com/chandraprakash-ai/personal-management-dashboard-oss.git
cd personal-management-dashboard-oss
npm install
```

### 3. Configure Environment Variables
```bash
cp .env.example .env.local
```
Fill in your Supabase, Cloudinary, `ADMIN_EMAILS`, and optional Resend/Razorpay keys in `.env.local`.

### 4. Set Up the Database
Open your **Supabase SQL Editor** and run [`supabase_schema.sql`](./supabase_schema.sql) once to create all tables, Row-Level Security (RLS) policies, and indexes.

### 5. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js (App Router) + TypeScript |
| **Styling** | Vanilla CSS Modules + CSS Design Tokens |
| **Database & Auth** | Supabase (PostgreSQL + RLS + Supabase Auth) |
| **Client-Side Crypto** | WebCrypto AES-256-GCM + Argon2id + BIP-39 |
| **File Storage** | Cloudinary (signed URLs) |

---

## License

Apache-2.0 — see [LICENSE](./LICENSE).
