# ResumeAI Pro SaaS | Setup & Deployment Guide

Welcome to the Supabase-powered SaaS upgrade of **ResumeAI**! This project has been upgraded from a static builder into a modern, highly secure SaaS web application. It includes user authentication, cloud database storage, real-time debounced auto-saving, visual dashboard metrics, job application trackers, AI cover letter builders, and profile picture avatar uploads using Supabase Storage.

All premium features—the real-time ATS optimization scanner, AI polisher, chatbot recruiter, PDF exporter, and interactive in-canvas metric placeholder editors—have been perfectly preserved and integrated.

---

## 🚀 Quick Setup (Zero-Code Local Connect)

ResumeAI includes an interactive **Database Setup Wizard** directly in the UI. 

1. Simply double-click `index.html` to open the app in any browser.
2. If Supabase is not yet connected, a sleek database wizard modal will appear.
3. Input your Supabase **Project URL** and **Public Anon Key**, and click **Connect Database**.
4. The wizard will securely save these credentials in your browser's `localStorage` and initialize the database connection instantly. You can immediately register a new user, upload files, and build resumes!

---

## ⚡ Production Deployment (Vercel, Netlify, etc.)

When hosting the application on Vercel, Netlify, or similar platforms, you can supply your credentials globally so users do not have to enter them in the browser.

### Step 1: Set up Environment Variables
In your hosting provider's settings panel, add the following environment variables:
- `ENV_SUPABASE_URL`: Your Supabase Project URL (e.g. `https://your-project.supabase.co`)
- `ENV_SUPABASE_ANON_KEY`: Your Supabase Public Anon Key

### Step 2: Update `config.js` (Optional)
During your build step, ensure `config.js` is updated, or edit `config.js` directly before deploying:
```javascript
window.ENV_SUPABASE_URL = "https://your-project.supabase.co";
window.ENV_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";
```
*Note: Client-side keys in Supabase are entirely safe to expose publicly, as data access is strictly governed by PostgreSQL Row Level Security.*

---

## 🗄️ Supabase Database & Storage Setup

Follow these simple steps in your [Supabase Dashboard](https://supabase.com) to initialize your database and storage buckets.

### 1. Initialize Database Tables
1. Go to the **SQL Editor** tab in your Supabase Project dashboard.
2. Click **New Query**.
3. Copy and paste the entire contents of [schema.sql](file:///c:/Users/naram/OneDrive/Desktop/resume%20ai/schema.sql) into the SQL editor.
4. Click **Run**. This will create the 5 required relational tables (`profiles`, `resumes`, `cover_letters`, `resume_versions`, `saved_jobs`), establish foreign key constraints, enable Row Level Security, implement strict user-level privacy policies, and create the auto-profile sync trigger.

### 2. Configure Public Avatar Storage
1. Go to the **Storage** panel in your Supabase Project dashboard.
2. Click **New Bucket**.
3. Set the bucket name to **`profiles`**.
4. Make sure to toggle **Public** to `ON` (allowing public access to view uploaded avatar URLs).
5. Set up a security policy to allow users to upload and manage their own photos:
   - Click **Add Policy** under the `profiles` bucket.
   - Choose **Insert**, **Update**, and **Delete** actions.
   - Select **Authenticated** role.
   - Set the policy to check that folders match the user's ID:
   -- SQL definition for Storage Policy:
-- (bucket_id = 'profiles'::text AND (auth.uid())::text = (storage.foldername(name))[1])

### 3. Local Redirect & Email Confirmation Settings
When executing ResumeAI locally using the `file://` protocol (e.g. by double-clicking `index.html`), modern browsers and Supabase APIs validate redirect pathways to prevent security vulnerabilities. 
To guarantee a smooth login/registration cycle locally:
1. **Disable Email Confirmation (Recommended for Local Dev)**:
   - In your Supabase Dashboard, navigate to **Auth** -> **Providers** -> **Email**.
   - Toggle **Confirm email** to `OFF`.
   - Click **Save**. This allows new users to register and immediately sign in without requiring email redirect confirmation links.
2. **Configure Whitelisted Redirects**:
   - If you keep email confirmation enabled, navigate to **Auth** -> **URL Configuration**.
   - Ensure the default **Site URL** is set to your preferred development or production URL. When running locally via `file://` protocol, ResumeAI automatically detects local file execution and omits redirect parameters, forcing Supabase to fall back to your default Site URL configuration. This prevents `file://` validation errors (such as `"Invalid path specified in request URL"`).

Your Supabase SaaS upgrade is now fully configured and ready to scale!
