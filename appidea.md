# Personal Management Dashboard - Feature Specification

## Overview
A multi-tenant SaaS platform designed to centralize and manage a user's professional and personal life. It acts as a unified hub for job applications, resumes, secure documents, project credentials, tasks, and quick file transfers.

---

## Key Features

### 1. The Job Tracker (`/jobs`)
- **Purpose:** A centralized pipeline to track all job applications, their statuses, and associated assets.
- **How it Works:**
  - **Card Grid View:** Displays applications as a responsive grid of cleanly designed cards, each featuring status badges (e.g., *Applied*, *Interviewing*, *Offered*, *Rejected*). A highly filterable list view is also available for rapid scanning.
  - **Resume Integration:** When adding a job, a dropdown allows the user to link a specific resume from the Resume Manager.
  - **Detail Panel:** Clicking a job opens a side panel showing:
    - Company name, role, and application date.
    - Link to the original job posting.
    - The specific resume used.
    - Custom tags (e.g., `Remote`, `Fintech`, `Urgent`).
    - Linked tasks (e.g., *"Send thank you email"*).

### 2. Resume Manager (`/resumes`)
- **Purpose:** A clean, version-controlled vault for resumes and their source files.
- **How it Works:**
  - **Minimalist UI:** A grid or list showing the Resume Name and Tags (e.g., `Frontend`, `Fullstack`, `2026-Variant`).
  - **Dual Storage:** Users can upload both the compiled PDF and the raw source file (e.g., LaTeX `.tex` file or Word doc).
  - **The Kebab Menu (`⋮`):** Keeps the UI clean. Clicking the menu reveals:
    - Download PDF
    - Download Source (LaTeX)
    - Edit Details / Tags
    - View Usage History (Queries the database to show a list of all jobs applied to using this specific resume).

### 3. The Document Vault (`/vault`)
- **Purpose:** Secure, long-term storage for frequently needed personal documents (marksheets, ID cards, certificates).
- **How it Works:**
  - **Categorization:** Files are uploaded and assigned categories or tags (`Education`, `Identity`, `Tax`).
  - **Quick Preview:** Clicking a document opens a quick PDF or image preview without needing to download it.
  - **Security:** Files are stored in Firebase Private Storage. The database only holds the secure URL, protected by Row-Level Security (RLS) ensuring only the owner can access them.

### 4. QuickDrop - File Sharing (`/transfer`)
- **Purpose:** A temporary, cross-device file sharing system (cloud clipboard) with auto-expiration.
- **How it Works:**
  - **Mode 1: Logged-in Sync:** The user uploads a file from their phone. They log into their dashboard on a laptop, navigate to `/transfer`, and download it.
  - **Mode 2: Anonymous Transfer:** A public route (`/drop`). A user uploads a file on a public computer and sets a 4-digit PIN. On their personal device, they enter the PIN to claim and download the file.
  - **Auto-Discard:** During upload, the user sets an expiry (e.g., 10 mins, 1 hour, 24 hours). A server-side cron job automatically purges expired files from both the database and Cloudinary/Firebase storage. Files also have a manual **"Destroy Now"** button.

### 5. Project & Credential Manager (`/projects`)
- **Purpose:** A hub for maintaining active projects, code repositories, and testing credentials.
- **How it Works:**
  - **Project Cards:** Displays the project name, description, repo link, and live demo link.
  - **Credential Vault:** A sub-section for each project to store testing accounts, demo users.
  - **Two-Way Encryption:** When a credential password is saved, the Next.js backend encrypts it (AES-256-GCM) before saving to PostgreSQL.
  - **Reveal Mechanism:** Passwords are shown as `••••••••`. Clicking an "eye" icon calls the backend to decrypt and temporarily display the password, keeping it safe from database leaks.

### 6. Task & Goal Tracker (`/tasks`)
- **Purpose:** A daily planner and task manager linked directly to other entities in the app.
- **How it Works:**
  - **Board/List View:** Standard *To-Do*, *In-Progress*, *Done* columns.
  - **Relational Linking:** A task can exist independently (e.g., *"Buy groceries"*) or be relationally linked to a Job (e.g., *"Prepare for Google Interview"*) or a Project (e.g., *"Fix auth bug"*).
  - **Dashboard Widget:** The top 3 most urgent tasks appear on the main dashboard homepage.

### 7. Link Manager (`/links`)
- **Purpose:** A centralized, taggable bookmark manager for frequently used URLs.
- **How it Works:**
  - **Quick Add:** Paste a URL, assign a title and tags (e.g., `Portfolio`, `Resources`, `Inspiration`).
  - **Quick Copy:** A dedicated **"Copy to Clipboard"** button next to every link. Perfect for rapidly pasting portfolio or LinkedIn links into job application forms.

### 8. Browser Extension (Future Concept)
- **Purpose:** A companion browser extension to rapidly save jobs to the tracker from any website.
- **How it Works:**
  - **Universal Fallback:** While standard extensions break on custom company career pages, this extension features a robust manual sidebar.
  - **Manual Drafting:** Users can highlight details on any website, open the extension sidebar, paste the details, and quickly draft an application.
  - **Direct Sync:** The extension connects directly to the Supabase backend. Jobs are instantly synced to the user's ManageMe dashboard as a "Draft", allowing them to complete the remaining details later without breaking their browsing flow.

---

## Technical Foundation (Phase 1 Overview)

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | Unified Frontend & Backend API |
| **Database** | Supabase SQL Connect (PostgreSQL) | Strict Row-Level Security (RLS) |
| **Authentication** | Firebase Auth | Syncs with PostgreSQL |
| **Storage** | Supabase Storage (Private) & Cloudinary (Public) | Secure cloud document storage and public assets |
