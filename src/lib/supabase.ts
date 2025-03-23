"use client";

import { createClient } from '@supabase/supabase-js';

// These environment variables need to be set in a .env.local file
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// For testing purposes, we're using default values (replace with your own when deploying)
const testUrl = 'https://xyzcompany.supabase.co';
const testKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5eXl5eXl5eXl5eXl5eXl5eSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNjE2NDExNDMyLCJleHAiOjE5MzE5ODc0MzJ9.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';

// Create a single supabase client for the entire app
export const supabase = createClient(
  supabaseUrl || testUrl,
  supabaseAnonKey || testKey
); 