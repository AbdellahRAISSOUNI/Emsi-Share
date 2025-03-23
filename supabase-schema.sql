-- Enable the necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table that extends the auth.users table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create admins table to track admin users
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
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

-- Create modules table (subjects)
CREATE TABLE IF NOT EXISTS public.modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  filiere_id UUID REFERENCES public.filieres(id) ON DELETE CASCADE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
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

-- Create resources table (replaces files table)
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

-- Create RLS (Row Level Security) policies

-- Profiles table policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles" 
ON public.profiles FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- Resource types policies
ALTER TABLE public.resource_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view resource types" 
ON public.resource_types FOR SELECT 
USING (true);

CREATE POLICY "Only admins can modify resource types" 
ON public.resource_types FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.admins
    WHERE admins.id = auth.uid()
  )
);

-- Similar policies for filieres, modules, semesters, and academic_years tables
ALTER TABLE public.filieres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view filieres" ON public.filieres FOR SELECT USING (true);
CREATE POLICY "Anyone can view modules" ON public.modules FOR SELECT USING (true);
CREATE POLICY "Anyone can view semesters" ON public.semesters FOR SELECT USING (true);
CREATE POLICY "Anyone can view academic years" ON public.academic_years FOR SELECT USING (true);

-- Resources table policies
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all resources" 
ON public.resources FOR SELECT 
USING (is_approved = true OR auth.uid() = owner_id);

CREATE POLICY "Users can insert their own resources" 
ON public.resources FOR INSERT 
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own resources" 
ON public.resources FOR UPDATE 
USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own resources" 
ON public.resources FOR DELETE 
USING (auth.uid() = owner_id);

-- Saved resources policies
ALTER TABLE public.saved_resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see their saved resources" 
ON public.saved_resources FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can save resources" 
ON public.saved_resources FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove saved resources" 
ON public.saved_resources FOR DELETE 
USING (auth.uid() = user_id);

-- Resource likes policies
ALTER TABLE public.resource_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can see resource likes" 
ON public.resource_likes FOR SELECT 
USING (true);

CREATE POLICY "Users can like resources" 
ON public.resource_likes FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their likes" 
ON public.resource_likes FOR DELETE 
USING (auth.uid() = user_id);

-- User follows policies
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can see user follows" 
ON public.user_follows FOR SELECT 
USING (true);

CREATE POLICY "Users can follow others" 
ON public.user_follows FOR INSERT 
WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow" 
ON public.user_follows FOR DELETE 
USING (auth.uid() = follower_id);

-- Resource comments policies
ALTER TABLE public.resource_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view comments" 
ON public.resource_comments FOR SELECT 
USING (true);

CREATE POLICY "Users can add comments" 
ON public.resource_comments FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their comments" 
ON public.resource_comments FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their comments" 
ON public.resource_comments FOR DELETE 
USING (auth.uid() = user_id);

-- Create triggers to automatically update the updated_at field
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_resources_updated_at
BEFORE UPDATE ON public.resources
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_resource_comments_updated_at
BEFORE UPDATE ON public.resource_comments
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Create trigger to automatically create a user profile when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name)
  VALUES (
    NEW.id, 
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Create trigger to increment the likes_count in resources when a new like is added
CREATE OR REPLACE FUNCTION public.handle_resource_like() 
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.resources
  SET likes_count = likes_count + 1
  WHERE id = NEW.resource_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_resource_like_created
  AFTER INSERT ON public.resource_likes
  FOR EACH ROW EXECUTE PROCEDURE public.handle_resource_like();

-- Create trigger to decrement the likes_count in resources when a like is removed
CREATE OR REPLACE FUNCTION public.handle_resource_unlike() 
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.resources
  SET likes_count = likes_count - 1
  WHERE id = OLD.resource_id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_resource_like_deleted
  AFTER DELETE ON public.resource_likes
  FOR EACH ROW EXECUTE PROCEDURE public.handle_resource_unlike();

-- Insert initial data for resource types
INSERT INTO public.resource_types (name, description) VALUES
('Cours', 'Course materials and lectures'),
('TD', 'Travaux dirigés (Directed work exercises)'),
('TP', 'Travaux pratiques (Practical work labs)'),
('Examen', 'Past exams and exam materials'),
('Notes', 'Student notes and summaries'),
('Projet', 'Project materials and examples'),
('Autre', 'Other educational resources')
ON CONFLICT (name) DO NOTHING;

-- Insert initial data for filieres
INSERT INTO public.filieres (name, description) VALUES
('Informatique', 'Computer Science'),
('Génie Civil', 'Civil Engineering'),
('Génie Electrique', 'Electrical Engineering'),
('Génie Industriel', 'Industrial Engineering'),
('Management', 'Business Management')
ON CONFLICT (name) DO NOTHING;

-- Insert initial data for modules (examples for Computer Science)
INSERT INTO public.modules (name, filiere_id, description) VALUES
('Programmation Web', (SELECT id FROM public.filieres WHERE name = 'Informatique'), 'Web Programming'),
('Bases de Données', (SELECT id FROM public.filieres WHERE name = 'Informatique'), 'Database Systems'),
('Algorithmique', (SELECT id FROM public.filieres WHERE name = 'Informatique'), 'Algorithms and Data Structures'),
('Intelligence Artificielle', (SELECT id FROM public.filieres WHERE name = 'Informatique'), 'Artificial Intelligence'),
('Réseaux', (SELECT id FROM public.filieres WHERE name = 'Informatique'), 'Computer Networks')
ON CONFLICT (name) DO NOTHING;

-- Insert initial data for semesters
INSERT INTO public.semesters (name) VALUES
('S1'),
('S2'),
('S3'),
('S4'),
('S5'),
('S6'),
('S7'),
('S8'),
('S9'),
('S10')
ON CONFLICT (name) DO NOTHING;

-- Insert initial data for academic years
INSERT INTO public.academic_years (year_range) VALUES
('2021-2022'),
('2022-2023'),
('2023-2024'),
('2024-2025')
ON CONFLICT (year_range) DO NOTHING;

-- Create function to track resource views
CREATE OR REPLACE FUNCTION increment_resource_views(resource_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.resources
  SET views_count = views_count + 1
  WHERE id = resource_id;
END;
$$; 