<!-- 
======================================================================
AI PROMPT (DO NOT REMOVE)
Model/Agent Instructions:
This is a living Developer Documentation file for the ManageMe app.
Whenever you are asked to make changes that affect functionality, architecture, or core features, you MUST update this file live to reflect those changes. 
Do not document minor UI tweaks (like changing button size or moving things around). 
Only document changes that alter HOW things work, what technologies are used, or add/remove features.
Always explain WHY major decisions/changes were made.
======================================================================
-->

# ManageMe - Developer & Architecture Documentation

## 1. App Overview
ManageMe is a comprehensive personal management dashboard that helps users track job applications, manage resumes, and store essential vault documents securely.

## 2. Technology Stack
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Frontend**: React 19, CSS Modules (for styling), Radix UI (accessible components), Lucide React (icons)
- **Backend/Database**: Supabase (PostgreSQL, Authentication)
- **Storage**: Cloudinary (Encrypted CDN storage for resumes and documents)
- **Email Delivery**: Resend (Transactional emails for support notification/confirmation)
- **Analytics**: PostHog (Product analytics)
- **Error Tracking**: Sentry
- **Blog System**: Custom Markdown-based (using `remark`/`rehype`)

## 3. Core Architecture & File Structure
The app follows a feature-driven architecture located in `src/`.

- `src/app/`: Next.js App Router definitions, pages, and API routes.
- `src/features/`: Contains feature-specific logic, context, and UI components.
  - `dashboard/`: Main user dashboard overview.
  - `jobs/`: Job application tracking system.
  - `plans/`: Subscription/pricing tier logic.
  - `resumes/`: Resume management and parsing.
- `src/lib/`: Shared utilities, API clients, and configuration.
  - `supabase/`: Supabase client initialization (SSR & client).
  - `cloudinary/`: Client and server Cloudinary helpers (secure upload, signed URLs).
  - `ratelimit.ts`: Rate limiting logic for API routes.
  - `blog.ts`: Markdown content processing.
- `src/components/`: Reusable, generic UI components not tied to a specific feature.

## 4. Key Functionality & How Things Work

### Authentication & Database Security
- **Supabase SSR**: Used for user authentication (cookies).
- **Row Level Security (RLS)**: Enforced directly on the PostgreSQL database (`supabase_schema.sql`). All tables (`jobs`, `resumes`, `vault_documents`, etc.) have RLS enabled ensuring `user_id = auth.uid()`.

### File Storage (Resumes & Documents)
- **Provider**: Cloudinary
- **Security Mode**: Files are uploaded with `type: 'authenticated'`. This ensures files are not publicly exposed.
- **Delivery Mechanism**: When a user needs to view or download a file, the client requests a temporary, signed URL via `/api/cloudinary/url`. This URL is typically valid for 1 hour (or less) and prevents unauthorized direct access from leaked DB URLs.
- **Database Tracking**: The database stores the Cloudinary `public_id` and the static URL. The `public_id` acts as the single source of truth to request secure access tokens.

### Job Tracking
- Users can log job applications, link them to specific resumes (by ID), and track status across their interview timeline.

### API Rate Limiting
- A custom rate limiter (`src/lib/ratelimit.ts`) limits requests by IP to sensitive API routes (e.g., Cloudinary signature generation, support submissions).

### Support Inquiries (Option D + DB Tracking)
- **Database Logs**: Inquiries submitted through the contact form are stored in the Supabase table `support_inquiries` for administrative tracking and user history retrieval.
- **Email Forwarding**: Upon successful database insertion, the API routes a formatted HTML copy of the inquiry to the administrator support inbox (`SUPPORT_EMAIL`) via Resend. The `reply-to` header is mapped directly to the sender's email.
- **Auto-Confirmation**: A clean confirmation email is dispatched automatically to the user thanking them for their ticket and providing their ticket reference number.

## 5. Architectural Decisions & Rationale
- **CSS Modules vs Tailwind**: The app uses CSS modules for granular control over styling and animation without utility-class clutter.
- **Cloudinary vs Supabase Storage**: Cloudinary is used for advanced asset management and secure, fast CDN delivery of private documents.
- **Feature-Driven Architecture**: Moving logic into `src/features/` keeps the `src/app/` router clean and separates domain logic (Jobs, Resumes, Vault) from the routing layer.

## 6. Functional Change Log
*(AI: Append new functional changes and architectural decisions below)*
- **[Initial Setup]**: Created core Next.js + Supabase + Cloudinary architecture.
- **[Security Cleanup]**: Removed hardcoded email check for beta/admin users; role/beta check now uses metadata.
- **[Signup Improvement]**: Added Full Name input field to email signup form, storing it in Supabase `user_metadata.full_name` for profile integration.
- **[Support Email Integration]**: Integrated Resend for transactional support emails (admin notifications + customer auto-confirmations) while maintaining database logs inside the `support_inquiries` table.
- **[GDPR Permanent Account Deletion]**: Implemented complete account wipeout in `src/app/api/account/delete/route.ts` and `src/app/settings/page.tsx`. Deletion purges all Cloudinary files (resumes, vault files), drops all user rows across 8 PostgreSQL tables, removes the user from Supabase Auth admin, clears local storage, and redirects to the login screen with a confirmation banner.
