"use client";

import { toast } from 'react-hot-toast';
import { supabase } from './supabase';

/**
 * Gets the current auth session
 * @returns The current session data or null if no session exists
 */
export const getAuthSession = async () => {
  try {
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Failed to get auth session:', error);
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
    errorMessage.includes('Token expired');
  
  if (isRefreshTokenError) {
    // Try to get the current session
    const sessionData = await getAuthSession();
    
    // If no valid session exists, sign out and redirect
    if (!sessionData || !sessionData.session) {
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
    
    // Session is still valid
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