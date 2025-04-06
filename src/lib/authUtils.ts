"use client";

import { toast } from 'react-hot-toast';
import { supabase } from './supabase';
import { authLogger } from './logger';

/**
 * Gets the current auth session
 * @returns The current session data or null if no session exists
 */
export const getAuthSession = async () => {
  try {
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      authLogger.error('Error getting session:', error);
      // Clear localStorage if there's a session error to prevent lingering bad tokens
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
      return null;
    }
    
    return data;
  } catch (error) {
    authLogger.error('Failed to get auth session:', error);
    return null;
  }
};

/**
 * Handles auth errors, particularly refresh token issues
 * @param error The error to handle
 * @param redirectCallback Optional callback to handle redirection
 * @returns true if the error was handled, false otherwise
 */
export const handleAuthError = async (error: any, redirectCallback?: () => void) => {
  if (!error) return false;
  
  const errorMessage = error.message || (typeof error === 'string' ? error : 'Unknown error');
  
  // Check if it's a refresh token or expired token error
  const isRefreshTokenError = 
    errorMessage.includes('Invalid Refresh Token') || 
    errorMessage.includes('Refresh Token Not Found') ||
    errorMessage.includes('JWT expired') ||
    errorMessage.includes('Token expired') ||
    errorMessage.includes('JWT invalid');
  
  if (isRefreshTokenError) {
    authLogger.debug('Auth token error detected:', errorMessage);
    
    // Try to get the current session
    const sessionData = await getAuthSession();
    
    // If no valid session exists, sign out and redirect
    if (!sessionData || !sessionData.session) {
      authLogger.debug('No valid session found, signing out');
      
      // Clear local storage of any auth tokens that might be invalid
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
      
      // Clear auth state
      await supabase.auth.signOut();
      
      // Show error to user
      toast.error('Your session has expired. Please sign in again.');
      
      // Redirect if callback provided
      if (redirectCallback) {
        redirectCallback();
      } else if (typeof window !== 'undefined') {
        // Default redirect to login
        window.location.href = '/auth/login';
      }
      
      return true;
    }
    
    // We have a session, let's try to refresh it
    try {
      authLogger.debug('Attempting to refresh session');
      const { data, error: refreshError } = await supabase.auth.getSession();
      
      if (refreshError) {
        authLogger.error('Failed to refresh session:', refreshError);
        // Force sign out if refresh fails
        await supabase.auth.signOut();
        toast.error('Unable to refresh your session. Please sign in again.');
        
        if (redirectCallback) {
          redirectCallback();
        } else if (typeof window !== 'undefined') {
          window.location.href = '/auth/login';
        }
      } else {
        authLogger.debug('Session refreshed successfully');
        if (data.session) {
          toast.success('Session refreshed');
          return true;
        } else {
          // No session found in the refresh response
          await supabase.auth.signOut();
          toast.error('Session expired. Please sign in again.');
          
          if (redirectCallback) {
            redirectCallback();
          } else if (typeof window !== 'undefined') {
            window.location.href = '/auth/login';
          }
        }
      }
    } catch (refreshErr) {
      authLogger.error('Error during session refresh:', refreshErr);
      await supabase.auth.signOut();
      toast.error('Session error. Please sign in again.');
      
      if (redirectCallback) {
        redirectCallback();
      } else if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
    }
    
    return true;
  }
  
  // Not a refresh token error
  return false;
};

/**
 * Wrap an API call with automatic handling for auth errors
 * @param apiCall The API function to call
 * @param redirectCallback Optional callback to handle redirection on auth error
 * @returns The result of the API call, or throws an error
 */
export const withAuthErrorHandling = async <T>(
  apiCall: () => Promise<T>, 
  redirectCallback?: () => void
): Promise<T> => {
  try {
    return await apiCall();
  } catch (error) {
    const handled = await handleAuthError(error, redirectCallback);
    
    // If it was an auth error and we handled it, throw a clear error
    if (handled) {
      throw new Error('Authentication error occurred. Please try again after signing in.');
    }
    
    // Otherwise just pass through the original error
    throw error;
  }
}; 