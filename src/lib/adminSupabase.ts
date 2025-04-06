import { createClient } from '@supabase/supabase-js';
import { authLogger } from './logger';

// This client has admin privileges and should only be used in secure server contexts
export const createAdminClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  
  // Use the anon key as fallback if service role key is not available
  // This won't have admin privileges but will at least allow basic queries to work
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  
  // For local development, you can use fixed values for testing
  // Replace these with your actual Supabase project details
  const fallbackUrl = 'https://kdxwueyacscnxvrybvnj.supabase.co';
  const fallbackKey = supabaseAnonKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtkeHd1ZXlhY3NjbXh2cnlidm5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODkyMzY1MDksImV4cCI6MjAwNDgxMjUwOX0.hT-xP2vYHtEVbCJrvZlJGZOOV_9E5zOZWmA-5gvMTr4';

  if (!supabaseUrl || !supabaseServiceKey) {
    authLogger.warn('Admin API: Supabase URL or Service Role Key not found, using fallback credentials.');
  }
  
  try {
    return createClient(
      supabaseUrl || fallbackUrl,
      supabaseServiceKey || fallbackKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
  } catch (error) {
    authLogger.error('Admin API: Failed to initialize Supabase admin client:', error);
    throw new Error('Failed to initialize Supabase admin client');
  }
}; 