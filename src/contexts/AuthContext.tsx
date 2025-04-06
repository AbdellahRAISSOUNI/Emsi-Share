"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { handleAuthError, getAuthSession } from '@/lib/authUtils';

type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: ({ email, password }: { email: string; password: string }) => Promise<any>;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const authInitialized = useRef(false);
  const sessionCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSessionRefreshTime = useRef<number>(0);

  // Get initial session with more robust error handling
  const getInitialSession = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const sessionData = await getAuthSession();
      
      if (!sessionData) {
        setAuthError('Failed to get session');
        console.warn('No session data found during initialization');
      } else {
        setSession(sessionData.session);
        setUser(sessionData.session?.user ?? null);
        
        // Record the time of successful session retrieval
        if (sessionData.session) {
          lastSessionRefreshTime.current = Date.now();
        }
      }
    } catch (err) {
      console.error('Failed to get session:', err);
      setAuthError(err instanceof Error ? err.message : 'Failed to get session');
    } finally {
      // Always set loading to false, even if there's an error
      setIsLoading(false);
      authInitialized.current = true;
    }
  }, []);

  // Function to manually check and refresh the session - now memoized with useCallback
  const refreshSession = useCallback(async () => {
    try {
      // Don't refresh if we've refreshed within the last minute (prevent spam refreshes)
      if (Date.now() - lastSessionRefreshTime.current < 60000) {
        console.log('Skipping refresh - too soon since last refresh');
        return;
      }
      
      setIsLoading(true);
      setAuthError(null);
      
      // Get current session
      const { data } = await supabase.auth.getSession();
      
      if (!data || !data.session) {
        console.log('No valid session found during refresh attempt');
        await signOut();
        toast.error('Your session has expired. Please sign in again.');
        router.push('/auth/login');
        return;
      }
      
      // Update the session and user
      setSession(data.session);
      setUser(data.session?.user ?? null);
      lastSessionRefreshTime.current = Date.now();
      
    } catch (err) {
      console.error('Failed to refresh session:', err);
      setAuthError(err instanceof Error ? err.message : 'Failed to refresh session');
      
      // Try to handle auth errors
      await handleAuthError(err, () => {
        router.push('/auth/login');
      });
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  // Sign out - now memoized with useCallback
  const signOut = useCallback(async () => {
    try {
      // Clean up any scheduled session checks
      if (sessionCheckIntervalRef.current) {
        clearInterval(sessionCheckIntervalRef.current);
        sessionCheckIntervalRef.current = null;
      }
      
      await supabase.auth.signOut();
      // Clear the state
      setUser(null);
      setSession(null);
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }, [router]);

  useEffect(() => {
    // Only initialize once
    if (!authInitialized.current) {
      // Set a longer timeout (15 seconds) to ensure loading state is not stuck
      const loadingTimeout = setTimeout(() => {
        if (isLoading) {
          console.warn('Auth context loading timed out after 15s, forcing state update');
          setIsLoading(false);
          authInitialized.current = true;
        }
      }, 15000); // 15 seconds timeout
      
      getInitialSession();
      
      return () => clearTimeout(loadingTimeout);
    }
  }, [getInitialSession, isLoading]);

  useEffect(() => {
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: string, currentSession: Session | null) => {
        console.log('Auth state change:', event);
        
        // Handle session changes
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setIsLoading(false);
        
        // Handle specific auth events
        if (event === 'TOKEN_REFRESHED') {
          console.log('Token refreshed successfully');
          lastSessionRefreshTime.current = Date.now();
        } else if (event === 'SIGNED_OUT') {
          // Clear any application state
          setSession(null);
          setUser(null);
          
          // Clear storage on sign out to prevent token issues
          if (typeof window !== 'undefined') {
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i);
              if (key && (key.startsWith('supabase.auth.') || key.includes('emsi-share-auth'))) {
                keysToRemove.push(key);
              }
            }
            keysToRemove.forEach(key => localStorage.removeItem(key));
          }
        } else if (event === 'USER_UPDATED') {
          // Refresh user data
          if (currentSession) {
            setUser(currentSession.user);
          }
        } else if (event === 'SIGNED_IN') {
          // When signed in, update last refresh time
          lastSessionRefreshTime.current = Date.now();
        }
      }
    );
    
    // Set up an error handler for token refresh failures
    const handleStorageEvent = (e: StorageEvent) => {
      // This can help detect when auth tokens are removed/changed
      if (e.key && (e.key.includes('supabase') || e.key.includes('auth'))) {
        getInitialSession();
      }
    };
    
    // Listen for storage events (can help with tab synchronization)
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageEvent);
    }
    
    // Set up periodic session check to ensure tokens are valid
    // Clear any existing interval first
    if (sessionCheckIntervalRef.current) {
      clearInterval(sessionCheckIntervalRef.current);
    }
    
    // Set up a new interval check
    sessionCheckIntervalRef.current = setInterval(() => {
      if (typeof window !== 'undefined' && session) {
        // Only check if we have a session and it's been at least 2 minutes since the last refresh
        if (Date.now() - lastSessionRefreshTime.current > 2 * 60 * 1000) {
          console.log('Performing periodic session check');
          supabase.auth.getSession()
            .then(({ data, error }) => {
              if (error) {
                console.warn('Error during periodic session check:', error);
                refreshSession();
              } else if (!data.session && session) {
                // Session was lost
                console.log('Session lost during periodic check');
                setSession(null);
                setUser(null);
                router.push('/auth/login');
              }
            })
            .catch(err => {
              console.error('Failed during periodic session check:', err);
              // Don't call refreshSession here to avoid potential infinite loops
            });
        }
      }
    }, 4 * 60 * 1000); // Check every 4 minutes
    
    return () => {
      subscription.unsubscribe();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageEvent);
      }
      // Clear the interval on cleanup
      if (sessionCheckIntervalRef.current) {
        clearInterval(sessionCheckIntervalRef.current);
        sessionCheckIntervalRef.current = null;
      }
    };
  }, [getInitialSession, router, session, refreshSession]);

  // Sign In with email and password
  const signIn = async ({ email, password }: { email: string; password: string }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      // Update last refresh time on successful login
      lastSessionRefreshTime.current = Date.now();
      return data;
    } catch (error: any) {
      console.error('Sign in error:', error);
      
      // Handle auth errors like refresh token issues
      await handleAuthError(error);
      
      throw error;
    }
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error signing up:', error);
      return { error, data: null };
    }
  };
  
  const value = {
    user,
    session,
    isLoading,
    signIn,
    signUp,
    signOut,
    refreshSession,
  };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 