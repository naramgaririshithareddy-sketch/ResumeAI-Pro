-- ResumeAI Supabase PostgreSQL Database Schema
-- Run this script in your Supabase SQL Editor to set up your tables, triggers, and Row Level Security.

-- 1. Create Profiles Table (Syncs with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  full_name TEXT,
  avatar_url TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  portfolio_url TEXT
);

-- 2. Create Resumes Table
CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  title TEXT NOT NULL DEFAULT 'My Resume',
  target_role TEXT DEFAULT '',
  resume_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  ats_score INTEGER DEFAULT 0
);

-- 3. Create Cover Letters Table
CREATE TABLE IF NOT EXISTS public.cover_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  title TEXT NOT NULL DEFAULT 'My Cover Letter',
  job_description TEXT DEFAULT '',
  content TEXT NOT NULL
);

-- 4. Create Resume Versions Table (For version history tracking)
CREATE TABLE IF NOT EXISTS public.resume_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID REFERENCES public.resumes(id) ON DELETE CASCADE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  title TEXT NOT NULL DEFAULT 'Version',
  resume_data JSONB NOT NULL,
  ats_score INTEGER DEFAULT 0
);

-- 5. Create Saved Jobs Table
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  job_title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT,
  url TEXT,
  description TEXT,
  status TEXT DEFAULT 'Saved'
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cover_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;

-- Create Policies for Profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create Policies for Resumes
CREATE POLICY "Users can view their own resumes" ON public.resumes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own resumes" ON public.resumes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own resumes" ON public.resumes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own resumes" ON public.resumes
  FOR DELETE USING (auth.uid() = user_id);

-- Create Policies for Cover Letters
CREATE POLICY "Users can view their own cover letters" ON public.cover_letters
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cover letters" ON public.cover_letters
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cover letters" ON public.cover_letters
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cover letters" ON public.cover_letters
  FOR DELETE USING (auth.uid() = user_id);

-- Create Policies for Resume Versions
CREATE POLICY "Users can view versions of their own resumes" ON public.resume_versions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.resumes 
      WHERE public.resumes.id = public.resume_versions.resume_id 
      AND public.resumes.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert versions of their own resumes" ON public.resume_versions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.resumes 
      WHERE public.resumes.id = public.resume_versions.resume_id 
      AND public.resumes.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete versions of their own resumes" ON public.resume_versions
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.resumes 
      WHERE public.resumes.id = public.resume_versions.resume_id 
      AND public.resumes.user_id = auth.uid()
    )
  );

-- Create Policies for Saved Jobs
CREATE POLICY "Users can view their own saved jobs" ON public.saved_jobs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own saved jobs" ON public.saved_jobs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own saved jobs" ON public.saved_jobs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own saved jobs" ON public.saved_jobs
  FOR DELETE USING (auth.uid() = user_id);

-- 6. Trigger to automatically create a profile for a new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    ''
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- NOTE ON STORAGE:
-- Go to the Storage panel in your Supabase Dashboard and create a new public bucket named "profiles".
-- Set up a RLS policy for the "profiles" bucket to allow logged-in users to manage files under their folder:
-- Policy name: "Allow users to upload avatars"
-- Select: INSERT, UPDATE, DELETE
-- Target: files under a folder matching their auth.uid()
-- SQL definition for Storage Policy:
-- (bucket_id = 'profiles'::text AND (auth.uid())::text = (storage.foldername(name))[1])
