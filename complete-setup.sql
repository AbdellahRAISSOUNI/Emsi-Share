-- EMSI-Share Complete Database Setup
-- This file contains all the necessary SQL to set up the EMSI-Share application
-- Run this file in your Supabase SQL Editor to create all tables, policies, and functions

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

---------------------------------------------------------------------
-- TABLE DEFINITIONS
---------------------------------------------------------------------

-- Create profiles table that extends the auth.users table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  company TEXT,
  campus_id UUID,
  filiere_id UUID,
  graduation_year_id UUID,
  verified BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create admins table to track admin users (independent of regular users)
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,  -- In production, use proper password hashing
  first_name TEXT,
  last_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create resource_type table for document types (cours, td, tp, exam, etc.)
CREATE TABLE IF NOT EXISTS public.resource_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create filiere table (departments/majors)
CREATE TABLE IF NOT EXISTS public.filieres (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create campus table
CREATE TABLE IF NOT EXISTS public.campuses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  ville TEXT,
  location TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create modules table (subjects)
CREATE TABLE IF NOT EXISTS public.modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create module_filiere junction table (many-to-many)
CREATE TABLE IF NOT EXISTS public.module_filiere (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES public.modules(id) ON DELETE CASCADE NOT NULL,
  filiere_id UUID REFERENCES public.filieres(id) ON DELETE CASCADE NOT NULL,
  semester_id UUID REFERENCES public.semesters(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(module_id, filiere_id)
);

-- Create semesters table
CREATE TABLE IF NOT EXISTS public.semesters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create academic years table
CREATE TABLE IF NOT EXISTS public.academic_years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  year_range TEXT NOT NULL UNIQUE, -- e.g., "2023-2024"
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create resources table (main table for shared resources)
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  resource_url TEXT NOT NULL,
  resource_type_id UUID REFERENCES public.resource_types(id),
  filiere_id UUID REFERENCES public.filieres(id),
  module_id UUID REFERENCES public.modules(id),
  semester_id UUID REFERENCES public.semesters(id),
  academic_year_id UUID REFERENCES public.academic_years(id),
  campus_id UUID REFERENCES public.campuses(id),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  is_drive_link BOOLEAN DEFAULT TRUE,
  likes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create table for users saving resources
CREATE TABLE IF NOT EXISTS public.saved_resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  resource_id UUID REFERENCES public.resources(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, resource_id)
);

-- Create table for user likes
CREATE TABLE IF NOT EXISTS public.resource_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  resource_id UUID REFERENCES public.resources(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, resource_id)
);

-- Create table for user follows
CREATE TABLE IF NOT EXISTS public.user_follows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(follower_id, following_id)
);

-- Create table for comments on resources
CREATE TABLE IF NOT EXISTS public.resource_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resource_id UUID REFERENCES public.resources(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

---------------------------------------------------------------------
-- CREATE FOREIGN KEYS
---------------------------------------------------------------------

-- Add foreign key references to profiles table
DO $$ 
BEGIN
  -- Add foreign key for campus_id if it doesn't exist already
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.constraint_column_usage
    WHERE table_name = 'profiles' AND column_name = 'campus_id'
  ) THEN
    ALTER TABLE public.profiles 
    ADD CONSTRAINT profiles_campus_id_fkey 
    FOREIGN KEY (campus_id) REFERENCES public.campuses(id);
  END IF;

  -- Add foreign key for filiere_id if it doesn't exist already
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.constraint_column_usage
    WHERE table_name = 'profiles' AND column_name = 'filiere_id'
  ) THEN
    ALTER TABLE public.profiles 
    ADD CONSTRAINT profiles_filiere_id_fkey 
    FOREIGN KEY (filiere_id) REFERENCES public.filieres(id);
  END IF;

  -- Add foreign key for graduation_year_id if it doesn't exist already
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.constraint_column_usage
    WHERE table_name = 'profiles' AND column_name = 'graduation_year_id'
  ) THEN
    ALTER TABLE public.profiles 
    ADD CONSTRAINT profiles_graduation_year_id_fkey 
    FOREIGN KEY (graduation_year_id) REFERENCES public.academic_years(id);
  END IF;
END $$;

---------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
---------------------------------------------------------------------

-- Storage buckets for avatars and uploaded files
DO $$ 
BEGIN
  -- Enable RLS on storage.objects
  ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

  -- Create policies for storage if they don't exist already
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Avatar Public Read'
  ) THEN
    CREATE POLICY "Avatar Public Read" ON storage.objects
      FOR SELECT USING (bucket_id = 'avatars');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Avatar Upload'
  ) THEN
    CREATE POLICY "Avatar Upload" ON storage.objects
      FOR INSERT WITH CHECK (
        bucket_id = 'avatars' AND 
        (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Avatar Update'
  ) THEN
    CREATE POLICY "Avatar Update" ON storage.objects
      FOR UPDATE USING (
        bucket_id = 'avatars' AND 
        (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Avatar Delete'
  ) THEN
    CREATE POLICY "Avatar Delete" ON storage.objects
      FOR DELETE USING (
        bucket_id = 'avatars' AND 
        (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;
END $$;

-- Profiles table policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Check if policies exist before creating them
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' AND policyname = 'Users can view all profiles'
  ) THEN
    CREATE POLICY "Users can view all profiles" 
    ON public.profiles FOR SELECT 
    USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' AND policyname = 'Users can update their own profile'
  ) THEN
    CREATE POLICY "Users can update their own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id);
  END IF;
END $$;

-- Resource types policies
ALTER TABLE public.resource_types ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_types' AND policyname = 'Anyone can view resource types'
  ) THEN
    CREATE POLICY "Anyone can view resource types" 
    ON public.resource_types FOR SELECT 
    USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_types' AND policyname = 'Only admins can modify resource types'
  ) THEN
    CREATE POLICY "Only admins can modify resource types" 
    ON public.resource_types FOR ALL 
    USING (
      EXISTS (
        SELECT 1 FROM public.admins
        WHERE admins.id::text = current_setting('request.headers.admin-id', true)::text
      )
    );
  END IF;
END $$;

-- Similar policies for filieres, modules, semesters, and academic_years tables
ALTER TABLE public.filieres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campuses ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  -- Create policies for filieres if they don't exist already
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'filieres' AND policyname = 'Anyone can view filieres'
  ) THEN
    CREATE POLICY "Anyone can view filieres" 
    ON public.filieres FOR SELECT 
    USING (true);
  END IF;

  -- Create policies for modules if they don't exist already
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'modules' AND policyname = 'Anyone can view modules'
  ) THEN
    CREATE POLICY "Anyone can view modules" 
    ON public.modules FOR SELECT 
    USING (true);
  END IF;

  -- Create policies for semesters if they don't exist already
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'semesters' AND policyname = 'Anyone can view semesters'
  ) THEN
    CREATE POLICY "Anyone can view semesters" 
    ON public.semesters FOR SELECT 
    USING (true);
  END IF;

  -- Create policies for academic_years if they don't exist already
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'academic_years' AND policyname = 'Anyone can view academic years'
  ) THEN
    CREATE POLICY "Anyone can view academic years" 
    ON public.academic_years FOR SELECT 
    USING (true);
  END IF;

  -- Create policies for campuses if they don't exist already
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'campuses' AND policyname = 'Anyone can view campuses'
  ) THEN
    CREATE POLICY "Anyone can view campuses" 
    ON public.campuses FOR SELECT 
    USING (true);
  END IF;
END $$;

-- Resources table policies
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resources' AND policyname = 'Users can view all resources'
  ) THEN
    CREATE POLICY "Users can view all resources" 
    ON public.resources FOR SELECT 
    USING (is_approved = true OR auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resources' AND policyname = 'Users can insert their own resources'
  ) THEN
    CREATE POLICY "Users can insert their own resources" 
    ON public.resources FOR INSERT 
    WITH CHECK (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resources' AND policyname = 'Users can update their own resources'
  ) THEN
    CREATE POLICY "Users can update their own resources" 
    ON public.resources FOR UPDATE 
    USING (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resources' AND policyname = 'Users can delete their own resources'
  ) THEN
    CREATE POLICY "Users can delete their own resources" 
    ON public.resources FOR DELETE 
    USING (auth.uid() = owner_id);
  END IF;
END $$;

-- Saved resources policies
ALTER TABLE public.saved_resources ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'saved_resources' AND policyname = 'Users can see their saved resources'
  ) THEN
    CREATE POLICY "Users can see their saved resources" 
    ON public.saved_resources FOR SELECT 
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'saved_resources' AND policyname = 'Users can save resources'
  ) THEN
    CREATE POLICY "Users can save resources" 
    ON public.saved_resources FOR INSERT 
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'saved_resources' AND policyname = 'Users can remove saved resources'
  ) THEN
    CREATE POLICY "Users can remove saved resources" 
    ON public.saved_resources FOR DELETE 
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- Resource likes policies
ALTER TABLE public.resource_likes ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_likes' AND policyname = 'Anyone can see resource likes'
  ) THEN
    CREATE POLICY "Anyone can see resource likes" 
    ON public.resource_likes FOR SELECT 
    USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_likes' AND policyname = 'Users can like resources'
  ) THEN
    CREATE POLICY "Users can like resources" 
    ON public.resource_likes FOR INSERT 
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_likes' AND policyname = 'Users can remove their likes'
  ) THEN
    CREATE POLICY "Users can remove their likes" 
    ON public.resource_likes FOR DELETE 
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- User follows policies
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_follows' AND policyname = 'Anyone can see user follows'
  ) THEN
    CREATE POLICY "Anyone can see user follows" 
    ON public.user_follows FOR SELECT 
    USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_follows' AND policyname = 'Users can follow others'
  ) THEN
    CREATE POLICY "Users can follow others" 
    ON public.user_follows FOR INSERT 
    WITH CHECK (auth.uid() = follower_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_follows' AND policyname = 'Users can unfollow'
  ) THEN
    CREATE POLICY "Users can unfollow" 
    ON public.user_follows FOR DELETE 
    USING (auth.uid() = follower_id);
  END IF;
END $$;

-- Resource comments policies
ALTER TABLE public.resource_comments ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_comments' AND policyname = 'Anyone can view comments'
  ) THEN
    CREATE POLICY "Anyone can view comments" 
    ON public.resource_comments FOR SELECT 
    USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_comments' AND policyname = 'Users can add comments'
  ) THEN
    CREATE POLICY "Users can add comments" 
    ON public.resource_comments FOR INSERT 
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_comments' AND policyname = 'Users can update their comments'
  ) THEN
    CREATE POLICY "Users can update their comments" 
    ON public.resource_comments FOR UPDATE 
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'resource_comments' AND policyname = 'Users can delete their comments'
  ) THEN
    CREATE POLICY "Users can delete their comments" 
    ON public.resource_comments FOR DELETE 
    USING (auth.uid() = user_id);
  END IF;
END $$;

---------------------------------------------------------------------
-- FUNCTIONS AND TRIGGERS
---------------------------------------------------------------------

-- Create function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for all tables with updated_at columns
DO $$ 
BEGIN
  -- Profiles trigger
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_profiles_updated_at'
  ) THEN
    CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
  END IF;

  -- Resources trigger
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_resources_updated_at'
  ) THEN
    CREATE TRIGGER update_resources_updated_at
    BEFORE UPDATE ON public.resources
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
  END IF;

  -- Resource comments trigger
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_resource_comments_updated_at'
  ) THEN
    CREATE TRIGGER update_resource_comments_updated_at
    BEFORE UPDATE ON public.resource_comments
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
  END IF;
END $$;

-- Function to create a profile when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, verified)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name',
    FALSE
  );
  RETURN new;
EXCEPTION
  WHEN OTHERS THEN
    -- Log the error but don't prevent user creation
    RAISE LOG 'Error creating profile for user %: %', new.id, SQLERRM;
    RETURN new;
END;
$$ language plpgsql security definer;

-- Create trigger to create profile on user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Function to increment resource likes count when a resource is liked
CREATE OR REPLACE FUNCTION public.handle_resource_like() 
RETURNS trigger AS $$
BEGIN
  UPDATE public.resources
  SET likes_count = likes_count + 1
  WHERE id = NEW.resource_id;
  RETURN NEW;
END;
$$ language plpgsql security definer;

-- Create trigger for incrementing likes count
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'on_resource_like_created'
  ) THEN
    CREATE TRIGGER on_resource_like_created
      AFTER INSERT ON public.resource_likes
      FOR EACH ROW EXECUTE PROCEDURE public.handle_resource_like();
  END IF;
END $$;

-- Function to decrement resource likes count when a like is removed
CREATE OR REPLACE FUNCTION public.handle_resource_unlike() 
RETURNS trigger AS $$
BEGIN
  UPDATE public.resources
  SET likes_count = likes_count - 1
  WHERE id = OLD.resource_id;
  RETURN OLD;
END;
$$ language plpgsql security definer;

-- Create trigger for decrementing likes count
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'on_resource_like_deleted'
  ) THEN
    CREATE TRIGGER on_resource_like_deleted
      AFTER DELETE ON public.resource_likes
      FOR EACH ROW EXECUTE PROCEDURE public.handle_resource_unlike();
  END IF;
END $$;

-- Function to increment view count for a resource
CREATE OR REPLACE FUNCTION increment_resource_views(resource_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.resources
  SET views_count = views_count + 1
  WHERE id = resource_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

---------------------------------------------------------------------
-- SAMPLE DATA INSERTION (IF DATABASE IS EMPTY)
---------------------------------------------------------------------

-- Insert initial admin if no admin exists
INSERT INTO public.admins (id, email, password, first_name, last_name)
SELECT 
  uuid_generate_v4(), 
  'admin@emsi-share.com', 
  'admin123',  -- In production, use proper password hashing
  'Admin',
  'User'
WHERE 
  NOT EXISTS (SELECT 1 FROM public.admins);

-- Insert initial resource types if they don't exist
INSERT INTO public.resource_types (id, name, description)
VALUES 
  (uuid_generate_v4(), 'Cours', 'Course lecture notes'),
  (uuid_generate_v4(), 'TD', 'Travaux Dirigés'),
  (uuid_generate_v4(), 'TP', 'Travaux Pratiques'),
  (uuid_generate_v4(), 'Examen', 'Previous exams and solutions'),
  (uuid_generate_v4(), 'Projet', 'Project materials'),
  (uuid_generate_v4(), 'Notes', 'Personal study notes')
ON CONFLICT (name) DO NOTHING;

-- Insert initial campuses if they don't exist
INSERT INTO public.campuses (id, name, description, ville, location, phone)
VALUES 
  (uuid_generate_v4(), 'Campus A', 'Main campus', 'Casablanca', 'Rue Mohammed El Jazouli', '+212 522-000000'),
  (uuid_generate_v4(), 'Campus B', 'Secondary campus', 'Rabat', 'Avenue Hassan II', '+212 537-000000'),
  (uuid_generate_v4(), 'Campus C', 'Engineering campus', 'Marrakech', 'Boulevard Mohammed VI', '+212 524-000000')
ON CONFLICT (name) DO NOTHING;

-- Insert initial filieres if they don't exist
INSERT INTO public.filieres (id, name, description)
VALUES 
  (uuid_generate_v4(), 'Informatique', 'Computer Science'),
  (uuid_generate_v4(), 'Algorithmique', 'Algorithms and Data Structures'),
  (uuid_generate_v4(), 'Réseaux', 'Computer Networks'),
  (uuid_generate_v4(), 'Intelligence Artificielle', 'Artificial Intelligence')
ON CONFLICT (name) DO NOTHING;

-- Insert initial academic years if they don't exist
INSERT INTO public.academic_years (id, year_range)
VALUES 
  (uuid_generate_v4(), '2021-2022'),
  (uuid_generate_v4(), '2022-2023'),
  (uuid_generate_v4(), '2023-2024'),
  (uuid_generate_v4(), '2024-2025')
ON CONFLICT (year_range) DO NOTHING;

-- Insert initial semesters if they don't exist
INSERT INTO public.semesters (id, name)
VALUES 
  (uuid_generate_v4(), 'Semestre 1'),
  (uuid_generate_v4(), 'Semestre 2'),
  (uuid_generate_v4(), 'Semestre 3'),
  (uuid_generate_v4(), 'Semestre 4'),
  (uuid_generate_v4(), 'Semestre 5'),
  (uuid_generate_v4(), 'Semestre 6')
ON CONFLICT (name) DO NOTHING; 