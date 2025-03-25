-- Create a junction table for modules and filieres (many-to-many)
CREATE TABLE IF NOT EXISTS public.module_filiere (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES public.modules(id) ON DELETE CASCADE NOT NULL,
  filiere_id UUID REFERENCES public.filieres(id) ON DELETE CASCADE NOT NULL,
  semester_id UUID REFERENCES public.semesters(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(module_id, filiere_id)
);

-- Row Level Security
ALTER TABLE public.module_filiere ENABLE ROW LEVEL SECURITY;

-- Create policy for reading
CREATE POLICY "Anyone can read module_filiere" 
ON public.module_filiere FOR SELECT 
TO authenticated
USING (true);

-- Create policy for insert/update/delete (admin only)
CREATE POLICY "Admin can manage module_filiere" 
ON public.module_filiere FOR ALL 
TO authenticated
USING (auth.jwt() ? 'is_admin' AND auth.jwt()->>'is_admin' = 'true');

-- Update the modules table to remove the filiere_id column
-- First drop the foreign key
ALTER TABLE public.modules DROP CONSTRAINT IF EXISTS modules_filiere_id_fkey;

-- Then drop the column 
ALTER TABLE public.modules DROP COLUMN IF EXISTS filiere_id;

-- Separate RLS policy for modules table
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;

-- Create policy for reading modules
CREATE POLICY "Anyone can read modules" 
ON public.modules FOR SELECT 
TO authenticated
USING (true);

-- Create policy for insert/update/delete modules (admin only)
CREATE POLICY "Admin can manage modules" 
ON public.modules FOR ALL 
TO authenticated
USING (auth.jwt() ? 'is_admin' AND auth.jwt()->>'is_admin' = 'true');

-- Separate RLS policy for filieres table
ALTER TABLE public.filieres ENABLE ROW LEVEL SECURITY;

-- Create policy for reading filieres
CREATE POLICY "Anyone can read filieres" 
ON public.filieres FOR SELECT 
TO authenticated
USING (true);

-- Create policy for insert/update/delete filieres (admin only)
CREATE POLICY "Admin can manage filieres" 
ON public.filieres FOR ALL 
TO authenticated
USING (auth.jwt() ? 'is_admin' AND auth.jwt()->>'is_admin' = 'true'); 