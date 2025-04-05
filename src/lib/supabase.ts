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
    
    // Remove any other potential Supabase auth keys that might be causing conflicts
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('supabase.auth.') || key.includes('emsi-share-auth'))) {
        keysToRemove.push(key);
      }
    }
    
    // Remove all identified keys
    keysToRemove.forEach(key => localStorage.removeItem(key));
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
                if (process.env.NODE_ENV === 'development') {
                  console.log(`Auth storage: Retrieved ${key}`, value ? 'value exists' : 'value is null');
                }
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
                // Clear any potentially conflicting keys first
                if (key.includes('auth') && key !== 'emsi-share-auth') {
                  const keysToRemove = [];
                  for (let i = 0; i < localStorage.length; i++) {
                    const existingKey = localStorage.key(i);
                    if (existingKey && existingKey !== key && 
                        (existingKey.startsWith('supabase.auth.') || existingKey.includes('emsi-share-auth'))) {
                      if (existingKey !== 'emsi-share-auth') {
                        keysToRemove.push(existingKey);
                      }
                    }
                  }
                  keysToRemove.forEach(k => localStorage.removeItem(k));
                }
                
                window.localStorage.setItem(key, value);
                if (process.env.NODE_ENV === 'development') {
                  console.log(`Auth storage: Stored ${key}`);
                }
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
                if (process.env.NODE_ENV === 'development') {
                  console.log(`Auth storage: Removed ${key}`);
                }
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
  
  // Attempt an initial session refresh to ensure there are no stale tokens
  if (typeof window !== 'undefined') {
    let initialSessionCheckCompleted = false;
    
    supabaseInstance.auth.getSession()
      .then(({ data, error }) => {
        initialSessionCheckCompleted = true;
        if (error) {
          console.warn('Error getting initial session:', error);
          clearAuthStorage();
        } else {
          console.log('Initial session check completed');
        }
      })
      .catch(err => {
        initialSessionCheckCompleted = true;
        console.error('Failed to get initial session:', err);
        clearAuthStorage();
      });
      
    // Set a timeout to prevent hanging if the session check never completes
    setTimeout(() => {
      if (!initialSessionCheckCompleted) {
        console.warn('Initial session check timed out');
        // Don't clear storage here, just continue
      }
    }, 5000);
  }
  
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

// Resource service for likes and views
export const resourceService = {
  // Like a resource
  async likeResource(resourceId: string) {
    try {
      // @ts-ignore - Supabase client typings issue
      const { error } = await supabase
        .from('resource_likes')
        .insert({ 
          resource_id: resourceId,
          // @ts-ignore - Supabase auth typings issue
          user_id: (await supabase.auth.getUser()).data.user?.id 
        });
        
      if (error) {
        console.error('Error liking resource:', error);
        return { success: false, error };
      }
      
      return { success: true };
    } catch (err) {
      console.error('Error in likeResource:', err);
      return { success: false, error: err };
    }
  },
  
  // Unlike a resource
  async unlikeResource(resourceId: string) {
    try {
      // @ts-ignore - Supabase auth typings issue
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return { success: false, error: 'Not authenticated' };
      
      // @ts-ignore - Supabase client typings issue
      const deleteQuery = supabase
        .from('resource_likes')
        .delete();
        
      // Type assertion to make TypeScript happy
      // @ts-ignore - Supabase client typings issue
      const { error } = await (deleteQuery as any)
        .eq('resource_id', resourceId)
        .eq('user_id', user.id);
        
      if (error) {
        console.error('Error unliking resource:', error);
        return { success: false, error };
      }
      
      return { success: true };
    } catch (err) {
      console.error('Error in unlikeResource:', err);
      return { success: false, error: err };
    }
  },
  
  // Check if user has liked a resource
  async hasLiked(resourceId: string) {
    try {
      // @ts-ignore - Supabase auth typings issue
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return { hasLiked: false };
      
      // @ts-ignore - Supabase client typings issue
      const selectQuery = supabase
        .from('resource_likes')
        .select('id');
        
      // Type assertion to make TypeScript happy
      // @ts-ignore - Supabase client typings issue
      const { data, error } = await (selectQuery as any)
        .eq('resource_id', resourceId)
        .eq('user_id', user.id)
        .single();
        
      if (error && error.code !== 'PGRST116') { // PGRST116 is the "not found" error code
        console.error('Error checking like status:', error);
        return { hasLiked: false, error };
      }
      
      return { hasLiked: !!data };
    } catch (err) {
      console.error('Error in hasLiked:', err);
      return { hasLiked: false, error: err };
    }
  },
  
  // Get all liked resource IDs for a user
  async getLikedResourceIds() {
    try {
      // @ts-ignore - Supabase auth typings issue
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return { data: [], error: 'Not authenticated' };
      
      // @ts-ignore - Supabase client typings issue
      const selectQuery = supabase
        .from('resource_likes')
        .select('resource_id');
        
      // Type assertion to make TypeScript happy
      // @ts-ignore - Supabase client typings issue
      const { data, error } = await (selectQuery as any)
        .eq('user_id', user.id);
        
      if (error) {
        console.error('Error fetching liked resources:', error);
        return { data: [], error };
      }
      
      // @ts-ignore - Type 'any' for item is acceptable here
      return { data: data.map(item => item.resource_id), error: null };
    } catch (err) {
      console.error('Error in getLikedResourceIds:', err);
      return { data: [], error: err };
    }
  },
  
  // Increment view count for a resource
  async trackView(resourceId: string) {
    try {
      // @ts-ignore - Supabase client typings issue
      const { error } = await supabase.rpc('increment_resource_views', {
        resource_id: resourceId
      });
      
      if (error) {
        console.error('Error tracking view:', error);
        return { success: false, error };
      }
      
      return { success: true };
    } catch (err) {
      console.error('Error in trackView:', err);
      return { success: false, error: err };
    }
  }
}; 