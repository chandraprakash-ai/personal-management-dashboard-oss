<!-- 
======================================================================
AI PROMPT (DO NOT REMOVE)
Model/Agent Instructions:
This is a living Maintenance and Troubleshooting Guide for the ManageMe app.
Whenever you assist in debugging, fixing a core issue, or modifying the architecture, you MUST update this file live if the troubleshooting steps, file locations, or key scripts change.
Ensure this doc acts as a roadmap for any developer (human or AI) to quickly locate where to fix or add specific things in the codebase.
======================================================================
-->

# ManageMe - Maintenance & Troubleshooting Guide

## 1. Where to Go & What Stuff There Is
Use this roadmap to quickly locate the code you need to modify or fix.

### Routing & Pages (`src/app/`)
- **Pages**: UI for each route is located in `page.tsx` within the respective folder (e.g., `src/app/dashboard/page.tsx`).
- **API Routes**: Backend endpoints are located in `src/app/api/`. Look here for Cloudinary signing, webhooks, or third-party integrations.

### Feature Logic (`src/features/`)
If you need to fix a bug related to a specific app feature, do NOT look in `src/app` first. Go to `src/features/<feature_name>`:
- **Resumes** (`src/features/resumes/`): Resume uploading, mapping, Cloudinary integrations, parsing.
- **Jobs** (`src/features/jobs/`): Adding jobs, Kanban/list views, application tracking.
- **Projects** (`src/features/projects/`): Project portfolio, services, and demo persona modals.
- **Vault** (`src/features/vault/`): Zero-knowledge client-side encryption (`src/lib/crypto/`), PIN/mnemonic envelopes, auto-lock, and Settings integration.
- **Plans** (`src/features/plans/`): Subscription models, upgrade modals, tier checks.
- **Dashboard** (`src/features/dashboard/`): Aggregated data views and charts.

### Database & Auth
- **Database Schema**: To modify tables, add columns, or alter Row Level Security (RLS) policies, edit the root `supabase_schema.sql` file. (Note: These must be manually applied in the Supabase SQL Editor).
- **Supabase Clients**: `src/lib/supabase/` contains the SSR and client initializers.

### File Storage (Cloudinary)
- **Uploads & Deletions**: Client-side helpers are in `src/lib/cloudinary/client.ts`. Server-side helpers are in `src/lib/cloudinary/server.ts`.
- **Signed URLs**: If you encounter `401 Unauthorized` or `404 Not Found` when trying to view a resume/document, check `src/app/api/cloudinary/url/route.ts` where temporary access tokens are minted.

### Email Services (Resend)
- **Email Dispatching**: The API routing logic for sending notifications to administrators and receipt confirmations to users is located in `src/app/api/contact/route.ts`.
- **Environment Settings**: API keys and support endpoints are declared as `RESEND_API_KEY` and `SUPPORT_EMAIL` in `.env.local`.

### Styling & UI
- **CSS Modules**: Component-specific styles are co-located with their `.tsx` files as `.module.css`. Go here to fix visual bugs.
- **Global Styles**: Check `src/styles/` or the top-level `globals.css` (if applicable) for CSS variables, themes, and design tokens.
- **Generic Components**: Reusable buttons, modals, and inputs are in `src/components/common/` or `src/components/ui/`.

---

## 2. Common Troubleshooting

### "File not found" or "Access Denied" on Resumes
**Symptom**: User clicks a resume but gets a broken preview or 401 error.
**Fix**: 
1. The file was likely uploaded with `type: 'authenticated'`. 
2. Ensure `getSignedUrl()` is being called to generate a temporary token.
3. Check `src/app/api/cloudinary/url/route.ts` to ensure the API secret is correctly configured and the timestamp is not expired.

### Changes to Database Aren't Reflecting
**Symptom**: You added a column in code, but the app crashes.
**Fix**: ManageMe uses raw SQL for schema (`supabase_schema.sql`). You must run the SQL commands in the Supabase Dashboard to keep the actual DB in sync with the frontend types.

### Next.js Build Errors
**Symptom**: `npm run build` fails on Vercel/locally.
**Fix**: Check for strict TypeScript errors. The app enforces `eslint` and `tsc`. Check if an API route is missing a `Request` type or a component has untyped props.

### Support Form Succeeds, but Emails Aren't Received
**Symptom**: The contact form says "Ticket Received" and logs successfully in Supabase, but no emails are sent.
**Fix**:
1. Check that `RESEND_API_KEY` in `.env.local` is set to a valid, live Resend API key (not the default placeholder).
2. Verify that the sending domain (associated with `SUPPORT_EMAIL`) is fully verified in the Resend dashboard and has valid DNS records configured.
3. Review Next.js server logs for any output from `[Contact API] Failed to send support email notifications via Resend`.

---

## 3. Adding New Features (Checklist)
1. **Define Schema**: Update `supabase_schema.sql` (Add tables + RLS).
2. **Create Feature Folder**: Add a new folder in `src/features/<new_feature>/` (Include `components/`, `context/`, `data/`).
3. **Build UI**: Create the Next.js page in `src/app/<new_feature>/page.tsx` and import components from the feature folder.
4. **Update Docs**: Add the feature to `DEV_DOCS.md` and this `MAINTENANCE.md` guide.

---

## 4. Key Scripts & Commands
- `npm run dev`: Start local development server.
- `npm run build`: Build for production.
- `npm run lint`: Run ESLint checks.
