"use client";

import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/supabase';

// These environment variables are set during build
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// For local development, you can use fixed values for testing
// Replace these with your actual Supabase project details
const fallbackUrl = 'https://kdxwueyacscnxvrybvnj.supabase.co';
const fallbackKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtkeHd1ZXlhY3NjbXh2cnlidm5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODkyMzY1MDksImV4cCI6MjAwNDgxMjUwOX0.hT-xP2vYHtEVbCJrvZlJGZOOV_9E5zOZWmA-5gvMTr4';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or Anon Key not found in environment variables, using fallback values.');
}

// Create a single supabase client for the entire app with error handling
let supabaseInstance;
try {
  supabaseInstance = createClient<Database>(
    supabaseUrl || fallbackUrl,
    supabaseAnonKey || fallbackKey,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      },
    }
  );
  console.log('Supabase client initialized successfully');
} catch (error) {
  console.error('Failed to initialize Supabase client:', error);
  // Create a dummy client that logs errors when methods are called
  supabaseInstance = {
    from: () => {
      console.error('Supabase client failed to initialize');
      return {
        select: () => ({ data: null, error: new Error('Supabase client failed to initialize') }),
        insert: () => ({ data: null, error: new Error('Supabase client failed to initialize') }),
        update: () => ({ data: null, error: new Error('Supabase client failed to initialize') }),
        delete: () => ({ data: null, error: new Error('Supabase client failed to initialize') }),
      };
    },
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: new Error('Supabase client failed to initialize') }),
      signInWithPassword: () => Promise.resolve({ data: null, error: new Error('Supabase client failed to initialize') }),
      signUp: () => Promise.resolve({ data: null, error: new Error('Supabase client failed to initialize') }),
      signOut: () => Promise.resolve({ error: null }),
    },
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: new Error('Supabase client failed to initialize') }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  };
}

export const supabase = supabaseInstance; 