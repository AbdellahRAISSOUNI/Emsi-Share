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

// Function to clear auth storage on sign out
const clearAuthStorage = () => {
  if (typeof window !== 'undefined') {
    // Remove all auth-related items
    window.localStorage.removeItem('emsi-share-auth');
    window.localStorage.removeItem('supabase.auth.token');
  }
};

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
        detectSessionInUrl: true,
        storageKey: 'emsi-share-auth',
        // Add a debug flag to see auth-related events in console
        debug: process.env.NODE_ENV === 'development',
        // Customize storage options
        storage: {
          getItem: (key) => {
            try {
              // Try localStorage first
              if (typeof window !== 'undefined') {
                const value = window.localStorage.getItem(key);
                return value;
              }
              return null;
            } catch (error) {
              console.error('Error accessing localStorage:', error);
              return null;
            }
          },
          setItem: (key, value) => {
            try {
              // Store in localStorage
              if (typeof window !== 'undefined') {
                window.localStorage.setItem(key, value);
              }
            } catch (error) {
              console.error('Error setting data in localStorage:', error);
            }
          },
          removeItem: (key) => {
            try {
              // Remove from localStorage
              if (typeof window !== 'undefined') {
                window.localStorage.removeItem(key);
              }
            } catch (error) {
              console.error('Error removing data from localStorage:', error);
            }
          }
        }
      },
    }
  );
  
  // Set up auth state change listener outside the config
  supabaseInstance.auth.onAuthStateChange((event, session) => {
    if (event === 'TOKEN_REFRESHED') {
      console.log('Token refreshed successfully');
    }
    
    if (event === 'SIGNED_OUT') {
      clearAuthStorage();
    }
  });
  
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
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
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