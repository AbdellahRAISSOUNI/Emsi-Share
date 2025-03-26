-- DIRECT FIX for campuses table RLS policies
-- This script takes a direct approach to fix the RLS issue

-- First, disable RLS to check if that's the issue (you can enable it later with proper policies)
ALTER TABLE public.campuses DISABLE ROW LEVEL SECURITY;

-- If you want to keep RLS enabled but make it work, use this approach instead:
-- Remove any existing policies that might be conflicting
DROP POLICY IF EXISTS "Allow users to view campuses" ON public.campuses;
DROP POLICY IF EXISTS "Allow admins to manage campuses" ON public.campuses;
DROP POLICY IF EXISTS "Allow authenticated users to manage campuses" ON public.campuses;

-- Create a simple policy that allows all operations for authenticated users
CREATE POLICY "campus_policy_all" ON public.campuses FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Make sure the authenticated role has all necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.campuses TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Important: To apply these changes, you need to sign out and sign back in
-- or restart your application to refresh the permissions 