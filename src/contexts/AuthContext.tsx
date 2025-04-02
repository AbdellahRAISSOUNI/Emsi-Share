"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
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

  // Get initial session
  const getInitialSession = async () => {
    try {
      setIsLoading(true);
      
      const sessionData = await getAuthSession();
      
      if (!sessionData) {
        setAuthError('Failed to get session');
        return;
      }
      
      setSession(sessionData.session);
      setUser(sessionData.session?.user ?? null);
    } catch (err) {
      console.error('Failed to get session:', err);
      setAuthError(err instanceof Error ? err.message : 'Failed to get session');
    } finally {
      setIsLoading(false);
    }
  };

  // Function to manually check and refresh the session
  const refreshSession = async () => {
    try {
      setIsLoading(true);
      setAuthError(null);
      
      // Get current session
      const sessionData = await getAuthSession();
      
      if (!sessionData || !sessionData.session) {
        await signOut();
        toast.error('Your session has expired. Please sign in again.');
        router.push('/auth/login');
        return;
      }
      
      // Update the session and user
      setSession(sessionData.session);
      setUser(sessionData.session?.user ?? null);
      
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
  };

  useEffect(() => {
    getInitialSession();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: string, currentSession: Session | null) => {
        // Handle session changes
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setIsLoading(false);
        
        // Handle specific auth events
        if (event === 'TOKEN_REFRESHED') {
          console.log('Token refreshed successfully');
        } else if (event === 'SIGNED_OUT') {
          // Clear any application state
          setSession(null);
          setUser(null);
        } else if (event === 'USER_UPDATED') {
          // Refresh user data
          if (currentSession) {
            setUser(currentSession.user);
          }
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
    
    return () => {
      subscription.unsubscribe();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageEvent);
      }
    };
  }, [router]);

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

  // Sign out
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      // Clear the state
      setUser(null);
      setSession(null);
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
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